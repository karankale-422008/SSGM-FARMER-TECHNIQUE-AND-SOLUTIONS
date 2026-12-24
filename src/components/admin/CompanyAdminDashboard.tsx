import {
  AlertTriangle,
  BarChart3,
  Building2,
  CheckCircle2,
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
import type { Bill, CatalogProduct, PaymentStatus } from '../../types/pos';
import { BillDetailModal } from '../pos/BillDetailModal';

type AdminTab = 'analytics' | 'products' | 'distributors' | 'customers' | 'messaging';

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
      'Hello {name} ji, {last_product} use karne kead aapke {crop} crop ka result kaisa hai? Free guidance ke liye reply karein — SSGM.',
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

const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof BarChart3 }[] = [
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'distributors', label: 'Distributors', icon: Building2 },
  { id: 'customers', label: 'Customers & Bills', icon: Users },
  { id: 'messaging', label: 'Bulk Messaging', icon: MessageSquare },
];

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

  const [tab, setTab] = useState<AdminTab>('analytics');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);

  // Product Form Modal
  const [editingProduct, setEditingProduct] = useState<CatalogProduct | null>(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [prodForm, setProdForm] = useState({
    name: '',
    nameMr: '',
    subtitle: '',
    subtitleMr: '',
    category: 'growth' as CatalogProduct['category'],
    unit: '1 L',
    mrp: 1500,
    price: 1250,
    costPrice: 800,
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

  const companyStats = useMemo(() => {
    const valid = bills.filter((b) => b.paymentStatus !== 'Returned');
    const totalRevenue = valid.reduce((s, b) => s + b.total, 0);
    const totalCollected = valid.reduce((s, b) => s + b.paidAmount, 0);
    const totalPending = valid.reduce((s, b) => s + b.dueAmount, 0);
    const totalCost = valid.reduce(
      (s, b) => s + b.items.reduce((isum, i) => isum + i.costPrice * i.qty, 0),
      0
    );

    const byDist = distributors.map((d) => {
      const dbills = valid.filter((b) => b.distributorId === d.id);
      const uniqueFarmers = new Set(dbills.map((b) => b.customerMobile)).size;
      return {
        ...d,
        billCount: dbills.length,
        revenue: dbills.reduce((s, b) => s + b.total, 0),
        collected: dbills.reduce((s, b) => s + b.paidAmount, 0),
        pending: dbills.reduce((s, b) => s + b.dueAmount, 0),
        farmers: uniqueFarmers,
      };
    });

    const byProduct = new Map<string, { qty: number; revenue: number }>();
    valid.forEach((b) => {
      b.items.forEach((i) => {
        const cur = byProduct.get(i.productName) ?? { qty: 0, revenue: 0 };
        cur.qty += i.qty;
        cur.revenue += i.total;
        byProduct.set(i.productName, cur);
      });
    });

    const lowStockProducts = products.filter((p) => p.stock <= 20);

    return {
      totalRevenue,
      totalCollected,
      totalPending,
      totalProfit: Math.max(0, totalRevenue - totalCost),
      totalBills: bills.length,
      totalFarmers: customers.length,
      activeDistributors: distributors.filter((d) => d.active).length,
      byDist: byDist.sort((a, b) => b.revenue - a.revenue),
      topProducts: Array.from(byProduct.entries()).sort((a, b) => b[1].revenue - a[1].revenue),
      lowStockProducts,
    };
  }, [bills, distributors, products, customers.length]);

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
      'Total',
      'Paid',
      'Due',
      'Status',
    ];
    const rows = filteredBills.map((b) => [
      b.invoiceNo,
      new Date(b.createdAt).toLocaleDateString('en-IN'),
      `"${b.distributorName}"`,
      `"${b.customerName}"`,
      b.customerMobile,
      b.crop,
      b.landAcres,
      `"${b.village || b.district}"`,
      b.total,
      b.paidAmount,
      b.dueAmount,
      b.paymentStatus,
    ]);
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
      category: p.category,
      unit: p.unit,
      mrp: p.mrp,
      price: p.price,
      costPrice: p.costPrice,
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
      {/* Toast */}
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
                onClick={() => setTab(item.id)}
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

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Minimal Top Bar */}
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
          {/* ==================== 1. ANALYTICS ==================== */}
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
                    label: 'Total Revenue',
                    val: `₹${companyStats.totalRevenue.toLocaleString('en-IN')}`,
                    sub: `${companyStats.totalBills} total bills`,
                  },
                  {
                    label: 'Collected',
                    val: `₹${companyStats.totalCollected.toLocaleString('en-IN')}`,
                    sub: 'Cash, UPI & Bank',
                  },
                  {
                    label: 'Pending Dues',
                    val: `₹${companyStats.totalPending.toLocaleString('en-IN')}`,
                    sub: 'Across all distributors',
                  },
                  {
                    label: 'Farmers Onboarded',
                    val: companyStats.totalFarmers,
                    sub: `${companyStats.activeDistributors} active distributors`,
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
                    Distributor Performance
                  </h3>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-neutral-200 text-neutral-500">
                          <th className="pb-2.5 font-semibold">Distributor</th>
                          <th className="pb-2.5 font-semibold">District</th>
                          <th className="pb-2.5 font-semibold">Bills</th>
                          <th className="pb-2.5 font-semibold">Farmers</th>
                          <th className="pb-2.5 font-semibold">Revenue</th>
                          <th className="pb-2.5 font-semibold">Pending</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {companyStats.byDist.map((d) => (
                          <tr key={d.id}>
                            <td className="py-3 font-semibold text-neutral-950">{d.shopName}</td>
                            <td className="py-3 text-neutral-500">{d.district}</td>
                            <td className="py-3">{d.billCount}</td>
                            <td className="py-3">{d.farmers}</td>
                            <td className="py-3 font-semibold text-neutral-950">
                              ₹{d.revenue.toLocaleString('en-IN')}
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
                  <h3 className="text-sm font-bold text-neutral-950">Top Products</h3>
                  <div className="mt-4 space-y-3.5">
                    {companyStats.topProducts.map(([name, info]) => (
                      <div key={name}>
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-neutral-800">
                            {name} ({info.qty})
                          </span>
                          <span className="font-semibold text-neutral-950">
                            ₹{info.revenue.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full rounded-full bg-neutral-100">
                          <div
                            className="h-1.5 rounded-full bg-neutral-900"
                            style={{
                              width: `${Math.min(
                                100,
                                (info.revenue / (companyStats.totalRevenue || 1)) * 100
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

          {/* ==================== 2. PRODUCTS ==================== */}
          {tab === 'products' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-neutral-500">
                  Pricing, stock, and product visibility are controlled exclusively here and synced to all Distributor POS.
                </p>
                <button
                  onClick={() => {
                    setEditingProduct(null);
                    setProdForm({
                      name: '',
                      nameMr: '',
                      subtitle: '',
                      subtitleMr: '',
                      category: 'growth',
                      unit: '1 L',
                      mrp: 1500,
                      price: 1250,
                      costPrice: 800,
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
                        <th className="p-3.5 font-semibold">Product</th>
                        <th className="p-3.5 font-semibold">Unit</th>
                        <th className="p-3.5 font-semibold">MRP</th>
                        <th className="p-3.5 font-semibold">Price</th>
                        <th className="p-3.5 font-semibold">Cost</th>
                        <th className="p-3.5 font-semibold">Stock</th>
                        <th className="p-3.5 font-semibold">Status</th>
                        <th className="p-3.5 text-right font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {products.map((p) => (
                        <tr key={p.id} className="hover:bg-neutral-50">
                          <td className="p-3.5">
                            <div className="flex items-center gap-3">
                              <img
                                src={p.image}
                                alt={p.name}
                                className="h-9 w-9 rounded-md border border-neutral-200 object-cover"
                              />
                              <div>
                                <p className="font-semibold text-neutral-950">{p.name}</p>
                                <p className="text-[11px] text-neutral-500">{p.nameMr}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-3.5 text-neutral-600">{p.unit}</td>
                          <td className="p-3.5 text-neutral-400 line-through">₹{p.mrp}</td>
                          <td className="p-3.5 font-bold text-neutral-950">₹{p.price}</td>
                          <td className="p-3.5 text-neutral-600">₹{p.costPrice}</td>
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
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================== 3. DISTRIBUTORS ==================== */}
          {tab === 'distributors' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-neutral-500">
                  Authorized SSGM distributors ({distributors.length})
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
                    className="rounded-xl border border-neutral-200 bg-white p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-neutral-950">{d.shopName}</h3>
                        <p className="text-xs text-neutral-500">
                          {d.ownerName} • {d.mobile}
                        </p>
                        <p className="mt-1 text-xs text-neutral-400">
                          {[d.village, d.taluka, d.district].filter(Boolean).join(', ')} • Lic:{' '}
                          {d.licenseNo || 'N/A'}
                        </p>
                      </div>
                      <button
                        onClick={() => updateDistributor(d.id, { active: !d.active })}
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
                        <p className="text-[10px] text-neutral-400">Farmers</p>
                        <p className="font-bold text-neutral-950">{d.farmers}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-neutral-400">Revenue</p>
                        <p className="font-bold text-neutral-950">
                          ₹{d.revenue.toLocaleString('en-IN')}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-neutral-400">Due</p>
                        <p className="font-bold text-neutral-600">
                          ₹{d.pending.toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== 4. CUSTOMERS & BILLS ==================== */}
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
                        <th className="pb-2.5 font-semibold">Spent</th>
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
                  {filteredBills.map((b) => (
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
                          {b.distributorName} • {b.crop} ({b.landAcres} ac) •{' '}
                          {new Date(b.createdAt).toLocaleDateString('en-IN')}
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
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==================== 5. BULK MESSAGING ==================== */}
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
                <label className="block text-[11px] font-semibold text-neutral-600">Unit</label>
                <input
                  type="text"
                  value={prodForm.unit}
                  onChange={(e) => setProdForm((p) => ({ ...p, unit: e.target.value }))}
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
                <label className="block text-[11px] font-semibold text-neutral-600">
                  Selling Price (₹)
                </label>
                <input
                  type="number"
                  value={prodForm.price}
                  onChange={(e) => setProdForm((p) => ({ ...p, price: Number(e.target.value) }))}
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-neutral-600">Cost Price (₹)</label>
                <input
                  type="number"
                  value={prodForm.costPrice}
                  onChange={(e) =>
                    setProdForm((p) => ({ ...p, costPrice: Number(e.target.value) }))
                  }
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
