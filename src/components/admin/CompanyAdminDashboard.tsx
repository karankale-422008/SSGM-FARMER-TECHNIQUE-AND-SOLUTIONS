import {
  AlertTriangle,
  BarChart3,
  Building2,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  MessageSquare,
  Package,
  Plus,
  Search,
  Send,
  ShieldCheck,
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

  // Aggregate Customers Onboarded across ALL distributors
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

  // Company-wide Analytics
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
      showToast(`Updated ${prodForm.name} — synced to all Distributor POS`);
    } else {
      addProduct({ ...prodForm, active: true });
      setIsAddingProduct(false);
      showToast(`Added ${prodForm.name} — now live in Distributor POS`);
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
    showToast('New distributor onboarded!');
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

    // Open first WhatsApp preview if 1 recipient, otherwise log batch
    if (targets.length === 1) {
      const c = targets[0];
      const phone = c.mobile.replace(/\D/g, '');
      const waPhone = phone.length === 10 ? `91${phone}` : phone;
      window.open(
        `https://wa.me/${waPhone}?text=${encodeURIComponent(personalizeMessage(msgText, c))}`,
        '_blank'
      );
    }

    showToast(`Campaign queued for ${targets.length} farmer(s)!`);
    setSelectedMobiles([]);
  };

  return (
    <div className="min-h-screen bg-[#f4f7f4] text-stone-900">
      {toast && (
        <div className="fixed top-16 right-4 z-50 flex items-center gap-2 rounded-xl bg-emerald-900 px-4 py-2.5 text-xs font-bold text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-amber-300" />
          {toast}
        </div>
      )}

      {/* Admin Header */}
      <div className="border-b border-emerald-900/15 bg-emerald-950 text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-0.5 text-[11px] font-bold text-amber-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              SSGM Central Command
            </div>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight">
              Company Admin Dashboard
            </h1>
            <p className="text-xs text-emerald-200/80">
              Full control over products, pricing, distributors, customer analytics &amp; bulk messaging
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'analytics', label: 'Sales Analytics', icon: BarChart3 },
              { id: 'products', label: 'Manage Products', icon: Package },
              { id: 'distributors', label: 'Distributors', icon: Building2 },
              { id: 'customers', label: 'Customers & Bills', icon: Users },
              { id: 'messaging', label: 'Bulk Messaging', icon: MessageSquare },
            ].map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id as AdminTab)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    active
                      ? 'bg-amber-400 text-emerald-950 shadow-sm'
                      : 'bg-emerald-900/60 text-emerald-100 hover:bg-emerald-800'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* ==================== 1. SALES ANALYTICS ==================== */}
        {tab === 'analytics' && (
          <div className="space-y-6">
            {companyStats.lowStockProducts.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950">
                <div className="flex items-center gap-2 font-bold">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  Low Stock Alert: {companyStats.lowStockProducts.map((p) => `${p.name} (${p.stock})`).join(', ')}
                </div>
                <button
                  onClick={() => setTab('products')}
                  className="font-bold text-amber-800 underline"
                >
                  Restock in Products →
                </button>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: 'Total Company Revenue',
                  val: `₹${companyStats.totalRevenue.toLocaleString('en-IN')}`,
                  sub: `${companyStats.totalBills} total bills`,
                  color: 'text-emerald-900',
                },
                {
                  label: 'Collected Amount',
                  val: `₹${companyStats.totalCollected.toLocaleString('en-IN')}`,
                  sub: 'Cash, UPI & Bank',
                  color: 'text-emerald-700',
                },
                {
                  label: 'Pending Dues',
                  val: `₹${companyStats.totalPending.toLocaleString('en-IN')}`,
                  sub: 'Across all distributors',
                  color: 'text-rose-600',
                },
                {
                  label: 'Farmers Onboarded',
                  val: companyStats.totalFarmers,
                  sub: `${companyStats.activeDistributors} active distributors`,
                  color: 'text-amber-700',
                },
              ].map((k) => (
                <div
                  key={k.label}
                  className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-xs"
                >
                  <p className="text-xs font-bold text-stone-500 uppercase">{k.label}</p>
                  <p className={`mt-2 text-2xl font-extrabold ${k.color}`}>{k.val}</p>
                  <p className="mt-1 text-xs text-stone-400">{k.sub}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              {/* Distributor Leaderboard */}
              <div className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-xs lg:col-span-7">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-base font-extrabold text-stone-900">
                    <TrendingUp className="h-4 w-4 text-emerald-700" />
                    Distributor Sales Performance
                  </h2>
                </div>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-stone-100 text-stone-500">
                        <th className="pb-2.5 font-bold">Distributor</th>
                        <th className="pb-2.5 font-bold">District</th>
                        <th className="pb-2.5 font-bold">Bills</th>
                        <th className="pb-2.5 font-bold">Farmers</th>
                        <th className="pb-2.5 font-bold">Revenue</th>
                        <th className="pb-2.5 font-bold">Pending</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {companyStats.byDist.map((d) => (
                        <tr key={d.id}>
                          <td className="py-3 font-bold text-stone-900">{d.shopName}</td>
                          <td className="py-3 text-stone-600">{d.district}</td>
                          <td className="py-3">{d.billCount}</td>
                          <td className="py-3">{d.farmers}</td>
                          <td className="py-3 font-bold text-emerald-700">
                            ₹{d.revenue.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 font-bold text-rose-600">
                            ₹{d.pending.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Top Selling Products */}
              <div className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-xs lg:col-span-5">
                <h2 className="text-base font-extrabold text-stone-900">
                  Top Products Across Network
                </h2>
                <div className="mt-4 space-y-3">
                  {companyStats.topProducts.map(([name, info]) => (
                    <div key={name}>
                      <div className="flex justify-between text-xs">
                        <span className="font-bold text-stone-800">
                          {name} ({info.qty} units)
                        </span>
                        <span className="font-bold text-emerald-700">
                          ₹{info.revenue.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="mt-1 h-2 w-full rounded-full bg-emerald-100">
                        <div
                          className="h-2 rounded-full bg-emerald-700"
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

        {/* ==================== 2. MANAGE PRODUCTS ==================== */}
        {tab === 'products' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-stone-900">
                  Master Product &amp; Pricing Control
                </h2>
                <p className="text-xs text-stone-500">
                  Only Company Admin can add products, change MRP/selling price, or update stock. Changes sync live to all Distributor POS.
                </p>
              </div>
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
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-900 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-800"
              >
                <Plus className="h-4 w-4" />
                Add New Product
              </button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-emerald-50/70 text-stone-600">
                    <tr>
                      <th className="p-3.5 font-bold">Product</th>
                      <th className="p-3.5 font-bold">Unit</th>
                      <th className="p-3.5 font-bold">MRP</th>
                      <th className="p-3.5 font-bold">Selling Price</th>
                      <th className="p-3.5 font-bold">Cost</th>
                      <th className="p-3.5 font-bold">Stock</th>
                      <th className="p-3.5 font-bold">Status</th>
                      <th className="p-3.5 text-right font-bold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {products.map((p) => (
                      <tr key={p.id} className="hover:bg-stone-50">
                        <td className="p-3.5">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.image}
                              alt={p.name}
                              className="h-10 w-10 rounded-lg object-cover"
                            />
                            <div>
                              <p className="font-bold text-stone-900">{p.name}</p>
                              <p className="text-[11px] text-stone-500">{p.nameMr}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-3.5 font-medium">{p.unit}</td>
                        <td className="p-3.5 text-stone-500 line-through">₹{p.mrp}</td>
                        <td className="p-3.5 font-extrabold text-emerald-700">₹{p.price}</td>
                        <td className="p-3.5 text-stone-600">₹{p.costPrice}</td>
                        <td className="p-3.5 font-bold">{p.stock}</td>
                        <td className="p-3.5">
                          <button
                            onClick={() => updateProduct(p.id, { active: !p.active })}
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              p.active
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-stone-200 text-stone-600'
                            }`}
                          >
                            {p.active ? 'Active' : 'Hidden'}
                          </button>
                        </td>
                        <td className="p-3.5 text-right">
                          <div className="inline-flex gap-1.5">
                            <button
                              onClick={() => openEditProduct(p)}
                              className="rounded-lg bg-emerald-50 p-1.5 text-emerald-800 hover:bg-emerald-100"
                              title="Edit Product & Price"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => {
                                deleteProduct(p.id);
                                showToast(`Deleted ${p.name}`);
                              }}
                              className="rounded-lg bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
                              title="Delete Product"
                            >
                              <Trash2 className="h-4 w-4" />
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

        {/* ==================== 3. MANAGE DISTRIBUTORS ==================== */}
        {tab === 'distributors' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-stone-900">
                  Manage Distributors ({distributors.length})
                </h2>
                <p className="text-xs text-stone-500">
                  Onboard authorized SSGM distributors and monitor their performance
                </p>
              </div>
              <button
                onClick={() => setIsAddingDist(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-900 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-800"
              >
                <Plus className="h-4 w-4" />
                Add Distributor
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {companyStats.byDist.map((d) => (
                <div
                  key={d.id}
                  className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-extrabold text-stone-900">{d.shopName}</h3>
                      <p className="text-xs text-stone-500">
                        Owner: {d.ownerName} • {d.mobile}
                      </p>
                      <p className="mt-1 text-xs text-stone-500">
                        {[d.village, d.taluka, d.district].filter(Boolean).join(', ')} • Lic:{' '}
                        {d.licenseNo || 'N/A'}
                      </p>
                    </div>
                    <button
                      onClick={() => updateDistributor(d.id, { active: !d.active })}
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        d.active
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {d.active ? 'Active' : 'Suspended'}
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-4 gap-2 rounded-xl bg-stone-50 p-3 text-center text-xs">
                    <div>
                      <p className="text-[10px] text-stone-500">Bills</p>
                      <p className="font-extrabold text-stone-900">{d.billCount}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-stone-500">Farmers</p>
                      <p className="font-extrabold text-stone-900">{d.farmers}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-stone-500">Revenue</p>
                      <p className="font-extrabold text-emerald-700">
                        ₹{d.revenue.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-stone-500">Due</p>
                      <p className="font-extrabold text-rose-600">
                        ₹{d.pending.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== 4. CUSTOMERS & ALL BILLS ==================== */}
        {tab === 'customers' && (
          <div className="space-y-6">
            {/* Onboarded Farmers Directory */}
            <div className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-stone-900">
                    Farmers Onboarded by Distributors ({customers.length})
                  </h2>
                  <p className="text-xs text-stone-500">
                    Complete farmer database across all distributor networks
                  </p>
                </div>
                <button
                  onClick={handleExportCSV}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-900/20 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export Bills CSV
                </button>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-stone-200 text-stone-500">
                    <tr>
                      <th className="pb-2.5 font-bold">Farmer</th>
                      <th className="pb-2.5 font-bold">Location</th>
                      <th className="pb-2.5 font-bold">Crop &amp; Land</th>
                      <th className="pb-2.5 font-bold">Onboarded By</th>
                      <th className="pb-2.5 font-bold">Total Spent</th>
                      <th className="pb-2.5 font-bold">Pending Due</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {customers.map((c) => (
                      <tr key={c.mobile}>
                        <td className="py-3">
                          <p className="font-bold text-stone-900">{c.name}</p>
                          <p className="text-[11px] text-stone-500">{c.mobile}</p>
                        </td>
                        <td className="py-3 text-stone-600">
                          {[c.village, c.district].filter(Boolean).join(', ')}
                        </td>
                        <td className="py-3">
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-800">
                            {c.crop} • {c.landAcres} ac
                          </span>
                        </td>
                        <td className="py-3 text-stone-700">{c.distributorName}</td>
                        <td className="py-3 font-bold text-emerald-700">
                          ₹{c.totalSpent.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 font-bold text-rose-600">
                          ₹{c.totalDue.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Live Feed of Every Bill Made by Distributors */}
            <div className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-extrabold text-stone-900">
                  All Distributor Bills ({filteredBills.length})
                </h2>

                <div className="flex flex-wrap gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
                    <input
                      type="text"
                      value={billSearch}
                      onChange={(e) => setBillSearch(e.target.value)}
                      placeholder="Search farmer, invoice..."
                      className="rounded-lg border border-stone-200 py-1.5 pr-3 pl-8 text-xs outline-none focus:border-emerald-700"
                    />
                  </div>

                  <select
                    value={distFilter}
                    onChange={(e) => setDistFilter(e.target.value)}
                    className="rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs outline-none"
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
                    className="rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs outline-none"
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
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 p-3.5 hover:bg-stone-50"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-stone-900">{b.customerName}</span>
                        <span className="text-xs text-stone-500">({b.invoiceNo})</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            b.paymentStatus === 'Paid'
                              ? 'bg-emerald-100 text-emerald-800'
                              : b.paymentStatus === 'Partial'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {b.paymentStatus}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-stone-500">
                        Distributor: <strong className="text-stone-700">{b.distributorName}</strong>{' '}
                        • {b.crop} ({b.landAcres} ac) •{' '}
                        {new Date(b.createdAt).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm font-extrabold text-stone-900">
                          ₹{b.total.toLocaleString('en-IN')}
                        </p>
                        {b.dueAmount > 0 && (
                          <p className="text-[11px] font-bold text-rose-600">
                            Due ₹{b.dueAmount.toLocaleString('en-IN')}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => setSelectedBill(b)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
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

        {/* ==================== 5. BULK MESSAGE PANEL ==================== */}
        {tab === 'messaging' && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Composer */}
            <div className="space-y-4 rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-xs lg:col-span-7">
              <div>
                <h2 className="text-lg font-extrabold text-stone-900">
                  Bulk Farmer Message Panel
                </h2>
                <p className="text-xs text-stone-500">
                  Send personalized WhatsApp campaigns to farmers onboarded by all distributors
                </p>
              </div>

              {/* Language */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-stone-500">Language:</span>
                {(['English', 'Marathi', 'Hinglish'] as const).map((l) => (
                  <button
                    key={l}
                    onClick={() => {
                      setMsgLang(l);
                      setMsgText(MESSAGE_TEMPLATES[msgTemplate][l]);
                    }}
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      msgLang === l
                        ? 'bg-emerald-900 text-white'
                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>

              {/* Quick Templates */}
              <div>
                <span className="block text-xs font-bold text-stone-500">Quick Templates:</span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {Object.keys(MESSAGE_TEMPLATES).map((tpl) => (
                    <button
                      key={tpl}
                      onClick={() => {
                        setMsgTemplate(tpl);
                        setMsgText(MESSAGE_TEMPLATES[tpl][msgLang]);
                      }}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                        msgTemplate === tpl
                          ? 'bg-amber-400 text-emerald-950'
                          : 'border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
                      }`}
                    >
                      {tpl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Message Box */}
              <div>
                <textarea
                  rows={5}
                  value={msgText}
                  onChange={(e) => setMsgText(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 p-3 text-sm text-stone-900 outline-none focus:border-emerald-700"
                />
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-stone-500">Insert:</span>
                  {['{name}', '{crop}', '{village}', '{acres}', '{due_amount}', '{last_product}'].map(
                    (tag) => (
                      <button
                        key={tag}
                        onClick={() => setMsgText((prev) => `${prev} ${tag}`)}
                        className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100"
                      >
                        {tag}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Live Preview */}
              {filteredMsgCustomers[0] && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
                  <p className="text-[10px] font-bold tracking-wider text-emerald-800 uppercase">
                    Live Preview (for {filteredMsgCustomers[0].name})
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-stone-800">
                    {personalizeMessage(msgText, filteredMsgCustomers[0])}
                  </p>
                </div>
              )}

              <button
                onClick={handleSendBulkMessages}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-800"
              >
                <Send className="h-4 w-4" />
                Send to{' '}
                {selectedMobiles.length > 0
                  ? `${selectedMobiles.length} Selected`
                  : `All ${filteredMsgCustomers.length}`}{' '}
                Farmer(s)
              </button>

              {campaigns.length > 0 && (
                <div className="border-t border-stone-100 pt-3">
                  <p className="text-xs font-bold text-stone-600">Recent Campaigns</p>
                  <div className="mt-2 space-y-1.5">
                    {campaigns.slice(0, 3).map((camp) => (
                      <div
                        key={camp.id}
                        className="flex justify-between rounded-lg bg-stone-50 px-3 py-2 text-xs"
                      >
                        <span>
                          <strong>{camp.templateType}</strong> ({camp.language}) →{' '}
                          {camp.recipientCount} farmers
                        </span>
                        <span className="text-stone-400">
                          {new Date(camp.sentAt).toLocaleTimeString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Recipient Selection */}
            <div className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-xs lg:col-span-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-stone-900">
                  Recipients ({filteredMsgCustomers.length})
                </h3>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700">
                  <input
                    type="checkbox"
                    checked={msgFilterDueOnly}
                    onChange={(e) => setMsgFilterDueOnly(e.target.checked)}
                    className="rounded accent-emerald-700"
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
                  className="flex-1 rounded-lg border border-stone-200 px-3 py-1.5 text-xs outline-none"
                />
                <select
                  value={msgFilterCrop}
                  onChange={(e) => setMsgFilterCrop(e.target.value)}
                  className="rounded-lg border border-stone-200 px-2 py-1.5 text-xs outline-none"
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
                      className="flex cursor-pointer items-center justify-between rounded-xl border border-stone-200 p-3 hover:bg-stone-50"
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
                          className="accent-emerald-700"
                        />
                        <div>
                          <p className="text-xs font-bold text-stone-900">{c.name}</p>
                          <p className="text-[11px] text-stone-500">
                            {c.mobile} • {c.crop} • {c.village || c.district}
                          </p>
                        </div>
                      </div>
                      {c.totalDue > 0 && (
                        <span className="text-[11px] font-bold text-rose-600">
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
      </div>

      {/* Add/Edit Product Modal */}
      {(isAddingProduct || editingProduct) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-stone-900">
                {editingProduct ? `Edit ${editingProduct.name}` : 'Add New SSGM Product'}
              </h3>
              <button
                onClick={() => {
                  setIsAddingProduct(false);
                  setEditingProduct(null);
                }}
              >
                <X className="h-5 w-5 text-stone-500" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-bold text-stone-600">Name (EN) *</label>
                <input
                  type="text"
                  value={prodForm.name}
                  onChange={(e) => setProdForm((p) => ({ ...p, name: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-600">Name (Marathi)</label>
                <input
                  type="text"
                  value={prodForm.nameMr}
                  onChange={(e) => setProdForm((p) => ({ ...p, nameMr: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-600">Unit</label>
                <input
                  type="text"
                  value={prodForm.unit}
                  onChange={(e) => setProdForm((p) => ({ ...p, unit: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-600">Category</label>
                <select
                  value={prodForm.category}
                  onChange={(e) =>
                    setProdForm((p) => ({
                      ...p,
                      category: e.target.value as CatalogProduct['category'],
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-xs"
                >
                  <option value="soil">Soil &amp; pH Health</option>
                  <option value="growth">Root &amp; Growth</option>
                  <option value="fruit">Fruit Size &amp; Shine</option>
                  <option value="protection">Crop Protection</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-600">MRP (₹)</label>
                <input
                  type="number"
                  value={prodForm.mrp}
                  onChange={(e) => setProdForm((p) => ({ ...p, mrp: Number(e.target.value) }))}
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-600">
                  Selling Price (₹)
                </label>
                <input
                  type="number"
                  value={prodForm.price}
                  onChange={(e) => setProdForm((p) => ({ ...p, price: Number(e.target.value) }))}
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-600">Cost Price (₹)</label>
                <input
                  type="number"
                  value={prodForm.costPrice}
                  onChange={(e) =>
                    setProdForm((p) => ({ ...p, costPrice: Number(e.target.value) }))
                  }
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-600">Stock</label>
                <input
                  type="number"
                  value={prodForm.stock}
                  onChange={(e) => setProdForm((p) => ({ ...p, stock: Number(e.target.value) }))}
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <button
              onClick={handleSaveProduct}
              className="mt-5 w-full rounded-xl bg-emerald-900 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
            >
              {editingProduct ? 'Save Changes' : 'Add Product'}
            </button>
          </div>
        </div>
      )}

      {/* Add Distributor Modal */}
      {isAddingDist && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-stone-900">Onboard New Distributor</h3>
              <button onClick={() => setIsAddingDist(false)}>
                <X className="h-5 w-5 text-stone-500" />
              </button>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-stone-600">Shop Name *</label>
                <input
                  type="text"
                  value={distForm.shopName}
                  onChange={(e) => setDistForm((d) => ({ ...d, shopName: e.target.value }))}
                  placeholder="e.g. Krushna Agro Center"
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-600">Owner Name</label>
                <input
                  type="text"
                  value={distForm.ownerName}
                  onChange={(e) => setDistForm((d) => ({ ...d, ownerName: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-600">Mobile *</label>
                <input
                  type="tel"
                  value={distForm.mobile}
                  onChange={(e) => setDistForm((d) => ({ ...d, mobile: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-600">District</label>
                <input
                  type="text"
                  value={distForm.district}
                  onChange={(e) => setDistForm((d) => ({ ...d, district: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-600">License No.</label>
                <input
                  type="text"
                  value={distForm.licenseNo}
                  onChange={(e) => setDistForm((d) => ({ ...d, licenseNo: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-xs"
                />
              </div>
            </div>
            <button
              onClick={handleSaveDistributor}
              className="mt-5 w-full rounded-xl bg-emerald-900 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
            >
              Create Distributor Account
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
