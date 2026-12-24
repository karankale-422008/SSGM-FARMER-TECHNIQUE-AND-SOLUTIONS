import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Download,
  Edit3,
  Eye,
  Menu,
  MessageSquare,
  Package,
  Plus,
  Search,
  Send,
  Trash2,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useAppStore } from '../../context/AppStoreContext';
import type { Bill, CatalogProduct, Distributor, PaymentStatus } from '../../types/pos';
import { BillDetailModal } from '../pos/BillDetailModal';

type AdminTab = 'products' | 'distributors' | 'analytics' | 'customers' | 'messaging';
type PeriodFilter = 'all' | 'today' | 'last30' | 'thisMonth' | 'lastYear' | 'specificMonth' | 'fy';

interface AggregatedCustomer {
  mobile: string;
  name: string;
  crop: string;
  landAcres: number;
  village: string;
  taluka: string;
  district: string;
  distributorName: string;
  billCount: number;
  totalSpent: number;
  totalDue: number;
  lastProduct: string;
  lastPurchaseDate: string;
}

const MESSAGE_TEMPLATES: Record<
  string,
  Record<'English' | 'Marathi' | 'Hinglish', string>
> = {
  Marketing: {
    English:
      'Namaste {name} ji! Special season advisory from SSGM Farmer Technique & Solutions for your {crop} ({acres} acres) in {village}. Use Rebirth & Grow Xcel DF for stronger white roots and 100% nutrient uptake!',
    Marathi:
      'नमस्कार {name} जी! SSGM फार्मर टेक्निक अँड सोल्युशन्स कडून {village} येथील तुमच्या {crop} ({acres} एकर) पिकासाठी खास मार्गदर्शन. पांढऱ्या मुळ्यांच्या झपाट्याने वाढीसाठी रिबर्थ व ग्रो एक्सेल DF नक्की वापरा!',
    Hinglish:
      'Namaste {name} ji! SSGM Farmer Technique & Solutions ki taraf se {village} me aapke {crop} ({acres} acre) ke liye special advisory. White roots aur better yield ke liye Rebirth & Grow Xcel DF zaroor use karein!',
  },
  Offer: {
    English:
      'Namaste {name} ji! Exclusive farmer offer from SSGM: Get special combo pricing on our 4-in-1 Kit for your {crop} crop. Contact your distributor today!',
    Marathi:
      'नमस्कार {name} जी! SSGM कडून शेतकरी खास ऑफर: तुमच्या {crop} पिकासाठी ४-इन-१ किटवर विशेष सवलत. आजच संपर्क साधा!',
    Hinglish:
      'Namaste {name} ji! SSGM Farmer Offer: Aapke {crop} crop ke liye 4-in-1 Kit par special discount available hai. Aaj hi order karein!',
  },
  'Follow Up': {
    English:
      'Hello {name} ji, how is your {crop} crop responding after applying {last_product}? Reply for free agronomy guidance from SSGM Farmer Technique & Solutions.',
    Marathi:
      'नमस्कार {name} जी, {last_product} वापरल्यानंतर तुमच्या {crop} पिकाची वाढ कशी आहे? अधिक मार्गदर्शनासाठी संपर्क साधा — SSGM फार्मर टेक्निक अँड सोल्युशन्स.',
    Hinglish:
      'Hello {name} ji, {last_product} use karne ke baad aapke {crop} crop ka result kaisa hai? Free guidance ke liye reply karein — SSGM.',
  },
  Festival: {
    English:
      'Warm festive wishes from SSGM Farmer Technique & Solutions to {name} ji and family in {village}! Wishing you a prosperous harvest.',
    Marathi:
      '{village} येथील {name} जी आणि परिवारास SSGM फार्मर टेक्निक अँड सोल्युशन्स तर्फे मनःपूर्वक शुभेच्छा! तुमचे पीक भरघोस येवो हीच सदिच्छा.',
    Hinglish:
      'SSGM Farmer Technique & Solutions ki taraf se {name} ji aur {village} ke sabhi kisan bhaiyon ko hardik shubhkamnayein!',
  },
  Reminder: {
    English:
      'Crop Stage Reminder for {name} ji ({crop}, {acres} acres): Time for your next nutrition spray. Visit your SSGM distributor for genuine stock.',
    Marathi:
      'पीक अवस्था आठवण ({name} जी - {crop}, {acres} एकर): पुढील फवारणी व ड्रिप डोसची वेळ झाली आहे. अस्सल SSGM उत्पादनांसाठी संपर्क साधा.',
    Hinglish:
      'Reminder {name} ji ({crop}, {acres} acre): Agle spray/drip dose ka samay ho gaya hai. Genuine SSGM products ke liye distributor se milein.',
  },
  Payment: {
    English:
      'Namaste {name} ji, friendly reminder from SSGM Distributor: Your pending balance is ₹{due_amount} for {last_product}. Please clear at your convenience.',
    Marathi:
      'नमस्कार {name} जी, {last_product} बिलाची थकीत रक्कम ₹{due_amount} आहे. कृपया सोयीनुसार जमा करावी ही विनंती — SSGM.',
    Hinglish:
      'Namaste {name} ji, aapka {last_product} ka pending balance ₹{due_amount} hai. Kripya suvidha anusar jama karein — SSGM.',
  },
};

// Exact requested order: 1. Product, 2. Distributors, 3. Analytics, 4. Customer Bills, 5. Bulk Message
const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof Package }[] = [
  { id: 'products', label: 'Products', icon: Package },
  { id: 'distributors', label: 'Distributors', icon: Building2 },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'customers', label: 'Customer Bills', icon: Users },
  { id: 'messaging', label: 'Bulk Message', icon: MessageSquare },
];

function matchesPeriod(
  dateIso: string,
  period: PeriodFilter,
  specificMonth: string,
  fy: string
): boolean {
  if (period === 'all') return true;
  const d = new Date(dateIso);
  const now = new Date();

  if (period === 'today') {
    return (
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate()
    );
  }
  if (period === 'last30') {
    const diff = now.getTime() - d.getTime();
    return diff >= 0 && diff <= 30 * 24 * 60 * 60 * 1000;
  }
  if (period === 'thisMonth') {
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }
  if (period === 'lastYear') {
    return d.getFullYear() === now.getFullYear() - 1;
  }
  if (period === 'specificMonth' && specificMonth) {
    const [yr, mo] = specificMonth.split('-').map(Number);
    return d.getFullYear() === yr && d.getMonth() + 1 === mo;
  }
  if (period === 'fy') {
    const startYear = Number(fy.split(' ')[1].split('-')[0]);
    const fyStart = new Date(startYear, 3, 1); // April 1
    const fyEnd = new Date(startYear + 1, 2, 31, 23, 59, 59); // March 31
    return d >= fyStart && d <= fyEnd;
  }
  return true;
}

