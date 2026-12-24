import type { CategoryId } from '../data/products';

export type AppPortal = 'storefront' | 'pos' | 'admin';

export type PaymentMode = 'Cash' | 'UPI' | 'Card' | 'Bank Transfer';
export type PaymentStatus = 'Paid' | 'Partial' | 'Credit' | 'Returned';

export interface CatalogProduct {
  id: string;
  name: string;
  nameMr: string;
  subtitle: string;
  subtitleMr: string;
  description: string;
  category: Exclude<CategoryId, 'all' | 'kit'>;
  inFourInOneKit?: boolean;
  isResidueFree?: boolean;
  image: string;
  hsnCode: string;
  unit: string;
  mrp: number;
  netRate: number;
  stock: number;
  active: boolean;
  dosage: string;
  dosageMr: string;
}

export interface Distributor {
  id: string;
  authUserId?: string;
  email?: string;
  profileCompleted?: boolean;
  shopName: string;
  ownerName: string;
  mobile: string;
  gstNo: string;
  licenseNo: string;
  address: string;
  country: string;
  state: string;
  district: string;
  taluka: string;
  village: string;
  lowStockThreshold: number;
  active: boolean;
  joinedAt: string;
}

export interface BillItem {
  productId: string;
  productName: string;
  unit: string;
  qty: number;
  mrp: number;
  netRate: number;
  total: number;
}

export interface Bill {
  id: string;
  invoiceNo: string;
  distributorId: string;
  distributorName: string;
  createdAt: string;
  customerName: string;
  customerMobile: string;
  landAcres: number;
  crop: string;
  district: string;
  taluka: string;
  village: string;
  items: BillItem[];
  subtotal: number;
  discount: number;
  total: number;
  paidAmount: number;
  dueAmount: number;
  paymentMode: PaymentMode;
  paymentStatus: PaymentStatus;
}

export interface MessageCampaign {
  id: string;
  sentAt: string;
  templateType: string;
  language: 'English' | 'Marathi' | 'Hinglish';
  message: string;
  recipientCount: number;
  recipientNames: string[];
}
