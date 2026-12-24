import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  History,
  Home,
  Lock,
  Minus,
  Package,
  Plus,
  Receipt,
  Save,
  Search,
  ShoppingCart,
  Trash2,
  User,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useAppStore } from '../../context/AppStoreContext';
import type { Bill, BillItem, CatalogProduct, PaymentMode, PaymentStatus } from '../../types/pos';
import { BillDetailModal } from './BillDetailModal';

type PosTab = 'home' | 'billing' | 'history' | 'analytics' | 'profile';

const CROPS = ['Onion', 'Grapes', 'Pomegranate', 'Sugarcane', 'Tomato', 'Cotton', 'Banana', 'Soybean', 'Other'];
const PAYMENT_MODES: PaymentMode[] = ['Cash', 'UPI', 'Card', 'Bank Transfer'];

export function DistributorPOS() {
  const {
    products,
    distributors,
    activeDistributor,
    setActiveDistributorId,
    bills,
    createBill,
    updateBillStatus,
    deleteBill,
    updateDistributor,
  } = useAppStore();

  const [tab, setTab] = useState<PosTab>('home');
  const [productSearch, setProductSearch] = useState('');
  const [cart, setCart] = useState<{ product: CatalogProduct; qty: number }[]>([]);
  const [discount, setDiscount] = useState<number>(0);

  // Billing Customer Form
  const [returningSearch, setReturningSearch] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerMobile, setCustomerMobile] = useState('');
  const [landAcres, setLandAcres] = useState('');
  const [crop, setCrop] = useState('Onion');
  const [district, setDistrict] = useState(activeDistributor.district || 'Nashik');
  const [taluka, setTaluka] = useState(activeDistributor.taluka || '');
  const [village, setVillage] = useState(activeDistributor.village || '');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('Cash');
  const [paymentStatus, setPaymentStatus] = useState<Exclude<PaymentStatus, 'Returned'>>('Paid');
  const [partialPaid, setPartialPaid] = useState<string>('');
  const [billingSearch, setBillingSearch] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  // History State
  const [historyFilter, setHistoryFilter] = useState<'All' | PaymentStatus>('All');
  const [historySearch, setHistorySearch] = useState('');
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);

  // Analytics Filters
  const [fyFilter, setFyFilter] = useState('FY 2026-27');

  // Profile Draft
  const [profileDraft, setProfileDraft] = useState({
    shopName: activeDistributor.shopName,
    ownerName: activeDistributor.ownerName,
    mobile: activeDistributor.mobile,
    gstNo: activeDistributor.gstNo,
    licenseNo: activeDistributor.licenseNo,
    address: activeDistributor.address,
    state: activeDistributor.state,
    district: activeDistributor.district,
    taluka: activeDistributor.taluka,
    village: activeDistributor.village,
    lowStockThreshold: activeDistributor.lowStockThreshold,
  });

  const activeProducts = useMemo(() => products.filter((p) => p.active), [products]);

  const myBills = useMemo(
    () => bills.filter((b) => b.distributorId === activeDistributor.id),
    [bills, activeDistributor.id]
  );

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const addToCart = (product: CatalogProduct) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { product, qty: 1 }];
    });
    showToast(`Added ${product.name} to bill`);
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.product.id === productId ? { ...i, qty: Math.max(0, i.qty + delta) } : i
        )
        .filter((i) => i.qty > 0)
    );
  };

  const cartSubtotal = cart.reduce((sum, i) => sum + i.product.price * i.qty, 0);
  const cartTotal = Math.max(0, cartSubtotal - (Number(discount) || 0));

  // Returning customers for quick auto-fill
  const returningCustomers = useMemo(() => {
    const map = new Map<string, Bill>();
    myBills.forEach((b) => {
      if (!map.has(b.customerMobile)) map.set(b.customerMobile, b);
    });
    const list = Array.from(map.values());
    const q = returningSearch.trim().toLowerCase();
    if (!q) return [];
    return list.filter(
      (c) =>
        c.customerName.toLowerCase().includes(q) ||
        c.customerMobile.includes(q)
    );
  }, [myBills, returningSearch]);

  const handleSelectReturning = (c: Bill) => {
    setCustomerName(c.customerName);
    setCustomerMobile(c.customerMobile);
    setLandAcres(String(c.landAcres));
    setCrop(c.crop);
    setDistrict(c.district);
    setTaluka(c.taluka);
    setVillage(c.village);
    setReturningSearch('');
  };

  const handleGenerateBill = () => {
    if (cart.length === 0) {
      showToast('Add at least one product to the cart');
      return;
    }
    if (!customerName.trim() || customerMobile.trim().length < 10) {
      showToast('Enter customer name & 10-digit mobile number');
      return;
    }

    const paidAmt =
      paymentStatus === 'Paid'
        ? cartTotal
        : paymentStatus === 'Credit'
          ? 0
          : Math.min(cartTotal, Math.max(0, Number(partialPaid) || 0));

    const items: BillItem[] = cart.map((c) => ({
      productId: c.product.id,
      productName: c.product.name,
      unit: c.product.unit,
      qty: c.qty,
      price: c.product.price,
      costPrice: c.product.costPrice,
      total: c.product.price * c.qty,
    }));

    const created = createBill({
      distributorId: activeDistributor.id,
      distributorName: activeDistributor.shopName,
      customerName: customerName.trim(),
      customerMobile: customerMobile.trim(),
      landAcres: Number(landAcres) || 1,
      crop,
      district: district.trim(),
      taluka: taluka.trim(),
      village: village.trim(),
      items,
      subtotal: cartSubtotal,
      discount: Number(discount) || 0,
      total: cartTotal,
      paidAmount: paidAmt,
      dueAmount: Math.max(0, cartTotal - paidAmt),
      paymentMode,
      paymentStatus,
    });

    setCart([]);
    setDiscount(0);
    setCustomerName('');
    setCustomerMobile('');
    setLandAcres('');
    setPartialPaid('');
    setSelectedBill(created);
    showToast(`Bill ${created.invoiceNo} saved!`);
  };

  // Analytics & History Metrics
  const metrics = useMemo(() => {
    const validBills = myBills.filter((b) => b.paymentStatus !== 'Returned');
    const returnedBills = myBills.filter((b) => b.paymentStatus === 'Returned');
    const totalRevenue = validBills.reduce((s, b) => s + b.total, 0);
    const collected = validBills.reduce((s, b) => s + b.paidAmount, 0);
    const pending = validBills.reduce((s, b) => s + b.dueAmount, 0);
    const totalCost = validBills.reduce(
      (s, b) => s + b.items.reduce((isum, i) => isum + i.costPrice * i.qty, 0),
      0
    );
    const profit = Math.max(0, totalRevenue - totalCost);
    const paidCount = validBills.filter((b) => b.paymentStatus === 'Paid').length;
    const pendingCount = validBills.filter((b) => b.dueAmount > 0).length;
    const returnAmt = returnedBills.reduce((s, b) => s + b.total, 0);

    // Breakdowns
    const byProduct = new Map<string, number>();
    const byCategory = new Map<string, number>();
    const byCrop = new Map<string, number>();
    const byPaymentMode = new Map<string, number>();
    const byVillage = new Map<string, number>();
    const landBuckets = { '1-5 acres': 0, '6-10 acres': 0, '10+ acres': 0 };
    const uniqueCustomers = new Set<string>();

    validBills.forEach((b) => {
      uniqueCustomers.add(b.customerMobile);
      byCrop.set(b.crop, (byCrop.get(b.crop) ?? 0) + 1);
      byPaymentMode.set(b.paymentMode, (byPaymentMode.get(b.paymentMode) ?? 0) + 1);
      if (b.village) byVillage.set(b.village, (byVillage.get(b.village) ?? 0) + b.total);
      if (b.landAcres <= 5) landBuckets['1-5 acres'] += 1;
      else if (b.landAcres <= 10) landBuckets['6-10 acres'] += 1;
      else landBuckets['10+ acres'] += 1;

      b.items.forEach((item) => {
        byProduct.set(item.productName, (byProduct.get(item.productName) ?? 0) + item.total);
        const prod = products.find((p) => p.id === item.productId);
        const cat = prod?.category ?? 'other';
        byCategory.set(cat, (byCategory.get(cat) ?? 0) + item.total);
      });
    });

    return {
      totalBills: myBills.length,
      totalRevenue,
      collected,
      pending,
      profit,
      paidCount,
      pendingCount,
      returnCount: returnedBills.length,
      returnAmt,
      uniqueCustomers: uniqueCustomers.size,
      avgBill: validBills.length ? Math.round(totalRevenue / validBills.length) : 0,
      topProducts: Array.from(byProduct.entries()).sort((a, b) => b[1] - a[1]),
      byCategory: Array.from(byCategory.entries()).sort((a, b) => b[1] - a[1]),
      byCrop: Array.from(byCrop.entries()).sort((a, b) => b[1] - a[1]),
      byPaymentMode: Array.from(byPaymentMode.entries()),
      byVillage: Array.from(byVillage.entries()).sort((a, b) => b[1] - a[1]),
      landBuckets,
    };
  }, [myBills, products]);

  const lowStockCount = activeProducts.filter(
    (p) => p.stock <= activeDistributor.lowStockThreshold
  ).length;

  const filteredHomeProducts = activeProducts.filter((p) => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.nameMr.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  const filteredBillingProducts = activeProducts.filter((p) => {
    const q = billingSearch.trim().toLowerCase();
    if (!q) return false;
    return p.name.toLowerCase().includes(q) || p.nameMr.toLowerCase().includes(q);
  });

  const filteredHistory = myBills.filter((b) => {
    const matchesStatus =
      historyFilter === 'All' ? true : b.paymentStatus === historyFilter;
    const q = historySearch.trim().toLowerCase();
    if (!q) return matchesStatus;
    return (
      matchesStatus &&
      (b.customerName.toLowerCase().includes(q) ||
        b.invoiceNo.toLowerCase().includes(q) ||
        b.customerMobile.includes(q))
    );
  });

  return (
    <div className="min-h-screen bg-[#07120c] pb-24 text-stone-100">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-16 right-4 z-50 flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-900 px-4 py-2.5 text-xs font-bold text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-emerald-300" />
          {toast}
        </div>
      )}

      {/* Top POS Bar */}
      <div className="border-b border-emerald-900/50 bg-[#0b1b12] px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold text-emerald-400">
              SSGM Distributor POS
            </p>
            <h1 className="text-lg font-extrabold text-white">
              {activeDistributor.shopName}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1 rounded-full border border-emerald-700/60 bg-emerald-950 px-3 py-1 text-[11px] font-semibold text-emerald-300 sm:inline-flex">
              <Lock className="h-3 w-3" />
              Company-Controlled Pricing
            </span>
            {cart.length > 0 && (
              <button
                onClick={() => setTab('billing')}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                {cart.reduce((s, i) => s + i.qty, 0)} • ₹{cartTotal.toLocaleString('en-IN')}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6">
        {/* ==================== 1. PRODUCTS PAGE (HOME) ==================== */}
        {tab === 'home' && (
          <div className="space-y-5">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search SSGM products..."
                className="w-full rounded-xl border border-emerald-900/60 bg-[#0d1e14] py-3 pr-4 pl-10 text-sm text-white placeholder-stone-500 outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-emerald-900/50 bg-[#0d1e14] p-4">
                <Package className="h-5 w-5 text-emerald-400" />
                <p className="mt-2 text-[11px] font-bold tracking-wider text-stone-400 uppercase">
                  Total Products
                </p>
                <p className="mt-0.5 text-2xl font-extrabold text-white">
                  {activeProducts.length}
                </p>
              </div>
              <div className="rounded-xl border border-emerald-900/50 bg-[#0d1e14] p-4">
                <AlertTriangle className="h-5 w-5 text-amber-400" />
                <p className="mt-2 text-[11px] font-bold tracking-wider text-stone-400 uppercase">
                  Low Stock
                </p>
                <p className="mt-0.5 text-2xl font-extrabold text-amber-300">
                  {lowStockCount}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-stone-200">
                All Products ({filteredHomeProducts.length})
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] text-stone-400">
                <Lock className="h-3 w-3 text-emerald-400" />
                Managed by Company Admin
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredHomeProducts.map((p) => {
                const isLow = p.stock <= activeDistributor.lowStockThreshold;
                return (
                  <div
                    key={p.id}
                    className="flex flex-col justify-between rounded-2xl border border-emerald-900/50 bg-[#0d1e14] p-3.5 transition hover:border-emerald-600/50"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="h-16 w-16 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-extrabold text-white">
                          {p.name}
                        </h3>
                        <p className="truncate text-[11px] text-stone-400">
                          {p.unit} • {p.category}
                        </p>
                        <p className="mt-1 text-base font-extrabold text-emerald-400">
                          ₹{p.price.toLocaleString('en-IN')}
                          <span className="ml-1.5 text-[11px] font-normal text-stone-500 line-through">
                            ₹{p.mrp}
                          </span>
                        </p>
                        <p
                          className={`text-[11px] font-semibold ${
                            isLow ? 'text-amber-400' : 'text-stone-400'
                          }`}
                        >
                          {p.stock} {p.unit} left
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => addToCart(p)}
                      disabled={p.stock <= 0}
                      className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-900/70 py-2 text-xs font-bold text-emerald-200 transition hover:bg-emerald-600 hover:text-white disabled:opacity-40"
                    >
                      <ShoppingCart className="h-3.5 w-3.5" />
                      {p.stock > 0 ? '+ Add to Bill' : 'Out of Stock'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== 2. BILLING PAGE ==================== */}
        {tab === 'billing' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-extrabold text-white">Billing</h2>
              <p className="text-xs text-stone-400">
                Search and add products to build a farmer bill
              </p>
            </div>

            {/* Returning Customer Quick Fill */}
            <div className="rounded-xl border border-emerald-900/50 bg-[#0d1e14] p-3.5">
              <label className="block text-[11px] font-bold tracking-wider text-amber-300 uppercase">
                Returning Customer?
              </label>
              <div className="relative mt-2">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  value={returningSearch}
                  onChange={(e) => setReturningSearch(e.target.value)}
                  placeholder="Search by farmer name or mobile..."
                  className="w-full rounded-lg border border-emerald-900/60 bg-[#07120c] py-2 pr-3 pl-9 text-xs text-white placeholder-stone-500 outline-none focus:border-emerald-500"
                />
              </div>
              {returningCustomers.length > 0 && (
                <div className="mt-2 space-y-1">
                  {returningCustomers.map((c) => (
                    <button
                      key={c.customerMobile}
                      onClick={() => handleSelectReturning(c)}
                      className="flex w-full items-center justify-between rounded-lg bg-emerald-950/70 px-3 py-2 text-left text-xs hover:bg-emerald-900"
                    >
                      <span className="font-bold text-white">{c.customerName}</span>
                      <span className="text-stone-400">
                        {c.customerMobile} • {c.crop} ({c.village || c.district})
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Search product to add */}
            <div className="rounded-xl border border-emerald-900/50 bg-[#0d1e14] p-3.5">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  value={billingSearch}
                  onChange={(e) => setBillingSearch(e.target.value)}
                  placeholder="Search product by name to add..."
                  className="w-full rounded-lg border border-emerald-900/60 bg-[#07120c] py-2.5 pr-3 pl-9 text-xs text-white placeholder-stone-500 outline-none focus:border-emerald-500"
                />
              </div>

              {filteredBillingProducts.length > 0 && (
                <div className="mt-2 max-h-48 space-y-1.5 overflow-y-auto">
                  {filteredBillingProducts.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-lg border border-emerald-900/40 bg-[#07120c] px-3 py-2"
                    >
                      <div>
                        <p className="text-xs font-bold text-white">{p.name}</p>
                        <p className="text-[11px] text-emerald-400">
                          ₹{p.price} • {p.unit} ({p.stock} left)
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          addToCart(p);
                          setBillingSearch('');
                        }}
                        className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-bold text-white"
                      >
                        + Add
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Cart */}
            <div className="rounded-xl border border-emerald-900/50 bg-[#0d1e14] p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold tracking-wider text-stone-300 uppercase">
                  Cart ({cart.length} {cart.length === 1 ? 'item' : 'items'})
                </h3>
                {cart.length > 0 && (
                  <button
                    onClick={() => setCart([])}
                    className="inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Clear
                  </button>
                )}
              </div>

              {cart.length === 0 ? (
                <p className="py-6 text-center text-xs text-stone-500">
                  Search above or tap "+ Add to Bill" from Products
                </p>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {cart.map(({ product, qty }) => (
                    <div
                      key={product.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-emerald-900/40 bg-[#07120c] p-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-white">
                          {product.name}
                        </p>
                        <p className="text-[11px] text-stone-400">
                          {qty} × ₹{product.price} ={' '}
                          <span className="font-bold text-emerald-400">
                            ₹{(qty * product.price).toLocaleString('en-IN')}
                          </span>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateCartQty(product.id, -1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-950 text-stone-200 hover:bg-emerald-900"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-bold">{qty}</span>
                        <button
                          onClick={() => updateCartQty(product.id, 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-950 text-stone-200 hover:bg-emerald-900"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  <div className="flex items-center justify-between border-t border-emerald-900/50 pt-3">
                    <div>
                      <p className="text-[11px] text-stone-400">TOTAL</p>
                      <p className="text-xl font-extrabold text-emerald-400">
                        ₹{cartTotal.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div className="w-28">
                      <label className="block text-[10px] text-stone-400">Discount ₹</label>
                      <input
                        type="number"
                        min={0}
                        value={discount}
                        onChange={(e) => setDiscount(Number(e.target.value))}
                        className="mt-1 w-full rounded-lg border border-emerald-900/60 bg-[#07120c] px-2.5 py-1.5 text-right text-sm font-bold text-white outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Customer Information */}
            <div className="rounded-xl border border-emerald-900/50 bg-[#0d1e14] p-4">
              <h3 className="text-xs font-bold tracking-wider text-stone-300 uppercase">
                Customer Information
              </h3>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] text-stone-400">Name *</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full name"
                    className="mt-1 w-full rounded-lg border border-emerald-900/60 bg-[#07120c] px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-stone-400">Mobile *</label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={customerMobile}
                    onChange={(e) => setCustomerMobile(e.target.value.replace(/\D/g, ''))}
                    placeholder="10-digit mobile"
                    className="mt-1 w-full rounded-lg border border-emerald-900/60 bg-[#07120c] px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-stone-400">Land (acres)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={landAcres}
                    onChange={(e) => setLandAcres(e.target.value)}
                    placeholder="e.g. 3.5"
                    className="mt-1 w-full rounded-lg border border-emerald-900/60 bg-[#07120c] px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-stone-400">Annual Crop</label>
                  <select
                    value={crop}
                    onChange={(e) => setCrop(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-emerald-900/60 bg-[#07120c] px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"
                  >
                    {CROPS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-stone-400">District</label>
                  <input
                    type="text"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="District"
                    className="mt-1 w-full rounded-lg border border-emerald-900/60 bg-[#07120c] px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-stone-400">Taluka</label>
                  <input
                    type="text"
                    value={taluka}
                    onChange={(e) => setTaluka(e.target.value)}
                    placeholder="Taluka"
                    className="mt-1 w-full rounded-lg border border-emerald-900/60 bg-[#07120c] px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] text-stone-400">Village</label>
                  <input
                    type="text"
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    placeholder="Village name"
                    className="mt-1 w-full rounded-lg border border-emerald-900/60 bg-[#07120c] px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Payment Mode & Status */}
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] text-stone-400">Payment Mode</label>
                  <select
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
                    className="mt-1 w-full rounded-lg border border-emerald-900/60 bg-[#07120c] px-3 py-2 text-xs text-white outline-none"
                  >
                    {PAYMENT_MODES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-stone-400">Payment Status</label>
                  <div className="mt-1 grid grid-cols-3 gap-1.5">
                    {(['Paid', 'Partial', 'Credit'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setPaymentStatus(st)}
                        className={`rounded-lg py-2 text-xs font-bold transition ${
                          paymentStatus === st
                            ? 'bg-emerald-600 text-white'
                            : 'border border-emerald-900/60 bg-[#07120c] text-stone-400 hover:text-white'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {paymentStatus === 'Partial' && (
                <div className="mt-3">
                  <label className="block text-[11px] text-amber-300">
                    Paid Amount Now (₹) — Remaining will be marked Due
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={cartTotal}
                    value={partialPaid}
                    onChange={(e) => setPartialPaid(e.target.value)}
                    placeholder={`Max ₹${cartTotal}`}
                    className="mt-1 w-full rounded-lg border border-amber-500/40 bg-[#07120c] px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
              )}

              <button
                onClick={handleGenerateBill}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-extrabold text-white shadow-lg transition hover:bg-emerald-500"
              >
                <Receipt className="h-4 w-4" />
                Generate Bill →
              </button>
            </div>
          </div>
        )}

        {/* ==================== 3. HISTORY PAGE ==================== */}
        {tab === 'history' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-extrabold text-white">Transactions</h2>
              <p className="text-xs text-stone-400">Full billing &amp; payment history</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'TOTAL BILLS', val: metrics.totalBills, cls: 'text-white' },
                { label: 'TOTAL AMOUNT', val: `₹${metrics.totalRevenue.toLocaleString('en-IN')}`, cls: 'text-white' },
                { label: 'COLLECTED', val: `₹${metrics.collected.toLocaleString('en-IN')}`, cls: 'text-emerald-400' },
                { label: 'PENDING AMT', val: `₹${metrics.pending.toLocaleString('en-IN')}`, cls: 'text-rose-400' },
                { label: 'PAID BILLS', val: metrics.paidCount, cls: 'text-emerald-400' },
                { label: 'PENDING BILLS', val: metrics.pendingCount, cls: 'text-amber-300' },
                { label: 'RETURN BILLS', val: metrics.returnCount, cls: 'text-stone-300' },
                { label: 'RETURN AMT', val: `₹${metrics.returnAmt.toLocaleString('en-IN')}`, cls: 'text-rose-300' },
              ].map((card) => (
                <div
                  key={card.label}
                  className="rounded-xl border border-emerald-900/50 bg-[#0d1e14] p-3.5"
                >
                  <p className="text-[10px] font-bold tracking-wider text-stone-400">
                    {card.label}
                  </p>
                  <p className={`mt-1 text-lg font-extrabold ${card.cls}`}>{card.val}</p>
                </div>
              ))}
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Search by customer or invoice ID..."
                className="w-full rounded-xl border border-emerald-900/60 bg-[#0d1e14] py-2.5 pr-4 pl-10 text-xs text-white placeholder-stone-500 outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {(['All', 'Paid', 'Partial', 'Credit', 'Returned'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setHistoryFilter(f)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    historyFilter === f
                      ? 'bg-emerald-600 text-white'
                      : 'border border-emerald-900/50 bg-[#0d1e14] text-stone-400 hover:text-white'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              {filteredHistory.map((b) => (
                <button
                  key={b.id}
                  onClick={() => setSelectedBill(b)}
                  className="flex w-full items-center justify-between rounded-xl border border-emerald-900/50 bg-[#0d1e14] p-4 text-left transition hover:border-emerald-600/60"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-white">
                        {b.customerName}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          b.paymentStatus === 'Paid'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : b.paymentStatus === 'Partial'
                              ? 'bg-amber-500/20 text-amber-300'
                              : b.paymentStatus === 'Returned'
                                ? 'bg-stone-700 text-stone-300'
                                : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        {b.paymentStatus}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-stone-400">
                      {b.invoiceNo} • {new Date(b.createdAt).toLocaleDateString('en-IN')} •{' '}
                      {b.paymentMode}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-extrabold text-white">
                      ₹{b.total.toLocaleString('en-IN')}
                    </p>
                    {b.dueAmount > 0 && (
                      <p className="text-[11px] font-bold text-rose-400">
                        Due ₹{b.dueAmount.toLocaleString('en-IN')}
                      </p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ==================== 4. ANALYTICS PAGE ==================== */}
        {tab === 'analytics' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-white">Analytics</h2>
                <p className="text-xs text-stone-400">Revenue &amp; selling insights</p>
              </div>
              <select
                value={fyFilter}
                onChange={(e) => setFyFilter(e.target.value)}
                className="rounded-lg border border-emerald-900/60 bg-[#0d1e14] px-3 py-1.5 text-xs font-bold text-emerald-300 outline-none"
              >
                <option value="FY 2026-27">FY 2026-27</option>
                <option value="FY 2025-26">FY 2025-26</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'TOTAL REVENUE', val: `₹${metrics.totalRevenue.toLocaleString('en-IN')}`, cls: 'text-white' },
                { label: 'COLLECTED', val: `₹${metrics.collected.toLocaleString('en-IN')}`, cls: 'text-emerald-400' },
                { label: 'PENDING', val: `₹${metrics.pending.toLocaleString('en-IN')}`, cls: 'text-rose-400' },
                { label: 'PROFIT (EST.)', val: `₹${metrics.profit.toLocaleString('en-IN')}`, cls: 'text-emerald-300' },
                { label: 'TOTAL BILLS', val: metrics.totalBills, cls: 'text-white' },
                { label: 'PAID BILLS', val: metrics.paidCount, cls: 'text-emerald-400' },
                { label: 'PENDING BILLS', val: metrics.pendingCount, cls: 'text-amber-300' },
                { label: 'RETURN AMT', val: `₹${metrics.returnAmt.toLocaleString('en-IN')}`, cls: 'text-rose-300' },
              ].map((k) => (
                <div
                  key={k.label}
                  className="rounded-xl border border-emerald-900/50 bg-[#0d1e14] p-3.5"
                >
                  <p className="text-[10px] font-bold tracking-wider text-stone-400">{k.label}</p>
                  <p className={`mt-1 text-lg font-extrabold ${k.cls}`}>{k.val}</p>
                </div>
              ))}
            </div>

            {/* Revenue Trend SVG */}
            <div className="rounded-xl border border-emerald-900/50 bg-[#0d1e14] p-4">
              <h3 className="text-xs font-bold text-stone-200">Revenue Trend</h3>
              <svg viewBox="0 0 400 90" className="mt-3 h-24 w-full">
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22c55e" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M 10 80 L 140 55 L 270 35 L 390 12 L 390 85 L 10 85 Z"
                  fill="url(#revGrad)"
                />
                <path
                  d="M 10 80 L 140 55 L 270 35 L 390 12"
                  fill="none"
                  stroke="#22c55e"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            {/* Breakdown Cards */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-emerald-900/50 bg-[#0d1e14] p-4">
                <h3 className="text-xs font-bold text-stone-200">Top Products by Revenue</h3>
                <div className="mt-3 space-y-2.5">
                  {metrics.topProducts.map(([name, val]) => (
                    <div key={name}>
                      <div className="flex justify-between text-xs">
                        <span className="text-stone-200">{name}</span>
                        <span className="font-bold text-emerald-400">
                          ₹{val.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 w-full rounded-full bg-emerald-950">
                        <div
                          className="h-1.5 rounded-full bg-emerald-500"
                          style={{
                            width: `${Math.min(100, (val / (metrics.totalRevenue || 1)) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-emerald-900/50 bg-[#0d1e14] p-4">
                <h3 className="text-xs font-bold text-stone-200">Top Crops (Customers)</h3>
                <div className="mt-3 space-y-2.5">
                  {metrics.byCrop.map(([cropName, count]) => (
                    <div key={cropName} className="flex items-center justify-between text-xs">
                      <span className="text-stone-200">{cropName}</span>
                      <span className="rounded-full bg-emerald-900/70 px-2.5 py-0.5 font-bold text-emerald-300">
                        {count} {count === 1 ? 'farmer' : 'farmers'}
                      </span>
                    </div>
                  ))}
                </div>

                <h3 className="mt-5 text-xs font-bold text-stone-200">
                  Customer Land Size Distribution
                </h3>
                <div className="mt-2 space-y-1.5">
                  {Object.entries(metrics.landBuckets).map(([bucket, count]) => (
                    <div key={bucket} className="flex justify-between text-xs text-stone-300">
                      <span>{bucket}</span>
                      <span className="font-bold text-white">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Period Summary */}
            <div className="rounded-xl border border-emerald-900/50 bg-[#0d1e14] p-4">
              <h3 className="text-xs font-bold text-stone-200">Period Summary ({fyFilter})</h3>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
                <div className="flex justify-between rounded-lg bg-[#07120c] p-2.5">
                  <span className="text-stone-400">Bills</span>
                  <span className="font-bold">{metrics.totalBills}</span>
                </div>
                <div className="flex justify-between rounded-lg bg-[#07120c] p-2.5">
                  <span className="text-stone-400">Avg Bill</span>
                  <span className="font-bold">₹{metrics.avgBill.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between rounded-lg bg-[#07120c] p-2.5">
                  <span className="text-stone-400">Unique Farmers</span>
                  <span className="font-bold">{metrics.uniqueCustomers}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 5. PROFILE PAGE ==================== */}
        {tab === 'profile' && (
          <div className="space-y-5">
            <div className="flex flex-col items-center rounded-2xl border border-emerald-900/50 bg-[#0d1e14] p-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-2xl font-extrabold text-white">
                {activeDistributor.shopName.charAt(0)}
              </div>
              <h2 className="mt-3 text-lg font-extrabold text-white">
                {activeDistributor.shopName}
              </h2>
              <p className="text-xs text-stone-400">
                {activeDistributor.ownerName} • {activeDistributor.district}, {activeDistributor.state}
              </p>

              {/* Switch Distributor Account (for testing multi-distributor flow) */}
              <div className="mt-4 w-full max-w-xs">
                <label className="block text-[10px] font-bold tracking-wider text-emerald-400 uppercase">
                  Active Distributor Account
                </label>
                <select
                  value={activeDistributor.id}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setActiveDistributorId(nextId);
                    const found = distributors.find((d) => d.id === nextId);
                    if (found) {
                      setProfileDraft({
                        shopName: found.shopName,
                        ownerName: found.ownerName,
                        mobile: found.mobile,
                        gstNo: found.gstNo,
                        licenseNo: found.licenseNo,
                        address: found.address,
                        state: found.state,
                        district: found.district,
                        taluka: found.taluka,
                        village: found.village,
                        lowStockThreshold: found.lowStockThreshold,
                      });
                    }
                  }}
                  className="mt-1.5 w-full rounded-lg border border-emerald-800 bg-[#07120c] px-3 py-2 text-xs font-bold text-white outline-none"
                >
                  {distributors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.shopName} ({d.district})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Business Details Form */}
            <div className="rounded-2xl border border-emerald-900/50 bg-[#0d1e14] p-5">
              <h3 className="text-xs font-bold tracking-wider text-emerald-400 uppercase">
                Business Details
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {[
                  { key: 'shopName', label: 'Business / Shop Name' },
                  { key: 'ownerName', label: 'Owner Name' },
                  { key: 'mobile', label: 'Mobile' },
                  { key: 'gstNo', label: 'GST No.' },
                  { key: 'licenseNo', label: 'License No.' },
                  { key: 'address', label: 'Shop Address' },
                  { key: 'state', label: 'State' },
                  { key: 'district', label: 'District' },
                  { key: 'taluka', label: 'Taluka' },
                  { key: 'village', label: 'Village' },
                ].map((f) => (
                  <div key={f.key}>
                    <label className="block text-[11px] text-stone-400">{f.label}</label>
                    <input
                      type="text"
                      value={String(profileDraft[f.key as keyof typeof profileDraft])}
                      onChange={(e) =>
                        setProfileDraft((prev) => ({ ...prev, [f.key]: e.target.value }))
                      }
                      className="mt-1 w-full rounded-lg border border-emerald-900/60 bg-[#07120c] px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"
                    />
                  </div>
                ))}
                <div>
                  <label className="block text-[11px] text-stone-400">
                    Low Stock Alert Threshold
                  </label>
                  <input
                    type="number"
                    value={profileDraft.lowStockThreshold}
                    onChange={(e) =>
                      setProfileDraft((prev) => ({
                        ...prev,
                        lowStockThreshold: Number(e.target.value) || 5,
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-emerald-900/60 bg-[#07120c] px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
              </div>

              <button
                onClick={() => {
                  updateDistributor(activeDistributor.id, profileDraft);
                  showToast('Distributor profile saved!');
                }}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-500"
              >
                <Save className="h-4 w-4" />
                Save Profile
              </button>
            </div>

            {/* Business Summary */}
            <div className="rounded-2xl border border-emerald-900/50 bg-[#0d1e14] p-5">
              <h3 className="text-xs font-bold tracking-wider text-stone-400 uppercase">
                Business Summary
              </h3>
              <div className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-stone-400">Products</span>
                  <span className="font-bold text-white">{activeProducts.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-400">Total Bills</span>
                  <span className="font-bold text-white">{metrics.totalBills}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-400">Total Revenue</span>
                  <span className="font-bold text-emerald-400">
                    ₹{metrics.totalRevenue.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-400">Total Due</span>
                  <span className="font-bold text-rose-400">
                    ₹{metrics.pending.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-400">Customers Onboarded</span>
                  <span className="font-bold text-white">{metrics.uniqueCustomers}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom POS Navigation (5 Tabs matching the reference app) */}
      <nav className="fixed right-0 bottom-0 left-0 z-40 border-t border-emerald-900/60 bg-[#0a1810]/95 backdrop-blur-md">
        <div className="mx-auto grid max-w-5xl grid-cols-5">
          {[
            { id: 'home', label: 'Products', icon: Home },
            { id: 'billing', label: 'Billing', icon: Receipt },
            { id: 'history', label: 'History', icon: History },
            { id: 'analytics', label: 'Analytics', icon: BarChart3 },
            { id: 'profile', label: 'Profile', icon: User },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id as PosTab)}
                className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-bold transition ${
                  active ? 'text-emerald-400' : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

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
