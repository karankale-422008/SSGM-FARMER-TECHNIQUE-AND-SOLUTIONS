import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { PRODUCTS } from '../data/products';
import { supabase } from '../lib/supabase';
import type { Bill, BillItem, CatalogProduct, Distributor, MessageCampaign, PaymentMode, PaymentStatus } from '../types/pos';

const ACTIVE_DIST_KEY = 'ssgm_active_distributor_id';

const PRICE_LIST_META: Record<
  string,
  { hsnCode: string; unit: string; netRate: number; mrp: number; stock: number }
> = {
  'grow-xcel-df': { hsnCode: '3808', unit: '1 Ltr', netRate: 628, mrp: 1250, stock: 65 },
  'geo-magic': { hsnCode: '3808', unit: '5 Ltr', netRate: 1395, mrp: 2130, stock: 54 },
  rebirth: { hsnCode: '3105', unit: '5 Ltr', netRate: 1585, mrp: 2485, stock: 80 },
  'sparkle-gold': { hsnCode: '3808', unit: '5 Ltr', netRate: 1885, mrp: 2885, stock: 99 },
  relax: { hsnCode: '3808', unit: '1 Ltr', netRate: 1290, mrp: 2265, stock: 42 },
  'answer-plus': { hsnCode: '3808', unit: '1 Ltr', netRate: 812, mrp: 1305, stock: 75 },
  'berry-expert': { hsnCode: '3808', unit: '1 Ltr', netRate: 2262, mrp: 3595, stock: 38 },
  'anti-virus': { hsnCode: '3808', unit: '1 Ltr', netRate: 968, mrp: 2015, stock: 50 },
  bhumilabh: { hsnCode: '3808', unit: '5 Ltr', netRate: 1485, mrp: 2265, stock: 60 },
  'anta-df': { hsnCode: '3808', unit: '1 Ltr', netRate: 1005, mrp: 1535, stock: 46 },
  divider: { hsnCode: '3808', unit: '1 Ltr', netRate: 1095, mrp: 2100, stock: 33 },
  'root-more': { hsnCode: '3808', unit: '500 gm (Pouch)', netRate: 245, mrp: 575, stock: 90 },
  runner: { hsnCode: '3808', unit: '500 gm', netRate: 545, mrp: 1035, stock: 70 },
  'power-crop': { hsnCode: '3808', unit: '250 ml', netRate: 320, mrp: 650, stock: 85 },
  'krushi-kranti': { hsnCode: '3808', unit: '2 Ltr', netRate: 350, mrp: 705, stock: 48 },
};

const SEED_PRODUCTS: CatalogProduct[] = PRODUCTS.map((p) => {
  const meta = PRICE_LIST_META[p.id] ?? {
    hsnCode: '3808',
    unit: p.packing,
    netRate: Math.round(p.mrp * 0.58),
    mrp: p.mrp,
    stock: 50,
  };
  return {
    id: p.id,
    name: p.name.en,
    nameMr: p.name.mr,
    subtitle: p.subtitle.en,
    subtitleMr: p.subtitle.mr,
    description: p.benefits.en.join(' '),
    category: p.category,
    inFourInOneKit: p.inFourInOneKit,
    isResidueFree: p.isResidueFree,
    image: p.image,
    hsnCode: meta.hsnCode,
    unit: meta.unit,
    mrp: meta.mrp,
    netRate: meta.netRate,
    stock: meta.stock,
    active: true,
    dosage: p.dosage.en,
    dosageMr: p.dosage.mr,
  };
});

const SEED_DISTRIBUTORS: Distributor[] = [
  {
    id: 'dist-1',
    shopName: 'SSGM Krushi Kendra',
    ownerName: 'Karan Kale',
    mobile: '9823628088',
    gstNo: '27AABCS1429B1Z5',
    licenseNo: 'MH-NSK-4421',
    address: 'Pimpalgaon Baswant Road, Niphad',
    country: 'India',
    state: 'Maharashtra',
    district: 'Nashik',
    taluka: 'Niphad',
    village: 'Pimpalgaon',
    lowStockThreshold: 10,
    active: true,
    joinedAt: '2025-04-12T09:30:00.000Z',
  },
  {
    id: 'dist-2',
    shopName: 'Sahyadri Agro Solutions',
    ownerName: 'Suresh Patil',
    mobile: '9822808083',
    gstNo: '27AADCS8912K1Z1',
    licenseNo: 'MH-PUN-7812',
    address: 'Market Yard, Baramati',
    country: 'India',
    state: 'Maharashtra',
    district: 'Pune',
    taluka: 'Baramati',
    village: 'Malegaon',
    lowStockThreshold: 15,
    active: true,
    joinedAt: '2025-06-03T11:00:00.000Z',
  },
];

