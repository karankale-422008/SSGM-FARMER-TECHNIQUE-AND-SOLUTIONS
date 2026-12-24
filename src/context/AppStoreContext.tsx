import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { PRODUCTS } from '../data/products';
import type { Bill, CatalogProduct, Distributor, MessageCampaign } from '../types/pos';

const STORAGE_KEY = 'ssgm_platform_state_v2';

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

const INITIAL_PRODUCTS: CatalogProduct[] = PRODUCTS.map((p) => {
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

const INITIAL_DISTRIBUTORS: Distributor[] = [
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

const INITIAL_BILLS: Bill[] = [
  {
    id: 'bill-1',
    invoiceNo: 'INV-SSGM-207',
    distributorId: 'dist-1',
    distributorName: 'SSGM Krushi Kendra',
    createdAt: '2026-12-24T10:15:00.000Z',
    customerName: 'Karan',
    customerMobile: '8459877060',
    landAcres: 6,
    crop: 'Onion',
    district: 'Nashik',
    taluka: 'Niphad',
    village: 'Pimpalgaon',
    items: [
      {
        productId: 'sparkle-gold',
        productName: 'Sparkle Gold',
        unit: '5 Ltr',
        qty: 1,
        mrp: 2885,
        netRate: 1885,
        total: 2885,
      },
    ],
    subtotal: 2885,
    discount: 0,
    total: 2885,
    paidAmount: 1000,
    dueAmount: 1885,
    paymentMode: 'Cash',
    paymentStatus: 'Partial',
  },
  {
    id: 'bill-2',
    invoiceNo: 'INV-SSGM-208',
    distributorId: 'dist-1',
    distributorName: 'SSGM Krushi Kendra',
    createdAt: '2026-12-24T13:42:00.000Z',
    customerName: 'Ramesh Jadhav',
    customerMobile: '9876543210',
    landAcres: 4.5,
    crop: 'Grapes',
    district: 'Nashik',
    taluka: 'Dindori',
    village: 'Vani',
    items: [
      {
        productId: 'berry-expert',
        productName: 'Berry Expert',
        unit: '1 Ltr',
        qty: 2,
        mrp: 3595,
        netRate: 2262,
        total: 7190,
      },
      {
        productId: 'relax',
        productName: 'Relax (Extra Shine)',
        unit: '1 Ltr',
        qty: 1,
        mrp: 2265,
        netRate: 1290,
        total: 2265,
      },
    ],
    subtotal: 9455,
    discount: 0,
    total: 9455,
    paidAmount: 9455,
    dueAmount: 0,
    paymentMode: 'UPI',
    paymentStatus: 'Paid',
  },
  {
    id: 'bill-3',
    invoiceNo: 'INV-SSGM-209',
    distributorId: 'dist-2',
    distributorName: 'Sahyadri Agro Solutions',
    createdAt: '2026-12-10T16:20:00.000Z',
    customerName: 'Vitthal Pawar',
    customerMobile: '9765432109',
    landAcres: 8,
    crop: 'Sugarcane',
    district: 'Pune',
    taluka: 'Baramati',
    village: 'Malegaon',
    items: [
      {
        productId: 'rebirth',
        productName: 'Rebirth',
        unit: '5 Ltr',
        qty: 2,
        mrp: 2485,
        netRate: 1585,
        total: 4970,
      },
    ],
    subtotal: 4970,
    discount: 0,
    total: 4970,
    paidAmount: 0,
    dueAmount: 4970,
    paymentMode: 'Cash',
    paymentStatus: 'Credit',
  },
  {
    id: 'bill-4',
    invoiceNo: 'INV-SSGM-142',
    distributorId: 'dist-1',
    distributorName: 'SSGM Krushi Kendra',
    createdAt: '2025-11-18T11:30:00.000Z',
    customerName: 'Sanjay Shinde',
    customerMobile: '9823001122',
    landAcres: 5,
    crop: 'Onion',
    district: 'Nashik',
    taluka: 'Niphad',
    village: 'Lasalgaon',
    items: [
      {
        productId: 'power-crop',
        productName: 'Power Crop',
        unit: '250 ml',
        qty: 3,
        mrp: 650,
        netRate: 320,
        total: 1950,
      },
      {
        productId: 'root-more',
        productName: 'Root More (Humic Acid)',
        unit: '500 gm (Pouch)',
        qty: 2,
        mrp: 575,
        netRate: 245,
        total: 1150,
      },
    ],
    subtotal: 3100,
    discount: 0,
    total: 3100,
    paidAmount: 3100,
    dueAmount: 0,
    paymentMode: 'Cash',
    paymentStatus: 'Paid',
  },
];

interface PersistedState {
  products: CatalogProduct[];
  distributors: Distributor[];
  activeDistributorId: string;
  bills: Bill[];
  campaigns: MessageCampaign[];
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        products: parsed.products?.length ? parsed.products : INITIAL_PRODUCTS,
        distributors: parsed.distributors?.length ? parsed.distributors : INITIAL_DISTRIBUTORS,
        activeDistributorId: parsed.activeDistributorId || INITIAL_DISTRIBUTORS[0].id,
        bills: parsed.bills ?? INITIAL_BILLS,
        campaigns: parsed.campaigns ?? [],
      };
    }
  } catch {
    // fallback to defaults
  }
  return {
    products: INITIAL_PRODUCTS,
    distributors: INITIAL_DISTRIBUTORS,
    activeDistributorId: INITIAL_DISTRIBUTORS[0].id,
    bills: INITIAL_BILLS,
    campaigns: [],
  };
}