export function CompanyAdminDashboard() {
  const {
    products,
    distributors,
    bills,
    campaigns,
    addProduct,
    updateProduct,
    deleteProduct,
    addDistributor,
    updateDistributor,
    updateBillStatus,
    deleteBill,
    logCampaign,
  } = useAppStore();

  const [tab, setTab] = useState<AdminTab>('products');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);

  // Distributor Drill-Down State
  const [selectedDistributor, setSelectedDistributor] = useState<Distributor | null>(null);
  const [distPeriod, setDistPeriod] = useState<PeriodFilter>('all');
  const [distSpecificMonth, setDistSpecificMonth] = useState('2026-12');
  const [distFy, setDistFy] = useState('FY 2026-27');

  // Product Form Modal
  const [editingProduct, setEditingProduct] = useState<CatalogProduct | null>(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [prodForm, setProdForm] = useState({
    name: '',
    nameMr: '',
    subtitle: '',
    subtitleMr: '',
    description: '',
    category: 'growth' as CatalogProduct['category'],
    hsnCode: '3808',
    unit: '1 Ltr',
    mrp: 1500,
    netRate: 900,
    stock: 50,
    dosage: '',
    dosageMr: '',
    image: '/products/grow-xcel-df.jpg',
    isResidueFree: false,
    inFourInOneKit: false,
  });

  // Distributor Form
  const [isAddingDist, setIsAddingDist] = useState(false);
  const [distForm, setDistForm] = useState({
    shopName: '',
    ownerName: '',
    mobile: '',
    gstNo: '',
    licenseNo: '',
    address: '',
    district: 'Nashik',
    taluka: '',
    village: '',
  });

  // Customers & Bills Filters
  const [billSearch, setBillSearch] = useState('');
  const [distFilter, setDistFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'All' | PaymentStatus>('All');

  // Bulk Messaging State
  const [msgLang, setMsgLang] = useState<'English' | 'Marathi' | 'Hinglish'>('Marathi');
  const [msgTemplate, setMsgTemplate] = useState('Marketing');
  const [msgText, setMsgText] = useState(MESSAGE_TEMPLATES.Marketing.Marathi);
  const [msgFilterDueOnly, setMsgFilterDueOnly] = useState(false);
  const [msgFilterCrop, setMsgFilterCrop] = useState('all');
  const [selectedMobiles, setSelectedMobiles] = useState<string[]>([]);
  const [msgSearch, setMsgSearch] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const customers = useMemo<AggregatedCustomer[]>(() => {
    const map = new Map<string, AggregatedCustomer>();
    bills.forEach((b) => {
      if (b.paymentStatus === 'Returned') return;
      const existing = map.get(b.customerMobile);
      const lastProd = b.items[0]?.productName ?? 'SSGM Product';
      if (!existing) {
        map.set(b.customerMobile, {
          mobile: b.customerMobile,
          name: b.customerName,
          crop: b.crop,
          landAcres: b.landAcres,
          village: b.village,
          taluka: b.taluka,
          district: b.district,
          distributorName: b.distributorName,
          billCount: 1,
          totalSpent: b.total,
          totalDue: b.dueAmount,
          lastProduct: lastProd,
          lastPurchaseDate: b.createdAt,
        });
      } else {
        existing.billCount += 1;
        existing.totalSpent += b.total;
        existing.totalDue += b.dueAmount;
        if (new Date(b.createdAt) > new Date(existing.lastPurchaseDate)) {
          existing.lastPurchaseDate = b.createdAt;
          existing.lastProduct = lastProd;
        }
      }
    });
    return Array.from(map.values());
  }, [bills]);

  // Company-wide Analytics (MRP vs Net Rate = Company Profit)
  const companyStats = useMemo(() => {
    const valid = bills.filter((b) => b.paymentStatus !== 'Returned');
    const totalMrpSales = valid.reduce((s, b) => s + b.total, 0);
    const totalNetRateValue = valid.reduce(
      (s, b) => s + b.items.reduce((isum, i) => isum + i.netRate * i.qty, 0),
      0
    );
    const companyProfit = Math.max(0, totalMrpSales - totalNetRateValue);
    const totalCollected = valid.reduce((s, b) => s + b.paidAmount, 0);
    const totalPending = valid.reduce((s, b) => s + b.dueAmount, 0);

    const byDist = distributors.map((d) => {
      const dbills = valid.filter((b) => b.distributorId === d.id);
      const mrpSales = dbills.reduce((s, b) => s + b.total, 0);
      const netValue = dbills.reduce(
        (s, b) => s + b.items.reduce((isum, i) => isum + i.netRate * i.qty, 0),
        0
      );
      const uniqueFarmers = new Set(dbills.map((b) => b.customerMobile)).size;
      return {
        ...d,
        billCount: dbills.length,
        mrpSales,
        netValue,
        profit: Math.max(0, mrpSales - netValue),
        collected: dbills.reduce((s, b) => s + b.paidAmount, 0),
        pending: dbills.reduce((s, b) => s + b.dueAmount, 0),
        farmers: uniqueFarmers,
      };
    });

    const byProduct = new Map<
      string,
      { qty: number; mrpRevenue: number; netValue: number; profit: number }
    >();
    valid.forEach((b) => {
      b.items.forEach((i) => {
        const cur = byProduct.get(i.productName) ?? {
          qty: 0,
          mrpRevenue: 0,
          netValue: 0,
          profit: 0,
        };
        const itemNet = i.netRate * i.qty;
        cur.qty += i.qty;
        cur.mrpRevenue += i.total;
        cur.netValue += itemNet;
        cur.profit += Math.max(0, i.total - itemNet);
        byProduct.set(i.productName, cur);
      });
    });

    const lowStockProducts = products.filter((p) => p.stock <= 20);

    return {
      totalMrpSales,
      totalNetRateValue,
      companyProfit,
      totalCollected,
      totalPending,
      totalBills: bills.length,
      totalFarmers: customers.length,
      activeDistributors: distributors.filter((d) => d.active).length,
      byDist: byDist.sort((a, b) => b.mrpSales - a.mrpSales),
      topProducts: Array.from(byProduct.entries()).sort(
        (a, b) => b[1].mrpRevenue - a[1].mrpRevenue
      ),
      lowStockProducts,
    };
  }, [bills, distributors, products, customers.length]);

  // Selected Distributor Filtered Stats (Today, Last 30 Days, Any Month, Last Year, Any FY)
  const distributorDrilldown = useMemo(() => {
    if (!selectedDistributor) return null;
    const distBills = bills.filter(
      (b) =>
        b.distributorId === selectedDistributor.id &&
        b.paymentStatus !== 'Returned' &&
        matchesPeriod(b.createdAt, distPeriod, distSpecificMonth, distFy)
    );
    const mrpSales = distBills.reduce((s, b) => s + b.total, 0);
    const netValue = distBills.reduce(
      (s, b) => s + b.items.reduce((isum, i) => isum + i.netRate * i.qty, 0),
      0
    );
    const companyProfit = Math.max(0, mrpSales - netValue);
    const collected = distBills.reduce((s, b) => s + b.paidAmount, 0);
    const pending = distBills.reduce((s, b) => s + b.dueAmount, 0);
    const farmers = new Set(distBills.map((b) => b.customerMobile)).size;

    const prodMap = new Map<string, { qty: number; mrpTotal: number; netTotal: number }>();
    distBills.forEach((b) => {
      b.items.forEach((i) => {
        const cur = prodMap.get(i.productName) ?? { qty: 0, mrpTotal: 0, netTotal: 0 };
        cur.qty += i.qty;
        cur.mrpTotal += i.total;
        cur.netTotal += i.netRate * i.qty;
        prodMap.set(i.productName, cur);
      });
    });

    return {
      bills: distBills,
      mrpSales,
      netValue,
      companyProfit,
      collected,
      pending,
      farmers,
      topProducts: Array.from(prodMap.entries()).sort((a, b) => b[1].mrpTotal - a[1].mrpTotal),
    };
  }, [selectedDistributor, bills, distPeriod, distSpecificMonth, distFy]);

  const filteredBills = useMemo(() => {
    return bills.filter((b) => {
      const matchDist = distFilter === 'all' || b.distributorId === distFilter;
      const matchStatus = statusFilter === 'All' || b.paymentStatus === statusFilter;
      const q = billSearch.trim().toLowerCase();
      if (!q) return matchDist && matchStatus;
      return (
        matchDist &&
        matchStatus &&
        (b.customerName.toLowerCase().includes(q) ||
          b.customerMobile.includes(q) ||
          b.invoiceNo.toLowerCase().includes(q) ||
          b.village.toLowerCase().includes(q))
      );
    });
  }, [bills, distFilter, statusFilter, billSearch]);

  const filteredMsgCustomers = useMemo(() => {
    return customers.filter((c) => {
      if (msgFilterDueOnly && c.totalDue <= 0) return false;
      if (msgFilterCrop !== 'all' && c.crop !== msgFilterCrop) return false;
      const q = msgSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.mobile.includes(q) ||
        c.village.toLowerCase().includes(q)
      );
    });
  }, [customers, msgFilterDueOnly, msgFilterCrop, msgSearch]);

  const personalizeMessage = (template: string, c: AggregatedCustomer) => {
    return template
      .replaceAll('{name}', c.name)
      .replaceAll('{crop}', c.crop)
      .replaceAll('{village}', c.village || c.district || 'your village')
      .replaceAll('{acres}', String(c.landAcres))
      .replaceAll('{mobile}', c.mobile)
      .replaceAll('{due_amount}', String(c.totalDue))
      .replaceAll('{last_product}', c.lastProduct);
  };

  const handleExportCSV = () => {
    const headers = [
      'Invoice No',
      'Date',
      'Distributor',
      'Farmer Name',
      'Mobile',
      'Crop',
      'Acres',
      'Village',
      'MRP Total',
      'Net Rate Value',
      'Company Profit',
      'Paid',
      'Due',
      'Status',
    ];
    const rows = filteredBills.map((b) => {
      const netVal = b.items.reduce((s, i) => s + i.netRate * i.qty, 0);
      return [
        b.invoiceNo,
        new Date(b.createdAt).toLocaleDateString('en-IN'),
        `"${b.distributorName}"`,
        `"${b.customerName}"`,
        b.customerMobile,
        b.crop,
        b.landAcres,
        `"${b.village || b.district}"`,
        b.total,
        netVal,
        Math.max(0, b.total - netVal),
        b.paidAmount,
        b.dueAmount,
        b.paymentStatus,
      ];
    });
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ssgm-bills-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported CSV report');
  };

  const openEditProduct = (p: CatalogProduct) => {
    setEditingProduct(p);
    setProdForm({
      name: p.name,
      nameMr: p.nameMr,
      subtitle: p.subtitle,
      subtitleMr: p.subtitleMr,
      description: p.description,
      category: p.category,
      hsnCode: p.hsnCode,
      unit: p.unit,
      mrp: p.mrp,
      netRate: p.netRate,
      stock: p.stock,
      dosage: p.dosage,
      dosageMr: p.dosageMr,
      image: p.image,
      isResidueFree: Boolean(p.isResidueFree),
      inFourInOneKit: Boolean(p.inFourInOneKit),
    });
  };

  const handleSaveProduct = () => {
    if (!prodForm.name.trim()) {
      showToast('Product name is required');
      return;
    }
    if (editingProduct) {
      updateProduct(editingProduct.id, prodForm);
      setEditingProduct(null);
      showToast(`Updated ${prodForm.name}`);
    } else {
      addProduct({ ...prodForm, active: true });
      setIsAddingProduct(false);
      showToast(`Added ${prodForm.name}`);
    }
  };

  const handleSaveDistributor = () => {
    if (!distForm.shopName.trim() || !distForm.mobile.trim()) {
      showToast('Shop name & mobile are required');
      return;
    }
    addDistributor({
      ...distForm,
      country: 'India',
      state: 'Maharashtra',
      lowStockThreshold: 10,
      active: true,
    });
    setIsAddingDist(false);
    setDistForm({
      shopName: '',
      ownerName: '',
      mobile: '',
      gstNo: '',
      licenseNo: '',
      address: '',
      district: 'Nashik',
      taluka: '',
      village: '',
    });
    showToast('New distributor onboarded');
  };

  const handleSendBulkMessages = () => {
    const targets =
      selectedMobiles.length > 0
        ? filteredMsgCustomers.filter((c) => selectedMobiles.includes(c.mobile))
        : filteredMsgCustomers;

    if (targets.length === 0) {
      showToast('No recipients selected');
      return;
    }

    logCampaign({
      templateType: msgTemplate,
      language: msgLang,
      message: msgText,
      recipientCount: targets.length,
      recipientNames: targets.map((t) => t.name),
    });

    if (targets.length === 1) {
      const c = targets[0];
      const phone = c.mobile.replace(/\D/g, '');
      const waPhone = phone.length === 10 ? `91${phone}` : phone;
      window.open(
        `https://wa.me/${waPhone}?text=${encodeURIComponent(personalizeMessage(msgText, c))}`,
        '_blank'
      );
    }

    showToast(`Campaign queued for ${targets.length} farmer(s)`);
    setSelectedMobiles([]);
  };

  const currentNavLabel = NAV_ITEMS.find((n) => n.id === tab)?.label ?? 'Dashboard';

  return (
    <div className="flex min-h-screen bg-neutral-50 text-neutral-900">
      {toast && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-950 px-4 py-2.5 text-xs font-medium text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-neutral-300" />
          {toast}
        </div>
      )}

      {/* Left Sidebar (Desktop) */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-neutral-200 bg-white lg:flex">
        <div className="border-b border-neutral-200 px-5 py-5">
          <p className="text-[11px] font-semibold tracking-widest text-neutral-400 uppercase">
            SSGM
          </p>
          <h1 className="mt-0.5 text-base font-bold tracking-tight text-neutral-950">
            Company Admin
          </h1>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setTab(item.id);
                  if (item.id !== 'distributors') setSelectedDistributor(null);
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-semibold transition ${
                  active
                    ? 'bg-neutral-950 text-white'
                    : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-neutral-200 p-4 text-[11px] text-neutral-400">
          SSGM Farmer Technique &amp; Solutions
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="flex w-64 flex-col bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
              <div>
                <p className="text-[10px] font-semibold tracking-widest text-neutral-400 uppercase">
                  SSGM
                </p>
                <p className="text-sm font-bold text-neutral-950">Company Admin</p>
              </div>
              <button onClick={() => setMobileMenuOpen(false)}>
                <X className="h-5 w-5 text-neutral-500" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setTab(item.id);
                      if (item.id !== 'distributors') setSelectedDistributor(null);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-semibold transition ${
                      active
                        ? 'bg-neutral-950 text-white'
                        : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-neutral-200 bg-white px-5 py-4 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-neutral-200 p-2 text-neutral-700 hover:bg-neutral-100 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h2 className="text-lg font-bold tracking-tight text-neutral-950">
              {currentNavLabel}
            </h2>
          </div>

          <div className="text-xs font-medium text-neutral-500">
            {companyStats.activeDistributors} Active Distributors • {products.length} Products
          </div>
        </header>

        <main className="flex-1 p-5 lg:p-8">
          {/* ==================== 1. PRODUCTS ==================== */}
          {tab === 'products' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-neutral-500">
                  Manage products, descriptions, Net Rate (company-only), and MRP (shown to farmers &amp; distributors).
                </p>
                <button
                  onClick={() => {
                    setEditingProduct(null);
                    setProdForm({
                      name: '',
                      nameMr: '',
                      subtitle: '',
                      subtitleMr: '',
                      description: '',
                      category: 'growth',
                      hsnCode: '3808',
                      unit: '1 Ltr',
                      mrp: 1500,
                      netRate: 900,
                      stock: 50,
                      dosage: '',
                      dosageMr: '',
                      image: '/products/grow-xcel-df.jpg',
                      isResidueFree: false,
                      inFourInOneKit: false,
                    });
                    setIsAddingProduct(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-950 px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800"
                >
                  <Plus className="h-4 w-4" />
                  Add Product
                </button>
              </div>

              <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-neutral-200 bg-neutral-50 text-neutral-500">
                      <tr>
                        <th className="p-3.5 font-semibold">Product &amp; Description</th>
                        <th className="p-3.5 font-semibold">HSN</th>
                        <th className="p-3.5 font-semibold">Packing</th>
                        <th className="p-3.5 font-semibold">Net Rate</th>
                        <th className="p-3.5 font-semibold">MRP</th>
                        <th className="p-3.5 font-semibold">Margin</th>
                        <th className="p-3.5 font-semibold">Stock</th>
                        <th className="p-3.5 font-semibold">Status</th>
                        <th className="p-3.5 text-right font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {products.map((p) => {
                        const margin = p.mrp - p.netRate;
                        return (
                          <tr key={p.id} className="hover:bg-neutral-50">
                            <td className="max-w-xs p-3.5">
                              <div className="flex items-start gap-3">
                                <img
                                  src={p.image}
                                  alt={p.name}
                                  className="h-10 w-10 shrink-0 rounded-md border border-neutral-200 object-cover"
                                />
                                <div className="min-w-0">
                                  <p className="font-semibold text-neutral-950">{p.name}</p>
                                  <p className="text-[11px] text-neutral-500">{p.nameMr}</p>
                                  <p className="mt-1 line-clamp-2 text-[11px] text-neutral-400">
                                    {p.description || p.subtitle}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="p-3.5 text-neutral-500">{p.hsnCode}</td>
                            <td className="p-3.5 text-neutral-600">{p.unit}</td>
                            <td className="p-3.5 font-semibold text-neutral-700">₹{p.netRate}</td>
                            <td className="p-3.5 font-bold text-neutral-950">₹{p.mrp}</td>
                            <td className="p-3.5 font-semibold text-neutral-800">₹{margin}</td>
                            <td className="p-3.5 font-semibold">{p.stock}</td>
                            <td className="p-3.5">
                              <button
                                onClick={() => updateProduct(p.id, { active: !p.active })}
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                  p.active
                                    ? 'bg-neutral-950 text-white'
                                    : 'bg-neutral-200 text-neutral-600'
                                }`}
                              >
                                {p.active ? 'Active' : 'Hidden'}
                              </button>
                            </td>
                            <td className="p-3.5 text-right">
                              <div className="inline-flex gap-1.5">
                                <button
                                  onClick={() => openEditProduct(p)}
                                  className="rounded-md border border-neutral-200 p-1.5 text-neutral-700 hover:bg-neutral-100"
                                  title="Edit"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  onClick={() => {
                                    deleteProduct(p.id);
                                    showToast(`Deleted ${p.name}`);
                                  }}
                                  className="rounded-md border border-neutral-200 p-1.5 text-neutral-500 hover:bg-neutral-950 hover:text-white"
                                  title="Delete"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================== 2. DISTRIBUTORS (WITH CLICKABLE DRILL-DOWN) ==================== */}
          {tab === 'distributors' && !selectedDistributor && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-neutral-500">
                  Click any distributor to inspect Today, Last 30 Days, Monthly, Last Year &amp; FY sales + profit.
                </p>
                <button
                  onClick={() => setIsAddingDist(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-950 px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800"
                >
                  <Plus className="h-4 w-4" />
                  Add Distributor
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {companyStats.byDist.map((d) => (
                  <div
                    key={d.id}
                    onClick={() => setSelectedDistributor(d)}
                    className="cursor-pointer rounded-xl border border-neutral-200 bg-white p-5 transition hover:border-neutral-900"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-sm font-bold text-neutral-950">{d.shopName}</h3>
                          <ChevronRight className="h-4 w-4 text-neutral-400" />
                        </div>
                        <p className="text-xs text-neutral-500">
                          {d.ownerName} • {d.mobile}
                        </p>
                        <p className="mt-1 text-xs text-neutral-400">
                          {[d.village, d.taluka, d.district].filter(Boolean).join(', ')} • Lic:{' '}
                          {d.licenseNo || 'N/A'}
                        </p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          updateDistributor(d.id, { active: !d.active });
                        }}
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                          d.active
                            ? 'bg-neutral-950 text-white'
                            : 'bg-neutral-200 text-neutral-600'
                        }`}
                      >
                        {d.active ? 'Active' : 'Suspended'}
                      </button>
                    </div>

                    <div className="mt-4 grid grid-cols-4 gap-2 rounded-lg border border-neutral-100 bg-neutral-50 p-3 text-center text-xs">
                      <div>
                        <p className="text-[10px] text-neutral-400">Bills</p>
                        <p className="font-bold text-neutral-950">{d.billCount}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-neutral-400">MRP Sales</p>
                        <p className="font-bold text-neutral-950">
                          ₹{d.mrpSales.toLocaleString('en-IN')}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-neutral-400">Net Value</p>
                        <p className="font-bold text-neutral-700">
                          ₹{d.netValue.toLocaleString('en-IN')}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-neutral-400">Co. Profit</p>
                        <p className="font-bold text-neutral-950">
                          ₹{d.profit.toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-3 text-xs font-semibold text-neutral-900">
                      <span className="text-neutral-500">{d.farmers} farmers onboarded</span>
                      <span className="inline-flex items-center gap-1">
                        View Sales &amp; Analytics
                        <ChevronRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DISTRIBUTOR DETAIL DRILL-DOWN */}
          {tab === 'distributors' && selectedDistributor && distributorDrilldown && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={() => setSelectedDistributor(null)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-100"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Distributors
                </button>

                <button
                  onClick={() => {
                    const nextActive = !selectedDistributor.active;
                    updateDistributor(selectedDistributor.id, { active: nextActive });
                    setSelectedDistributor({ ...selectedDistributor, active: nextActive });
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                    selectedDistributor.active
                      ? 'bg-neutral-950 text-white'
                      : 'bg-neutral-200 text-neutral-700'
                  }`}
                >
                  {selectedDistributor.active ? 'Active Account' : 'Suspended'}
                </button>
              </div>

              {/* Distributor Profile Card */}
              <div className="rounded-xl border border-neutral-200 bg-white p-5">
                <h3 className="text-base font-bold text-neutral-950">
                  {selectedDistributor.shopName}
                </h3>
                <p className="mt-1 text-xs text-neutral-500">
                  Owner: {selectedDistributor.ownerName} • Mobile: {selectedDistributor.mobile} •
                  GST: {selectedDistributor.gstNo || 'N/A'} • License:{' '}
                  {selectedDistributor.licenseNo || 'N/A'}
                </p>
                <p className="mt-1 text-xs text-neutral-500">
                  Address: {selectedDistributor.address} (
                  {[
                    selectedDistributor.village,
                    selectedDistributor.taluka,
                    selectedDistributor.district,
                    selectedDistributor.state,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                  )
                </p>
              </div>

              {/* Time-Period Filter Bar */}
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-neutral-200 bg-white p-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500">
                  <Calendar className="h-4 w-4" />
                  Period:
                </span>
                {[
                  { id: 'all', label: 'All Time' },
                  { id: 'today', label: 'Today' },
                  { id: 'last30', label: 'Last 30 Days' },
                  { id: 'thisMonth', label: 'This Month' },
                  { id: 'lastYear', label: 'Last Year' },
                  { id: 'specificMonth', label: 'Any Month' },
                  { id: 'fy', label: 'Any FY' },
                ].map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setDistPeriod(p.id as PeriodFilter)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      distPeriod === p.id
                        ? 'bg-neutral-950 text-white'
                        : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}

                {distPeriod === 'specificMonth' && (
                  <input
                    type="month"
                    value={distSpecificMonth}
                    onChange={(e) => setDistSpecificMonth(e.target.value)}
                    className="rounded-lg border border-neutral-300 px-2.5 py-1 text-xs"
                  />
                )}

                {distPeriod === 'fy' && (
                  <select
                    value={distFy}
                    onChange={(e) => setDistFy(e.target.value)}
                    className="rounded-lg border border-neutral-300 px-2.5 py-1 text-xs"
                  >
                    <option value="FY 2026-27">FY 2026-27</option>
                    <option value="FY 2025-26">FY 2025-26</option>
                    <option value="FY 2024-25">FY 2024-25</option>
                  </select>
                )}
              </div>

              {/* Period KPIs (MRP vs Net Rate = Company Profit) */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                {[
                  { label: 'Bills', val: distributorDrilldown.bills.length },
                  {
                    label: 'MRP Sales',
                    val: `₹${distributorDrilldown.mrpSales.toLocaleString('en-IN')}`,
                  },
                  {
                    label: 'Net Rate Value',
                    val: `₹${distributorDrilldown.netValue.toLocaleString('en-IN')}`,
                  },
                  {
                    label: 'Company Profit',
                    val: `₹${distributorDrilldown.companyProfit.toLocaleString('en-IN')}`,
                  },
                  {
                    label: 'Collected',
                    val: `₹${distributorDrilldown.collected.toLocaleString('en-IN')}`,
                  },
                  {
                    label: 'Farmers',
                    val: distributorDrilldown.farmers,
                  },
                ].map((k) => (
                  <div
                    key={k.label}
                    className="rounded-xl border border-neutral-200 bg-white p-4"
                  >
                    <p className="text-[10px] font-semibold tracking-wider text-neutral-400 uppercase">
                      {k.label}
                    </p>
                    <p className="mt-1.5 text-lg font-bold text-neutral-950">{k.val}</p>
                  </div>
                ))}
              </div>

              {/* Products Sold & Bills in Period */}
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="rounded-xl border border-neutral-200 bg-white p-5 lg:col-span-5">
                  <h4 className="text-sm font-bold text-neutral-950">Products Sold (Period)</h4>
                  {distributorDrilldown.topProducts.length === 0 ? (
                    <p className="mt-4 text-xs text-neutral-400">No sales in selected period.</p>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {distributorDrilldown.topProducts.map(([name, info]) => (
                        <div
                          key={name}
                          className="flex items-center justify-between border-b border-neutral-100 pb-2 text-xs"
                        >
                          <div>
                            <p className="font-semibold text-neutral-950">
                              {name} ({info.qty})
                            </p>
                            <p className="text-[11px] text-neutral-500">
                              Net: ₹{info.netTotal.toLocaleString('en-IN')} • Profit: ₹
                              {(info.mrpTotal - info.netTotal).toLocaleString('en-IN')}
                            </p>
                          </div>
                          <span className="font-bold text-neutral-950">
                            ₹{info.mrpTotal.toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-neutral-200 bg-white p-5 lg:col-span-7">
                  <h4 className="text-sm font-bold text-neutral-950">
                    Bills in Period ({distributorDrilldown.bills.length})
                  </h4>
                  {distributorDrilldown.bills.length === 0 ? (
                    <p className="mt-4 text-xs text-neutral-400">No bills in selected period.</p>
                  ) : (
                    <div className="mt-4 space-y-2">
                      {distributorDrilldown.bills.map((b) => {
                        const netVal = b.items.reduce((s, i) => s + i.netRate * i.qty, 0);
                        return (
                          <div
                            key={b.id}
                            className="flex items-center justify-between rounded-lg border border-neutral-200 p-3 text-xs"
                          >
                            <div>
                              <p className="font-semibold text-neutral-950">
                                {b.customerName} ({b.invoiceNo})
                              </p>
                              <p className="text-[11px] text-neutral-500">
                                {new Date(b.createdAt).toLocaleDateString('en-IN')} • Net: ₹
                                {netVal.toLocaleString('en-IN')} • Profit: ₹
                                {(b.total - netVal).toLocaleString('en-IN')}
                              </p>
                            </div>
                            <button
                              onClick={() => setSelectedBill(b)}
                              className="rounded-md bg-neutral-950 px-2.5 py-1 text-[11px] font-semibold text-white"
                            >
                              ₹{b.total.toLocaleString('en-IN')}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==================== 3. ANALYTICS (MRP vs NET RATE = PROFIT) ==================== */}
          {tab === 'analytics' && (
            <div className="space-y-6">
              {companyStats.lowStockProducts.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-300 bg-white px-4 py-3 text-xs text-neutral-800">
                  <div className="flex items-center gap-2 font-medium">
                    <AlertTriangle className="h-4 w-4 text-neutral-900" />
                    Low Stock:{' '}
                    <span className="font-semibold">
                      {companyStats.lowStockProducts.map((p) => `${p.name} (${p.stock})`).join(', ')}
                    </span>
                  </div>
                  <button
                    onClick={() => setTab('products')}
                    className="font-semibold text-neutral-950 underline"
                  >
                    Manage Stock
                  </button>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: 'Total MRP Sales',
                    val: `₹${companyStats.totalMrpSales.toLocaleString('en-IN')}`,
                    sub: `${companyStats.totalBills} total bills`,
                  },
                  {
                    label: 'Total Net Rate Value',
                    val: `₹${companyStats.totalNetRateValue.toLocaleString('en-IN')}`,
                    sub: 'Company base rate across bills',
                  },
                  {
                    label: 'Company Profit (MRP - Net)',
                    val: `₹${companyStats.companyProfit.toLocaleString('en-IN')}`,
                    sub: 'Difference between MRP & Net Rate',
                  },
                  {
                    label: 'Pending Dues / Farmers',
                    val: `₹${companyStats.totalPending.toLocaleString('en-IN')}`,
                    sub: `${companyStats.totalFarmers} farmers onboarded`,
                  },
                ].map((k) => (
                  <div
                    key={k.label}
                    className="rounded-xl border border-neutral-200 bg-white p-5"
                  >
                    <p className="text-[11px] font-semibold tracking-wider text-neutral-400 uppercase">
                      {k.label}
                    </p>
                    <p className="mt-2 text-2xl font-bold tracking-tight text-neutral-950">
                      {k.val}
                    </p>
                    <p className="mt-1 text-xs text-neutral-500">{k.sub}</p>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                <div className="rounded-xl border border-neutral-200 bg-white p-5 lg:col-span-7">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-neutral-950">
                    <TrendingUp className="h-4 w-4 text-neutral-500" />
                    Distributor Performance (MRP vs Net Rate)
                  </h3>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-neutral-200 text-neutral-500">
                          <th className="pb-2.5 font-semibold">Distributor</th>
                          <th className="pb-2.5 font-semibold">Bills</th>
                          <th className="pb-2.5 font-semibold">MRP Sales</th>
                          <th className="pb-2.5 font-semibold">Net Rate</th>
                          <th className="pb-2.5 font-semibold">Co. Profit</th>
                          <th className="pb-2.5 font-semibold">Due</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {companyStats.byDist.map((d) => (
                          <tr
                            key={d.id}
                            onClick={() => {
                              setSelectedDistributor(d);
                              setTab('distributors');
                            }}
                            className="cursor-pointer transition hover:bg-neutral-50"
                          >
                            <td className="py-3 font-semibold text-neutral-950 underline decoration-neutral-300 underline-offset-2">
                              {d.shopName}
                            </td>
                            <td className="py-3">{d.billCount}</td>
                            <td className="py-3 font-semibold text-neutral-950">
                              ₹{d.mrpSales.toLocaleString('en-IN')}
                            </td>
                            <td className="py-3 text-neutral-600">
                              ₹{d.netValue.toLocaleString('en-IN')}
                            </td>
                            <td className="py-3 font-bold text-neutral-950">
                              ₹{d.profit.toLocaleString('en-IN')}
                            </td>
                            <td className="py-3 text-neutral-600">
                              ₹{d.pending.toLocaleString('en-IN')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="rounded-xl border border-neutral-200 bg-white p-5 lg:col-span-5">
                  <h3 className="text-sm font-bold text-neutral-950">
                    Top Products (MRP vs Profit)
                  </h3>
                  <div className="mt-4 space-y-3.5">
                    {companyStats.topProducts.map(([name, info]) => (
                      <div key={name}>
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-neutral-800">
                            {name} ({info.qty})
                          </span>
                          <span className="font-semibold text-neutral-950">
                            MRP ₹{info.mrpRevenue.toLocaleString('en-IN')} • Profit ₹
                            {info.profit.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full rounded-full bg-neutral-100">
                          <div
                            className="h-1.5 rounded-full bg-neutral-900"
                            style={{
                              width: `${Math.min(
                                100,
                                (info.mrpRevenue / (companyStats.totalMrpSales || 1)) * 100
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== 4. CUSTOMER BILLS ==================== */}
          {tab === 'customers' && (
            <div className="space-y-6">
              <div className="rounded-xl border border-neutral-200 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-neutral-950">
                      Onboarded Farmers ({customers.length})
                    </h3>
                    <p className="text-xs text-neutral-500">
                      All farmers billed across distributor accounts
                    </p>
                  </div>
                  <button
                    onClick={handleExportCSV}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export CSV
                  </button>
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-neutral-200 text-neutral-500">
                      <tr>
                        <th className="pb-2.5 font-semibold">Farmer</th>
                        <th className="pb-2.5 font-semibold">Location</th>
                        <th className="pb-2.5 font-semibold">Crop &amp; Land</th>
                        <th className="pb-2.5 font-semibold">Distributor</th>
                        <th className="pb-2.5 font-semibold">Spent (MRP)</th>
                        <th className="pb-2.5 font-semibold">Due</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {customers.map((c) => (
                        <tr key={c.mobile}>
                          <td className="py-3">
                            <p className="font-semibold text-neutral-950">{c.name}</p>
                            <p className="text-[11px] text-neutral-500">{c.mobile}</p>
                          </td>
                          <td className="py-3 text-neutral-600">
                            {[c.village, c.district].filter(Boolean).join(', ')}
                          </td>
                          <td className="py-3">
                            <span className="rounded-md bg-neutral-100 px-2 py-0.5 font-medium text-neutral-800">
                              {c.crop} • {c.landAcres} ac
                            </span>
                          </td>
                          <td className="py-3 text-neutral-600">{c.distributorName}</td>
                          <td className="py-3 font-semibold text-neutral-950">
                            ₹{c.totalSpent.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 font-semibold text-neutral-600">
                            ₹{c.totalDue.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-xl border border-neutral-200 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-sm font-bold text-neutral-950">
                    All Distributor Bills ({filteredBills.length})
                  </h3>

                  <div className="flex flex-wrap gap-2">
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
                      <input
                        type="text"
                        value={billSearch}
                        onChange={(e) => setBillSearch(e.target.value)}
                        placeholder="Search farmer, invoice..."
                        className="rounded-lg border border-neutral-200 py-1.5 pr-3 pl-8 text-xs outline-none focus:border-neutral-900"
                      />
                    </div>

                    <select
                      value={distFilter}
                      onChange={(e) => setDistFilter(e.target.value)}
                      className="rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs outline-none"
                    >
                      <option value="all">All Distributors</option>
                      {distributors.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.shopName}
                        </option>
                      ))}
                    </select>

                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as 'All' | PaymentStatus)}
                      className="rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs outline-none"
                    >
                      {(['All', 'Paid', 'Partial', 'Credit', 'Returned'] as const).map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  {filteredBills.map((b) => {
                    const netVal = b.items.reduce((s, i) => s + i.netRate * i.qty, 0);
                    return (
                      <div
                        key={b.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-neutral-200 p-3.5 hover:bg-neutral-50"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-neutral-950">
                              {b.customerName}
                            </span>
                            <span className="text-xs text-neutral-500">({b.invoiceNo})</span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                b.paymentStatus === 'Paid'
                                  ? 'bg-neutral-950 text-white'
                                  : 'bg-neutral-200 text-neutral-800'
                              }`}
                            >
                              {b.paymentStatus}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-neutral-500">
                            {b.distributorName} • {b.crop} ({b.landAcres} ac) • Net Rate: ₹
                            {netVal.toLocaleString('en-IN')} • Profit: ₹
                            {Math.max(0, b.total - netVal).toLocaleString('en-IN')}
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-sm font-bold text-neutral-950">
                              ₹{b.total.toLocaleString('en-IN')}
                            </p>
                            {b.dueAmount > 0 && (
                              <p className="text-[11px] font-medium text-neutral-500">
                                Due ₹{b.dueAmount.toLocaleString('en-IN')}
                              </p>
                            )}
                          </div>
                          <button
                            onClick={() => setSelectedBill(b)}
                            className="inline-flex items-center gap-1 rounded-lg bg-neutral-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ==================== 5. BULK MESSAGE ==================== */}
          {tab === 'messaging' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-4 rounded-xl border border-neutral-200 bg-white p-5 lg:col-span-7">
                <div>
                  <h3 className="text-sm font-bold text-neutral-950">
                    Bulk Farmer Message Panel
                  </h3>
                  <p className="text-xs text-neutral-500">
                    Send personalized WhatsApp messages to farmers onboarded by all distributors
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-neutral-500">Language:</span>
                  {(['English', 'Marathi', 'Hinglish'] as const).map((l) => (
                    <button
                      key={l}
                      onClick={() => {
                        setMsgLang(l);
                        setMsgText(MESSAGE_TEMPLATES[msgTemplate][l]);
                      }}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        msgLang === l
                          ? 'bg-neutral-950 text-white'
                          : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>

                <div>
                  <span className="block text-xs font-semibold text-neutral-500">Templates:</span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {Object.keys(MESSAGE_TEMPLATES).map((tpl) => (
                      <button
                        key={tpl}
                        onClick={() => {
                          setMsgTemplate(tpl);
                          setMsgText(MESSAGE_TEMPLATES[tpl][msgLang]);
                        }}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          msgTemplate === tpl
                            ? 'bg-neutral-950 text-white'
                            : 'border border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                        }`}
                      >
                        {tpl}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <textarea
                    rows={5}
                    value={msgText}
                    onChange={(e) => setMsgText(e.target.value)}
                    className="w-full rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-sm text-neutral-900 outline-none focus:border-neutral-900"
                  />
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-neutral-400">Insert:</span>
                    {['{name}', '{crop}', '{village}', '{acres}', '{due_amount}', '{last_product}'].map(
                      (tag) => (
                        <button
                          key={tag}
                          onClick={() => setMsgText((prev) => `${prev} ${tag}`)}
                          className="rounded-md border border-neutral-200 bg-white px-2 py-0.5 text-[11px] font-medium text-neutral-700 hover:bg-neutral-100"
                        >
                          {tag}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {filteredMsgCustomers[0] && (
                  <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5">
                    <p className="text-[10px] font-semibold tracking-wider text-neutral-400 uppercase">
                      Preview ({filteredMsgCustomers[0].name})
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-neutral-800">
                      {personalizeMessage(msgText, filteredMsgCustomers[0])}
                    </p>
                  </div>
                )}

                <button
                  onClick={handleSendBulkMessages}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-neutral-950 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
                >
                  <Send className="h-4 w-4" />
                  Send to{' '}
                  {selectedMobiles.length > 0
                    ? `${selectedMobiles.length} Selected`
                    : `All ${filteredMsgCustomers.length}`}{' '}
                  Farmer(s)
                </button>

                {campaigns.length > 0 && (
                  <div className="border-t border-neutral-100 pt-3">
                    <p className="text-xs font-semibold text-neutral-600">Recent Campaigns</p>
                    <div className="mt-2 space-y-1.5">
                      {campaigns.slice(0, 3).map((camp) => (
                        <div
                          key={camp.id}
                          className="flex justify-between rounded-lg bg-neutral-50 px-3 py-2 text-xs"
                        >
                          <span>
                            <strong>{camp.templateType}</strong> ({camp.language}) →{' '}
                            {camp.recipientCount} farmers
                          </span>
                          <span className="text-neutral-400">
                            {new Date(camp.sentAt).toLocaleTimeString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-neutral-200 bg-white p-5 lg:col-span-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-neutral-950">
                    Recipients ({filteredMsgCustomers.length})
                  </h3>
                  <label className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-700">
                    <input
                      type="checkbox"
                      checked={msgFilterDueOnly}
                      onChange={(e) => setMsgFilterDueOnly(e.target.checked)}
                      className="rounded accent-neutral-950"
                    />
                    Pending Due Only
                  </label>
                </div>

                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={msgSearch}
                    onChange={(e) => setMsgSearch(e.target.value)}
                    placeholder="Search farmer or village..."
                    className="flex-1 rounded-lg border border-neutral-200 px-3 py-1.5 text-xs outline-none focus:border-neutral-900"
                  />
                  <select
                    value={msgFilterCrop}
                    onChange={(e) => setMsgFilterCrop(e.target.value)}
                    className="rounded-lg border border-neutral-200 px-2 py-1.5 text-xs outline-none"
                  >
                    <option value="all">All Crops</option>
                    {Array.from(new Set(customers.map((c) => c.crop))).map((crop) => (
                      <option key={crop} value={crop}>
                        {crop}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-3 max-h-96 space-y-2 overflow-y-auto">
                  {filteredMsgCustomers.map((c) => {
                    const checked = selectedMobiles.includes(c.mobile);
                    return (
                      <label
                        key={c.mobile}
                        className="flex cursor-pointer items-center justify-between rounded-lg border border-neutral-200 p-3 hover:bg-neutral-50"
                      >
                        <div className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setSelectedMobiles((prev) =>
                                prev.includes(c.mobile)
                                  ? prev.filter((m) => m !== c.mobile)
                                  : [...prev, c.mobile]
                              )
                            }
                            className="accent-neutral-950"
                          />
                          <div>
                            <p className="text-xs font-semibold text-neutral-950">{c.name}</p>
                            <p className="text-[11px] text-neutral-500">
                              {c.mobile} • {c.crop} • {c.village || c.district}
                            </p>
                          </div>
                        </div>
                        {c.totalDue > 0 && (
                          <span className="text-[11px] font-semibold text-neutral-600">
                            Due ₹{c.totalDue}
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Add/Edit Product Modal */}
      {(isAddingProduct || editingProduct) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-neutral-950">
                {editingProduct ? `Edit ${editingProduct.name}` : 'Add Product'}
              </h3>
              <button
                onClick={() => {
                  setIsAddingProduct(false);
                  setEditingProduct(null);
                }}
              >
                <X className="h-5 w-5 text-neutral-500" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-semibold text-neutral-600">Name (EN) *</label>
                <input
                  type="text"
                  value={prodForm.name}
                  onChange={(e) => setProdForm((p) => ({ ...p, name: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-neutral-600">Name (Marathi)</label>
                <input
                  type="text"
                  value={prodForm.nameMr}
                  onChange={(e) => setProdForm((p) => ({ ...p, nameMr: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-neutral-600">Packing</label>
                <input
                  type="text"
                  value={prodForm.unit}
                  onChange={(e) => setProdForm((p) => ({ ...p, unit: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-neutral-600">HSN Code</label>
                <input
                  type="text"
                  value={prodForm.hsnCode}
                  onChange={(e) => setProdForm((p) => ({ ...p, hsnCode: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-neutral-600">Net Rate (₹)</label>
                <input
                  type="number"
                  value={prodForm.netRate}
                  onChange={(e) => setProdForm((p) => ({ ...p, netRate: Number(e.target.value) }))}
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-neutral-600">MRP (₹)</label>
                <input
                  type="number"
                  value={prodForm.mrp}
                  onChange={(e) => setProdForm((p) => ({ ...p, mrp: Number(e.target.value) }))}
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-neutral-600">Stock</label>
                <input
                  type="number"
                  value={prodForm.stock}
                  onChange={(e) => setProdForm((p) => ({ ...p, stock: Number(e.target.value) }))}
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-neutral-600">Category</label>
                <select
                  value={prodForm.category}
                  onChange={(e) =>
                    setProdForm((p) => ({
                      ...p,
                      category: e.target.value as CatalogProduct['category'],
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-xs"
                >
                  <option value="soil">Soil &amp; pH Health</option>
                  <option value="growth">Root &amp; Growth</option>
                  <option value="fruit">Fruit Size &amp; Shine</option>
                  <option value="protection">Crop Protection</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-neutral-600">
                  Product Description
                </label>
                <textarea
                  rows={3}
                  value={prodForm.description}
                  onChange={(e) => setProdForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Key benefits, active ingredients, and crop usage..."
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <button
              onClick={handleSaveProduct}
              className="mt-5 w-full rounded-lg bg-neutral-950 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800"
            >
              {editingProduct ? 'Save Changes' : 'Add Product'}
            </button>
          </div>
        </div>
      )}

      {/* Add Distributor Modal */}
      {isAddingDist && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-neutral-950">Add Distributor</h3>
              <button onClick={() => setIsAddingDist(false)}>
                <X className="h-5 w-5 text-neutral-500" />
              </button>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-neutral-600">Shop Name *</label>
                <input
                  type="text"
                  value={distForm.shopName}
                  onChange={(e) => setDistForm((d) => ({ ...d, shopName: e.target.value }))}
                  placeholder="e.g. Krushna Agro Center"
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-neutral-600">Owner Name</label>
                <input
                  type="text"
                  value={distForm.ownerName}
                  onChange={(e) => setDistForm((d) => ({ ...d, ownerName: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-neutral-600">Mobile *</label>
                <input
                  type="tel"
                  value={distForm.mobile}
                  onChange={(e) => setDistForm((d) => ({ ...d, mobile: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-neutral-600">District</label>
                <input
                  type="text"
                  value={distForm.district}
                  onChange={(e) => setDistForm((d) => ({ ...d, district: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-neutral-600">License No.</label>
                <input
                  type="text"
                  value={distForm.licenseNo}
                  onChange={(e) => setDistForm((d) => ({ ...d, licenseNo: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-xs"
                />
              </div>
            </div>
            <button
              onClick={handleSaveDistributor}
              className="mt-5 w-full rounded-lg bg-neutral-950 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800"
            >
              Create Distributor
            </button>
          </div>
        </div>
      )}

      <BillDetailModal
        bill={selectedBill}
        onClose={() => setSelectedBill(null)}
        onMarkPaid={(id) => updateBillStatus(id, 'Paid')}
        onReturn={(id) => updateBillStatus(id, 'Returned')}
        onDelete={(id) => deleteBill(id)}
      />
    </div>
  );
}