function toDbProduct(p: CatalogProduct) {
  return {
    id: p.id,
    name: p.name,
    name_mr: p.nameMr,
    subtitle: p.subtitle,
    subtitle_mr: p.subtitleMr,
    description: p.description,
    category: p.category,
    in_four_in_one_kit: Boolean(p.inFourInOneKit),
    is_residue_free: Boolean(p.isResidueFree),
    image: p.image,
    hsn_code: p.hsnCode,
    unit: p.unit,
    mrp: p.mrp,
    net_rate: p.netRate,
    stock: p.stock,
    active: p.active,
    dosage: p.dosage,
    dosage_mr: p.dosageMr,
    updated_at: new Date().toISOString(),
  };
}

function fromDbProduct(row: Record<string, unknown>): CatalogProduct {
  return {
    id: String(row.id),
    name: String(row.name ?? ''),
    nameMr: String(row.name_mr ?? ''),
    subtitle: String(row.subtitle ?? ''),
    subtitleMr: String(row.subtitle_mr ?? ''),
    description: String(row.description ?? ''),
    category: (row.category as CatalogProduct['category']) ?? 'growth',
    inFourInOneKit: Boolean(row.in_four_in_one_kit),
    isResidueFree: Boolean(row.is_residue_free),
    image: String(row.image ?? ''),
    hsnCode: String(row.hsn_code ?? '3808'),
    unit: String(row.unit ?? '1 Ltr'),
    mrp: Number(row.mrp ?? 0),
    netRate: Number(row.net_rate ?? 0),
    stock: Number(row.stock ?? 0),
    active: row.active !== false,
    dosage: String(row.dosage ?? ''),
    dosageMr: String(row.dosage_mr ?? ''),
  };
}

function toDbDistributor(d: Distributor) {
  const existing = SEED_DISTRIBUTORS; // keep reference
  void existing;
  return {
    id: d.id,
    auth_user_id: d.authUserId ?? null,
    email: d.email ?? '',
    profile_completed: Boolean(d.profileCompleted),
    shop_name: d.shopName,
    owner_name: d.ownerName,
    mobile: d.mobile,
    gst_no: d.gstNo,
    license_no: d.licenseNo,
    address: d.address,
    country: d.country,
    state: d.state,
    district: d.district,
    taluka: d.taluka,
    village: d.village,
    low_stock_threshold: d.lowStockThreshold,
    active: d.active,
    joined_at: d.joinedAt,
  };
}

function fromDbDistributor(row: Record<string, unknown>): Distributor {
  return {
    id: String(row.id),
    authUserId: row.auth_user_id ? String(row.auth_user_id) : undefined,
    email: row.email ? String(row.email) : '',
    profileCompleted: Boolean(row.profile_completed),
    shopName: String(row.shop_name ?? ''),
    ownerName: String(row.owner_name ?? ''),
    mobile: String(row.mobile ?? ''),
    gstNo: String(row.gst_no ?? ''),
    licenseNo: String(row.license_no ?? ''),
    address: String(row.address ?? ''),
    country: String(row.country ?? 'India'),
    state: String(row.state ?? 'Maharashtra'),
    district: String(row.district ?? ''),
    taluka: String(row.taluka ?? ''),
    village: String(row.village ?? ''),
    lowStockThreshold: Number(row.low_stock_threshold ?? 10),
    active: row.active !== false,
    joinedAt: String(row.joined_at ?? new Date().toISOString()),
  };
}

function toDbBill(b: Bill) {
  return {
    id: b.id,
    invoice_no: b.invoiceNo,
    distributor_id: b.distributorId,
    distributor_name: b.distributorName,
    created_at: b.createdAt,
    customer_name: b.customerName,
    customer_mobile: b.customerMobile,
    land_acres: b.landAcres,
    crop: b.crop,
    district: b.district,
    taluka: b.taluka,
    village: b.village,
    items: b.items,
    subtotal: b.subtotal,
    discount: b.discount,
    total: b.total,
    paid_amount: b.paidAmount,
    due_amount: b.dueAmount,
    payment_mode: b.paymentMode,
    payment_status: b.paymentStatus,
  };
}

