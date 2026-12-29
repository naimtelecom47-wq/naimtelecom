export type PaymentMethod = 'cod' | 'bkash' | 'nagad' | 'rocket' | 'online';
export type PaymentStatus = 'Pending' | 'Paid' | 'Failed';
export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  iconKey: string;
  imageUrl?: string;
  sortOrder: number;
  featured: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  categorySlug: string;
  shortDescription: string;
  description?: string;
  regularPrice: number;
  discountPrice?: number | null;
  stock: number;
  isPlaceholderPrice?: boolean;
  featured: boolean;
  bestSeller?: boolean;
  specialDeal?: boolean;
  imageUrl?: string;
  illustrationKey?: string;
  colors?: string;
  models?: string;
  specs?: ProductSpec[];
  updatedAt?: unknown;
}

export interface Banner {
  id: string;
  placement: 'hero' | 'promo_primary' | 'promo_combo';
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaLink: string;
  active: boolean;
}

export interface StoreSettings {
  id: string;
  insideDhakaCharge: number;
  outsideDhakaCharge: number;
  freeDeliveryThreshold: number;
  supportPhone: string;
  whatsappNumber: string;
  supportEmail: string;
  facebookUrl?: string;
  storeAddress?: string;
  onlinePaymentsEnabled?: boolean;
  bkashEnabled?: boolean;
  nagadEnabled?: boolean;
  rocketEnabled?: boolean;
  bkashNumber?: string;
  nagadNumber?: string;
  rocketNumber?: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  brand: string;
  price: number;
  regularPrice: number;
  quantity: number;
  color?: string;
  model?: string;
  imageUrl?: string;
  illustrationKey?: string;
  stock: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  color?: string;
  model?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerUid?: string | null;
  customerName: string;
  phone: string;
  division: string;
  district: string;
  upazila: string;
  fullAddress: string;
  notes?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentSenderPhone?: string;
  paymentTrxId?: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
  createdAtLabel?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderTrackingRecord {
  orderNumber: string;
  division: string;
  district: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  itemCount: number;
  subtotal: number;
  deliveryCharge: number;
  total: number;
  createdAtLabel?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  division?: string;
  district?: string;
  upazila?: string;
  address?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  email?: string;
  subject: string;
  message: string;
  status: 'New' | 'Resolved';
  createdAtLabel?: string;
  createdAt?: unknown;
}

export interface ServiceInquiry {
  id: string;
  name: string;
  phone: string;
  deviceModel: string;
  serviceType: string;
  issueDetails: string;
  status: 'New' | 'Reviewed' | 'Completed';
  createdAtLabel?: string;
  createdAt?: unknown;
}
