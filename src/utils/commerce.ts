import type { CartItem, Product, StoreSettings } from '../types';

export function formatBDT(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `৳${safe.toLocaleString('en-US')}`;
}

export function getEffectivePrice(product: Pick<Product, 'regularPrice' | 'discountPrice'>): number {
  if (
    typeof product.discountPrice === 'number' &&
    product.discountPrice > 0 &&
    product.discountPrice < product.regularPrice
  ) {
    return product.discountPrice;
  }
  return product.regularPrice;
}

export function getDiscountPercent(regularPrice: number, discountPrice?: number | null): number {
  if (
    typeof discountPrice !== 'number' ||
    discountPrice <= 0 ||
    regularPrice <= 0 ||
    discountPrice >= regularPrice
  ) {
    return 0;
  }
  return Math.round(((regularPrice - discountPrice) / regularPrice) * 100);
}

export function normalizeBdPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('8801') && digits.length === 13) {
    return digits.slice(2);
  }
  return digits;
}

export function isValidBdPhone(raw: string): boolean {
  const normalized = normalizeBdPhone(raw);
  return /^01[3-9]\d{8}$/.test(normalized);
}

export function isInsideDhakaDelivery(division: string, district: string): boolean {
  return (
    division.trim().toLowerCase() === 'dhaka' &&
    district.trim().toLowerCase() === 'dhaka'
  );
}

export function calculateDeliveryCharge(
  subtotal: number,
  division: string,
  district: string,
  settings: Pick<StoreSettings, 'insideDhakaCharge' | 'outsideDhakaCharge' | 'freeDeliveryThreshold'>
): number {
  if (subtotal <= 0) return 0;
  if (settings.freeDeliveryThreshold > 0 && subtotal >= settings.freeDeliveryThreshold) {
    return 0;
  }
  if (!division || !district) {
    return settings.insideDhakaCharge;
  }
  return isInsideDhakaDelivery(division, district)
    ? settings.insideDhakaCharge
    : settings.outsideDhakaCharge;
}

export function calculateCartSummary(
  items: CartItem[],
  division: string,
  district: string,
  settings: Pick<StoreSettings, 'insideDhakaCharge' | 'outsideDhakaCharge' | 'freeDeliveryThreshold'>
): {
  itemCount: number;
  subtotal: number;
  deliveryCharge: number;
  total: number;
  amountToFreeDelivery: number;
} {
  const itemCount = items.reduce((sum, item) => sum + Math.max(0, item.quantity), 0);
  const subtotal = items.reduce(
    (sum, item) => sum + Math.max(0, item.price) * Math.max(0, item.quantity),
    0
  );
  const deliveryCharge = calculateDeliveryCharge(subtotal, division, district, settings);
  const amountToFreeDelivery =
    settings.freeDeliveryThreshold > 0 && subtotal > 0 && subtotal < settings.freeDeliveryThreshold
      ? settings.freeDeliveryThreshold - subtotal
      : 0;

  return {
    itemCount,
    subtotal,
    deliveryCharge,
    total: subtotal + deliveryCharge,
    amountToFreeDelivery,
  };
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function parseCsvOptions(raw?: string): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
}

export function generateOrderNumber(now: Date = new Date()): string {
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `NT-${yy}${mm}${dd}-${suffix}`;
}

export function normalizeOrderNumber(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '');
}

export function buildOrderTrackingKey(orderNumber: string, phone: string): string {
  const cleanOrder = normalizeOrderNumber(orderNumber);
  const cleanPhone = normalizeBdPhone(phone);
  return `${cleanOrder}_${cleanPhone}`.slice(0, 128);
}

export function buildWhatsappUrl(rawNumber: string, message: string): string {
  const digits = rawNumber.replace(/\D/g, '');
  const formatted = digits.startsWith('01') ? `88${digits}` : digits;
  return `https://wa.me/${formatted}?text=${encodeURIComponent(message)}`;
}

export function isValidProductSearchMatch(product: Product, query: string): boolean {
  const term = query.trim().toLowerCase();
  if (!term) return true;
  return (
    product.name.toLowerCase().includes(term) ||
    product.brand.toLowerCase().includes(term) ||
    product.categorySlug.toLowerCase().includes(term) ||
    product.shortDescription.toLowerCase().includes(term)
  );
}