function fromDbBill(row: Record<string, unknown>): Bill {
  return {
    id: String(row.id),
    invoiceNo: String(row.invoice_no ?? ''),
    distributorId: String(row.distributor_id ?? ''),
    distributorName: String(row.distributor_name ?? ''),
    createdAt: String(row.created_at ?? new Date().toISOString()),
    customerName: String(row.customer_name ?? ''),
    customerMobile: String(row.customer_mobile ?? ''),
    landAcres: Number(row.land_acres ?? 1),
    crop: String(row.crop ?? 'Onion'),
    district: String(row.district ?? ''),
    taluka: String(row.taluka ?? ''),
    village: String(row.village ?? ''),
    items: (Array.isArray(row.items) ? row.items : []) as BillItem[],
    subtotal: Number(row.subtotal ?? 0),
    discount: Number(row.discount ?? 0),
    total: Number(row.total ?? 0),
    paidAmount: Number(row.paid_amount ?? 0),
    dueAmount: Number(row.due_amount ?? 0),
    paymentMode: (row.payment_mode as PaymentMode) ?? 'Cash',
    paymentStatus: (row.payment_status as PaymentStatus) ?? 'Paid',
  };
}

function fromDbCampaign(row: Record<string, unknown>): MessageCampaign {
  return {
    id: String(row.id),
    sentAt: String(row.sent_at ?? new Date().toISOString()),
    templateType: String(row.template_type ?? 'Marketing'),
    language: (row.language as MessageCampaign['language']) ?? 'Marathi',
    message: String(row.message ?? ''),
    recipientCount: Number(row.recipient_count ?? 0),
    recipientNames: Array.isArray(row.recipient_names) ? (row.recipient_names as string[]) : [],
  };
}

interface AppStoreContextValue {
  loading: boolean;
  products: CatalogProduct[];
  distributors: Distributor[];
  activeDistributor: Distributor;
  setActiveDistributorId: (id: string) => void;
  bills: Bill[];
  campaigns: MessageCampaign[];
  addProduct: (product: Omit<CatalogProduct, 'id'>) => void;
  updateProduct: (id: string, patch: Partial<CatalogProduct>) => void;
  deleteProduct: (id: string) => void;
  addDistributor: (dist: Omit<Distributor, 'id' | 'joinedAt'>) => void;
  updateDistributor: (id: string, patch: Partial<Distributor>) => void;
  upsertDistributorForAuth: (
    authUserId: string,
    email: string,
    data: Omit<Distributor, 'id' | 'joinedAt' | 'authUserId' | 'email'>
  ) => Promise<Distributor>;
  createBill: (bill: Omit<Bill, 'id' | 'invoiceNo' | 'createdAt'>) => Promise<Bill>;
  updateBillStatus: (billId: string, status: Bill['paymentStatus'], paidAmount?: number) => void;
  deleteBill: (billId: string) => void;
  logCampaign: (campaign: Omit<MessageCampaign, 'id' | 'sentAt'>) => void;
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<CatalogProduct[]>(SEED_PRODUCTS);
  const [distributors, setDistributors] = useState<Distributor[]>(SEED_DISTRIBUTORS);
  const [activeDistributorId, setActiveDistIdState] = useState<string>(() => {
    return localStorage.getItem(ACTIVE_DIST_KEY) || SEED_DISTRIBUTORS[0].id;
  });
  const [bills, setBills] = useState<Bill[]>([]);
  const [campaigns, setCampaigns] = useState<MessageCampaign[]>([]);

