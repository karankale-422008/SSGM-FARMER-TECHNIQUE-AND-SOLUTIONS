import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { PRODUCTS } from '../data/products';
import type { Bill, CatalogProduct, Distributor, MessageCampaign } from '../types/pos';

const STORAGE_KEY = 'ssgm_platform_state_v1';

const DEFAULT_PRICING: Record<string, { unit: string; mrp: number; price: number; costPrice: number; stock: number }> = {
  'grow-xcel-df': { unit: '5 L', mrp: 2200, price: 1850, costPrice: 1200, stock: 65 },
  'geo-magic': { unit: '5 L', mrp: 2100, price: 1750, costPrice: 1120, stock: 54 },
  rebirth: { unit: '5 L', mrp: 2400, price: 1950, costPrice: 1250, stock: 80 },
  'sparkle-gold': { unit: '5 L', mrp: 2450, price: 2000, costPrice: 1200, stock: 99 },
  relax: { unit: '1 L', mrp: 1450, price: 1250, costPrice: 800, stock: 42 },
  'answer-plus': { unit: '1 L', mrp: 1150, price: 980, costPrice: 620, stock: 75 },
  'berry-expert': { unit: '1 L', mrp: 1800, price: 1550, costPrice: 980, stock: 38 },
  'anti-virus': { unit: '1 L', mrp: 1300, price: 1100, costPrice: 700, stock: 50 },
  bhumilabh: { unit: '5 L', mrp: 1950, price: 1650, costPrice: 1050, stock: 60 },
  'anta-df': { unit: '1 L', mrp: 1400, price: 1180, costPrice: 740, stock: 46 },
  divider: { unit: '1 L', mrp: 1650, price: 1420, costPrice: 900, stock: 33 },
};

const INITIAL_PRODUCTS: CatalogProduct[] = PRODUCTS.map((p) => {
  const pricing = DEFAULT_PRICING[p.id] ?? {
    unit: '1 L',
    mrp: 1500,
    price: 1200,
    costPrice: 750,
    stock: 50,
  };
  return {
    id: p.id,
    name: p.name.en,
    nameMr: p.name.mr,
    subtitle: p.subtitle.en,
    subtitleMr: p.subtitle.mr,
    category: p.category === 'kit' ? 'growth' : p.category,
    inFourInOneKit: p.inFourInOneKit,
    isResidueFree: p.isResidueFree,
    image: p.image,
    unit: pricing.unit,
    mrp: pricing.mrp,
    price: pricing.price,
    costPrice: pricing.costPrice,
    stock: pricing.stock,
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
    joinedAt: '2026-10-12T09:30:00.000Z',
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
    joinedAt: '2026-11-03T11:00:00.000Z',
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
        unit: '5 L',
        qty: 1,
        price: 2000,
        costPrice: 1200,
        total: 2000,
      },
    ],
    subtotal: 2000,
    discount: 0,
    total: 2000,
    paidAmount: 100,
    dueAmount: 1900,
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
        unit: '1 L',
        qty: 2,
        price: 1550,
        costPrice: 980,
        total: 3100,
      },
      {
        productId: 'relax',
        productName: 'Relax (Extra Shine)',
        unit: '1 L',
        qty: 1,
        price: 1250,
        costPrice: 800,
        total: 1250,
      },
    ],
    subtotal: 4350,
    discount: 150,
    total: 4200,
    paidAmount: 4200,
    dueAmount: 0,
    paymentMode: 'UPI',
    paymentStatus: 'Paid',
  },
  {
    id: 'bill-3',
    invoiceNo: 'INV-SSGM-209',
    distributorId: 'dist-2',
    distributorName: 'Sahyadri Agro Solutions',
    createdAt: '2026-12-23T16:20:00.000Z',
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
        unit: '5 L',
        qty: 2,
        price: 1950,
        costPrice: 1250,
        total: 3900,
      },
    ],
    subtotal: 3900,
    discount: 0,
    total: 3900,
    paidAmount: 0,
    dueAmount: 3900,
    paymentMode: 'Cash',
    paymentStatus: 'Credit',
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
  // Company Admin Product Actions
  addProduct: (product: Omit<CatalogProduct, 'id'>) => void;
  updateProduct: (id: string, patch: Partial<CatalogProduct>) => void;
  deleteProduct: (id: string) => void;
  // Company Admin Distributor Actions
  addDistributor: (dist: Omit<Distributor, 'id' | 'joinedAt'>) => void;
  updateDistributor: (id: string, patch: Partial<Distributor>) => void;
  // Billing Actions
  createBill: (bill: Omit<Bill, 'id' | 'invoiceNo' | 'createdAt'>) => Bill;
  updateBillStatus: (billId: string, status: Bill['paymentStatus'], paidAmount?: number) => void;
  deleteBill: (billId: string) => void;
  // Bulk Message Actions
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
      // Deduct stock for billed items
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