interface AppStoreContextValue {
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
  createBill: (bill: Omit<Bill, 'id' | 'invoiceNo' | 'createdAt'>) => Bill;
  updateBillStatus: (billId: string, status: Bill['paymentStatus'], paidAmount?: number) => void;
  deleteBill: (billId: string) => void;
  logCampaign: (campaign: Omit<MessageCampaign, 'id' | 'sentAt'>) => void;
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const activeDistributor =
    state.distributors.find((d) => d.id === state.activeDistributorId) ??
    state.distributors[0];

  const setActiveDistributorId = (id: string) => {
    setState((prev) => ({ ...prev, activeDistributorId: id }));
  };

  const addProduct = (product: Omit<CatalogProduct, 'id'>) => {
    const id = `prod-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      products: [{ ...product, id }, ...prev.products],
    }));
  };

  const updateProduct = (id: string, patch: Partial<CatalogProduct>) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const deleteProduct = (id: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
    }));
  };

  const addDistributor = (dist: Omit<Distributor, 'id' | 'joinedAt'>) => {
    const newDist: Distributor = {
      ...dist,
      id: `dist-${Date.now()}`,
      joinedAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      distributors: [...prev.distributors, newDist],
    }));
  };

  const updateDistributor = (id: string, patch: Partial<Distributor>) => {
    setState((prev) => ({
      ...prev,
      distributors: prev.distributors.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }));
  };

  const createBill = (billInput: Omit<Bill, 'id' | 'invoiceNo' | 'createdAt'>): Bill => {
    const code = Math.random().toString(36).substring(2, 6).toUpperCase();
    const num = Math.floor(100 + Math.random() * 899);
    const newBill: Bill = {
      ...billInput,
      id: `bill-${Date.now()}`,
      invoiceNo: `INV-${code}-${num}`,
      createdAt: new Date().toISOString(),
    };

    setState((prev) => {
      const updatedProducts = prev.products.map((prod) => {
        const billed = billInput.items.find((i) => i.productId === prod.id);
        if (!billed) return prod;
        return { ...prod, stock: Math.max(0, prod.stock - billed.qty) };
      });
      return {
        ...prev,
        products: updatedProducts,
        bills: [newBill, ...prev.bills],
      };
    });

    return newBill;
  };

  const updateBillStatus = (
    billId: string,
    status: Bill['paymentStatus'],
    paidAmount?: number
  ) => {
    setState((prev) => ({
      ...prev,
      bills: prev.bills.map((b) => {
        if (b.id !== billId) return b;
        if (status === 'Paid') {
          return { ...b, paymentStatus: 'Paid', paidAmount: b.total, dueAmount: 0 };
        }
        if (status === 'Returned') {
          return { ...b, paymentStatus: 'Returned', paidAmount: 0, dueAmount: 0 };
        }
        const paid = paidAmount ?? b.paidAmount;
        return {
          ...b,
          paymentStatus: status,
          paidAmount: paid,
          dueAmount: Math.max(0, b.total - paid),
        };
      }),
    }));
  };

  const deleteBill = (billId: string) => {
    setState((prev) => ({
      ...prev,
      bills: prev.bills.filter((b) => b.id !== billId),
    }));
  };

  const logCampaign = (campaign: Omit<MessageCampaign, 'id' | 'sentAt'>) => {
    setState((prev) => ({
      ...prev,
      campaigns: [
        { ...campaign, id: `camp-${Date.now()}`, sentAt: new Date().toISOString() },
        ...prev.campaigns,
      ],
    }));
  };

  return (
    <AppStoreContext.Provider
      value={{
        products: state.products,
        distributors: state.distributors,
        activeDistributor,
        setActiveDistributorId,
        bills: state.bills,
        campaigns: state.campaigns,
        addProduct,
        updateProduct,
        deleteProduct,
        addDistributor,
        updateDistributor,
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