  const fetchAllFromSupabase = async () => {
    const [prodRes, distRes, billRes, campRes] = await Promise.all([
      supabase.from('ssgm_products').select('*').order('created_at', { ascending: true }),
      supabase.from('ssgm_distributors').select('*').order('joined_at', { ascending: true }),
      supabase.from('ssgm_bills').select('*').order('created_at', { ascending: false }),
      supabase.from('ssgm_campaigns').select('*').order('sent_at', { ascending: false }),
    ]);

    // Seed initial products ONLY if table is completely empty (never overwrite existing data!)
    if (!prodRes.error && prodRes.data) {
      if (prodRes.data.length === 0) {
        await supabase
          .from('ssgm_products')
          .upsert(SEED_PRODUCTS.map(toDbProduct), { onConflict: 'id', ignoreDuplicates: true });
        setProducts(SEED_PRODUCTS);
      } else {
        setProducts(prodRes.data.map(fromDbProduct));
      }
    }

    // Seed initial distributors ONLY if table is completely empty
    if (!distRes.error && distRes.data) {
      if (distRes.data.length === 0) {
        await supabase
          .from('ssgm_distributors')
          .upsert(SEED_DISTRIBUTORS.map(toDbDistributor), { onConflict: 'id', ignoreDuplicates: true });
        setDistributors(SEED_DISTRIBUTORS);
      } else {
        setDistributors(distRes.data.map(fromDbDistributor));
      }
    }

    if (!billRes.error && billRes.data) {
      setBills(billRes.data.map(fromDbBill));
    }

    if (!campRes.error && campRes.data) {
      setCampaigns(campRes.data.map(fromDbCampaign));
    }

    setLoading(false);
  };

  useEffect(() => {
    void fetchAllFromSupabase();

    // Realtime sync across Company Admin & Distributor POS tabs/devices
    const channel = supabase
      .channel('ssgm-realtime-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ssgm_products' }, () => {
        void supabase
          .from('ssgm_products')
          .select('*')
          .order('created_at', { ascending: true })
          .then(({ data }) => {
            if (data) setProducts(data.map(fromDbProduct));
          });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ssgm_distributors' }, () => {
        void supabase
          .from('ssgm_distributors')
          .select('*')
          .order('joined_at', { ascending: true })
          .then(({ data }) => {
            if (data) setDistributors(data.map(fromDbDistributor));
          });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ssgm_bills' }, () => {
        void supabase
          .from('ssgm_bills')
          .select('*')
          .order('created_at', { ascending: false })
          .then(({ data }) => {
            if (data) setBills(data.map(fromDbBill));
          });
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  const activeDistributor =
    distributors.find((d) => d.id === activeDistributorId) ?? distributors[0];

  const setActiveDistributorId = (id: string) => {
    localStorage.setItem(ACTIVE_DIST_KEY, id);
    setActiveDistIdState(id);
  };

  const addProduct = (product: Omit<CatalogProduct, 'id'>) => {
    const newProd: CatalogProduct = { ...product, id: `prod-${Date.now()}` };
    setProducts((prev) => [newProd, ...prev]);
    void supabase.from('ssgm_products').insert(toDbProduct(newProd));
  };

  const updateProduct = (id: string, patch: Partial<CatalogProduct>) => {
    let updated: CatalogProduct | undefined;
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        updated = { ...p, ...patch };
        return updated;
      })
    );
    if (updated) {
      void supabase.from('ssgm_products').update(toDbProduct(updated)).eq('id', id);
    } else {
      const existing = products.find((p) => p.id === id);
      if (existing) {
        void supabase
          .from('ssgm_products')
          .update(toDbProduct({ ...existing, ...patch }))
          .eq('id', id);
      }
    }
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    void supabase.from('ssgm_products').delete().eq('id', id);
  };

  const addDistributor = (dist: Omit<Distributor, 'id' | 'joinedAt'>) => {
    const newDist: Distributor = {
      ...dist,
      id: `dist-${Date.now()}`,
      joinedAt: new Date().toISOString(),
    };
    setDistributors((prev) => [...prev, newDist]);
    void supabase.from('ssgm_distributors').insert(toDbDistributor(newDist));
  };

  const updateDistributor = (id: string, patch: Partial<Distributor>) => {
    const existing = distributors.find((d) => d.id === id);
    if (!existing) return;
    const updated = { ...existing, ...patch };
    setDistributors((prev) => prev.map((d) => (d.id === id ? updated : d)));
    void supabase.from('ssgm_distributors').update(toDbDistributor(updated)).eq('id', id);
  };

  const upsertDistributorForAuth = async (
    authUserId: string,
    email: string,
    data: Omit<Distributor, 'id' | 'joinedAt' | 'authUserId' | 'email'>
  ): Promise<Distributor> => {
    const existing = distributors.find((d) => d.authUserId === authUserId);
    const record: Distributor = existing
      ? { ...existing, ...data, authUserId, email, profileCompleted: true }
      : {
          ...data,
          id: `dist-${Date.now()}`,
          authUserId,
          email,
          profileCompleted: true,
          joinedAt: new Date().toISOString(),
        };

    setDistributors((prev) =>
      existing ? prev.map((d) => (d.id === existing.id ? record : d)) : [...prev, record]
    );
    setActiveDistributorId(record.id);

    await supabase
      .from('ssgm_distributors')
      .upsert(toDbDistributor(record), { onConflict: 'id' });

    return record;
  };

  const createBill = async (billInput: Omit<Bill, 'id' | 'invoiceNo' | 'createdAt'>): Promise<Bill> => {
    const code = Math.random().toString(36).substring(2, 6).toUpperCase();
    const num = Math.floor(100 + Math.random() * 899);
    const newBill: Bill = {
      ...billInput,
      id: `bill-${Date.now()}`,
      invoiceNo: `INV-${code}-${num}`,
      createdAt: new Date().toISOString(),
    };

    const { error } = await supabase.from('ssgm_bills').insert(toDbBill(newBill));
    if (error) {
      throw new Error(error.message);
    }

    setBills((prev) => [newBill, ...prev]);

    // Deduct stock in state & Supabase
    setProducts((prev) =>
      prev.map((prod) => {
        const billed = billInput.items.find((i) => i.productId === prod.id);
        if (!billed) return prod;
        const nextStock = Math.max(0, prod.stock - billed.qty);
        void supabase
          .from('ssgm_products')
          .update({ stock: nextStock, updated_at: new Date().toISOString() })
          .eq('id', prod.id);
        return { ...prod, stock: nextStock };
      })
    );

    return newBill;
  };

  const updateBillStatus = (
    billId: string,
    status: Bill['paymentStatus'],
    paidAmount?: number
  ) => {
    const existing = bills.find((b) => b.id === billId);
    if (!existing) return;
    let updated: Bill;
    if (status === 'Paid') {
      updated = { ...existing, paymentStatus: 'Paid', paidAmount: existing.total, dueAmount: 0 };
    } else if (status === 'Returned') {
      updated = { ...existing, paymentStatus: 'Returned', paidAmount: 0, dueAmount: 0 };
    } else {
      const paid = paidAmount ?? existing.paidAmount;
      updated = {
        ...existing,
        paymentStatus: status,
        paidAmount: paid,
        dueAmount: Math.max(0, existing.total - paid),
      };
    }

    setBills((prev) => prev.map((b) => (b.id === billId ? updated : b)));
    void supabase
      .from('ssgm_bills')
      .update({
        payment_status: updated.paymentStatus,
        paid_amount: updated.paidAmount,
        due_amount: updated.dueAmount,
      })
      .eq('id', billId);
  };

  const deleteBill = (billId: string) => {
    setBills((prev) => prev.filter((b) => b.id !== billId));
    void supabase.from('ssgm_bills').delete().eq('id', billId);
  };

  const logCampaign = (campaign: Omit<MessageCampaign, 'id' | 'sentAt'>) => {
    const newCamp: MessageCampaign = {
      ...campaign,
      id: `camp-${Date.now()}`,
      sentAt: new Date().toISOString(),
    };
    setCampaigns((prev) => [newCamp, ...prev]);
    void supabase.from('ssgm_campaigns').insert({
      id: newCamp.id,
      sent_at: newCamp.sentAt,
      template_type: newCamp.templateType,
      language: newCamp.language,
      message: newCamp.message,
      recipient_count: newCamp.recipientCount,
      recipient_names: newCamp.recipientNames,
    });
  };

  return (
    <AppStoreContext.Provider
      value={{
        loading,
        products,
        distributors,
        activeDistributor,
        setActiveDistributorId,
        bills,
        campaigns,
        addProduct,
        updateProduct,
        deleteProduct,
        addDistributor,
        updateDistributor,
        upsertDistributorForAuth,
        createBill,
        updateBillStatus,
        deleteBill,
        logCampaign,
      }}
    >
      {children}
    </AppStoreContext.Provider>
  );
}

export function useAppStore() {
  const ctx = useContext(AppStoreContext);
  if (!ctx) throw new Error('useAppStore must be used inside AppStoreProvider');
  return ctx;
}
