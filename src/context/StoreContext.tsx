import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_STORE_SETTINGS,
  SEED_BANNERS,
  SEED_CATEGORIES,
  SEED_PRODUCTS,
} from '../data/seedCatalog';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  PRIMARY_ADMIN_EMAIL,
} from '../firebase';
import {
  TRANSLATIONS,
  type Language,
  type Translations,
} from '../i18n/translations';
import type {
  Banner,
  CartItem,
  Category,
  ContactMessage,
  Order,
  OrderStatus,
  OrderTrackingRecord,
  PaymentMethod,
  PaymentStatus,
  Product,
  ServiceInquiry,
  StoreSettings,
  UserProfile,
} from '../types';
import {
  buildOrderTrackingKey,
  calculateCartSummary,
  generateOrderNumber,
  getEffectivePrice,
  normalizeBdPhone,
  normalizeOrderNumber,
} from '../utils/commerce';

const CART_STORAGE_KEY = 'naim_telecom_cart_v1';
const WISHLIST_STORAGE_KEY = 'naim_telecom_wishlist_v1';
const LAST_ORDER_STORAGE_KEY = 'naim_telecom_last_order_v1';
const LANGUAGE_STORAGE_KEY = 'naim_telecom_lang_v1';

interface PlaceOrderInput {
  customerName: string;
  phone: string;
  division: string;
  district: string;
  upazila: string;
  fullAddress: string;
  notes?: string;
  paymentMethod: PaymentMethod;
  paymentSenderPhone?: string;
  paymentTrxId?: string;
}

interface StoreContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  userProfile: UserProfile | null;
  catalogSource: 'seed' | 'cloud';
  loadingCatalog: boolean;
  categories: Category[];
  products: Product[];
  banners: Banner[];
  settings: StoreSettings;
  cart: CartItem[];
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  wishlistIds: string[];
  myOrders: Order[];
  lastOrder: Order | null;
  adminOrders: Order[];
  adminCustomers: UserProfile[];
  adminMessages: ContactMessage[];
  adminInquiries: ServiceInquiry[];
  toastMessage: string | null;
  showToast: (msg: string) => void;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  saveUserProfile: (patch: Partial<UserProfile>) => Promise<void>;
  addToCart: (
    product: Product,
    quantity?: number,
    options?: { color?: string; model?: string; openDrawer?: boolean }
  ) => void;
  updateCartQuantity: (productId: string, color: string | undefined, model: string | undefined, delta: number) => void;
  removeFromCart: (productId: string, color?: string, model?: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => Promise<void>;
  isWishlisted: (productId: string) => boolean;
  placeOrder: (input: PlaceOrderInput) => Promise<Order>;
  trackOrder: (orderNumber: string, phone: string) => Promise<OrderTrackingRecord | null>;
  submitContactMessage: (input: Omit<ContactMessage, 'id' | 'status' | 'createdAt' | 'createdAtLabel'>) => Promise<void>;
  submitServiceInquiry: (input: Omit<ServiceInquiry, 'id' | 'status' | 'createdAt' | 'createdAtLabel'>) => Promise<void>;
  refreshCatalog: () => Promise<void>;
  loadAdminData: () => Promise<void>;
  publishSeedCatalogToCloud: () => Promise<void>;
  saveProduct: (product: Product) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  saveCategory: (category: Category) => Promise<void>;
  deleteCategory: (categoryId: string) => Promise<void>;
  saveBanner: (banner: Banner) => Promise<void>;
  saveSettings: (nextSettings: StoreSettings) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus, paymentStatus: PaymentStatus, notes?: string) => Promise<void>;
  updateMessageStatus: (messageId: string, status: 'New' | 'Resolved') => Promise<void>;
  updateInquiryStatus: (inquiryId: string, status: 'New' | 'Reviewed' | 'Completed') => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonStorage(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function cleanTimestampLabel(val: unknown): string {
  if (!val) return 'Just now';
  if (typeof val === 'string') {
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? val : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  if (typeof val === 'object' && val !== null && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  return 'Recent';
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
      return saved === 'bn' ? 'bn' : 'en';
    } catch {
      return 'en';
    }
  });
  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, []);
  const t = useMemo<Translations>(() => TRANSLATIONS[language], [language]);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  const [catalogSource, setCatalogSource] = useState<'seed' | 'cloud'>('seed');
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [categories, setCategories] = useState<Category[]>(SEED_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [banners, setBanners] = useState<Banner[]>(SEED_BANNERS);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);

  const [cart, setCart] = useState<CartItem[]>(() => readJsonStorage<CartItem[]>(CART_STORAGE_KEY, []));
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readJsonStorage<string[]>(WISHLIST_STORAGE_KEY, [])
  );
  const [lastOrder, setLastOrder] = useState<Order | null>(() =>
    readJsonStorage<Order | null>(LAST_ORDER_STORAGE_KEY, null)
  );
  const [myOrders, setMyOrders] = useState<Order[]>([]);

  const [adminOrders, setAdminOrders] = useState<Order[]>([]);
  const [adminCustomers, setAdminCustomers] = useState<UserProfile[]>([]);
  const [adminMessages, setAdminMessages] = useState<ContactMessage[]>([]);
  const [adminInquiries, setAdminInquiries] = useState<ServiceInquiry[]>([]);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    writeJsonStorage(CART_STORAGE_KEY, cart);
  }, [cart]);

  useEffect(() => {
    writeJsonStorage(WISHLIST_STORAGE_KEY, wishlistIds);
  }, [wishlistIds]);

  const refreshCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    try {
      const [catSnap, prodSnap, bannerSnap, settingsSnap] = await Promise.all([
        getDocs(query(collection(db, 'categories'), orderBy('sortOrder', 'asc'), limit(50))),
        getDocs(query(collection(db, 'products'), limit(100))),
        getDocs(query(collection(db, 'banners'), limit(10))),
        getDoc(doc(db, 'settings', 'store')),
      ]);

      const hasCloudCatalog = !catSnap.empty || !prodSnap.empty;
      if (!catSnap.empty) {
        setCategories(catSnap.docs.map((d) => d.data() as Category));
      } else {
        setCategories(SEED_CATEGORIES);
      }
      if (!prodSnap.empty) {
        setProducts(prodSnap.docs.map((d) => d.data() as Product));
      } else {
        setProducts(SEED_PRODUCTS);
      }
      if (!bannerSnap.empty) {
        setBanners(bannerSnap.docs.map((d) => d.data() as Banner));
      } else {
        setBanners(SEED_BANNERS);
      }
      if (settingsSnap.exists()) {
        setSettings({ ...DEFAULT_STORE_SETTINGS, ...(settingsSnap.data() as StoreSettings) });
      } else {
        setSettings(DEFAULT_STORE_SETTINGS);
      }
      setCatalogSource(hasCloudCatalog ? 'cloud' : 'seed');
    } catch {
      // Fall back gracefully to seed catalog if network/rules are unavailable
      setCatalogSource('seed');
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setUserProfile(null);
        setMyOrders([]);
        setAdminOrders([]);
        setAdminCustomers([]);
        setAdminMessages([]);
        setAdminInquiries([]);
        setAuthReady(true);
        return;
      }

      const verifiedEmail = nextUser.emailVerified && nextUser.email === PRIMARY_ADMIN_EMAIL;
      let adminFlag = Boolean(verifiedEmail);
      if (!adminFlag) {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', nextUser.uid));
          adminFlag = adminDoc.exists();
        } catch {
          adminFlag = false;
        }
      }
      setIsAdmin(adminFlag);

      try {
        const userDocRef = doc(db, 'users', nextUser.uid);
        const snap = await getDoc(userDocRef);
        if (snap.exists()) {
          setUserProfile(snap.data() as UserProfile);
        } else {
          const freshProfile: UserProfile = {
            uid: nextUser.uid,
            displayName: (nextUser.displayName || 'Customer').slice(0, 100),
            email: (nextUser.email || '').slice(0, 120),
          };
          await setDoc(userDocRef, {
            ...freshProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setUserProfile(freshProfile);
        }
      } catch {
        // Non-fatal profile sync error
      }

      try {
        const wSnap = await getDocs(query(collection(db, 'users', nextUser.uid, 'wishlist'), limit(100)));
        if (!wSnap.empty) {
          const cloudIds = wSnap.docs.map((d) => d.id);
          setWishlistIds((prev) => Array.from(new Set([...prev, ...cloudIds])));
        }
      } catch {
        // Keep local wishlist
      }

      try {
        const oSnap = await getDocs(
          query(collection(db, 'orders'), where('customerUid', '==', nextUser.uid), limit(50))
        );
        const list = oSnap.docs.map((d) => {
          const data = d.data() as Omit<Order, 'id'>;
          return {
            id: d.id,
            ...data,
            createdAtLabel: cleanTimestampLabel(data.createdAt),
          };
        });
        setMyOrders(list.reverse());
      } catch {
        setMyOrders([]);
      }

      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in successfully.');
    } catch {
      showToast('Sign-in was cancelled or failed. Please try again.');
    }
  }, [showToast]);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    showToast('Signed out.');
  }, [showToast]);

  const saveUserProfile = useCallback(
    async (patch: Partial<UserProfile>) => {
      if (!user) return;
      const path = `users/${user.uid}`;
      try {
        const payload = {
          uid: user.uid,
          displayName: (patch.displayName ?? userProfile?.displayName ?? user.displayName ?? 'Customer').slice(0, 100),
          email: (user.email ?? userProfile?.email ?? '').slice(0, 120),
          phone: (patch.phone ?? userProfile?.phone ?? '').slice(0, 20),
          division: (patch.division ?? userProfile?.division ?? '').slice(0, 60),
          district: (patch.district ?? userProfile?.district ?? '').slice(0, 60),
          upazila: (patch.upazila ?? userProfile?.upazila ?? '').slice(0, 60),
          address: (patch.address ?? userProfile?.address ?? '').slice(0, 300),
          updatedAt: serverTimestamp(),
        };
        await updateDoc(doc(db, 'users', user.uid), payload);
        setUserProfile((prev) => ({
          ...(prev ?? { uid: user.uid, displayName: payload.displayName, email: payload.email }),
          ...payload,
        }));
        showToast('Profile saved.');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user, userProfile, showToast]
  );

  const addToCart = useCallback(
    (
      product: Product,
      quantity = 1,
      options?: { color?: string; model?: string; openDrawer?: boolean }
    ) => {
      if (product.stock <= 0) {
        showToast('This item is currently out of stock.');
        return;
      }
      const price = getEffectivePrice(product);
      const safeQty = Math.max(1, Math.min(product.stock, quantity));
      const color = options?.color;
      const model = options?.model;

      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === product.id && i.color === color && i.model === model
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = {
            ...next[idx],
            quantity: Math.min(product.stock, next[idx].quantity + safeQty),
          };
          return next;
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            brand: product.brand,
            price,
            regularPrice: product.regularPrice,
            quantity: safeQty,
            color,
            model,
            imageUrl: product.imageUrl,
            illustrationKey: product.illustrationKey,
            stock: product.stock,
          },
        ];
      });
      showToast(`Added "${product.name}" to cart.`);
      if (options?.openDrawer !== false) {
        setCartDrawerOpen(true);
      }
    },
    [showToast]
  );

  const updateCartQuantity = useCallback(
    (productId: string, color: string | undefined, model: string | undefined, delta: number) => {
      setCart((prev) =>
        prev
          .map((item) => {
            if (item.productId === productId && item.color === color && item.model === model) {
              const nextQty = item.quantity + delta;
              if (nextQty <= 0) return null;
              return { ...item, quantity: Math.min(item.stock, nextQty) };
            }
            return item;
          })
          .filter((item): item is CartItem => item !== null)
      );
    },
    []
  );

  const removeFromCart = useCallback((productId: string, color?: string, model?: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.color === color && item.model === model))
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const exists = wishlistIds.includes(productId);
      setWishlistIds((prev) =>
        exists ? prev.filter((id) => id !== productId) : [...prev, productId]
      );
      showToast(exists ? 'Removed from wishlist.' : 'Saved to wishlist.');

      if (user) {
        const path = `users/${user.uid}/wishlist/${productId}`;
        try {
          if (exists) {
            await deleteDoc(doc(db, 'users', user.uid, 'wishlist', productId));
          } else {
            await setDoc(doc(db, 'users', user.uid, 'wishlist', productId), {
              productId,
              addedAt: serverTimestamp(),
            });
          }
        } catch {
          // Non-fatal: keep local state responsive
        }
      }
    },
    [wishlistIds, user, showToast]
  );

  const placeOrder = useCallback(
    async (input: PlaceOrderInput): Promise<Order> => {
      const normalizedPhone = normalizeBdPhone(input.phone);
      const summary = calculateCartSummary(cart, input.division, input.district, settings);
      const orderId = `ord-${Date.now()}-${Math.floor(100 + Math.random() * 899)}`;
      const orderNumber = generateOrderNumber();
      const items = cart.slice(0, 25).map((item) => ({
        productId: item.productId,
        name: item.name,
        unitPrice: item.price,
        quantity: item.quantity,
        lineTotal: item.price * item.quantity,
        ...(item.color ? { color: item.color } : {}),
        ...(item.model ? { model: item.model } : {}),
      }));

      const cleanSenderPhone = input.paymentSenderPhone
        ? normalizeBdPhone(input.paymentSenderPhone).slice(0, 20)
        : '';
      const cleanTrxId = input.paymentTrxId
        ? input.paymentTrxId.trim().slice(0, 60)
        : '';

      const firestorePayload = {
        orderNumber,
        customerUid: user?.uid ?? null,
        customerName: input.customerName.trim().slice(0, 100),
        phone: normalizedPhone,
        division: input.division.trim().slice(0, 60),
        district: input.district.trim().slice(0, 60),
        upazila: input.upazila.trim().slice(0, 60),
        fullAddress: input.fullAddress.trim().slice(0, 350),
        notes: (input.notes ?? '').trim().slice(0, 400),
        paymentMethod: input.paymentMethod,
        paymentStatus: 'Pending' as PaymentStatus,
        ...(cleanSenderPhone ? { paymentSenderPhone: cleanSenderPhone } : {}),
        ...(cleanTrxId ? { paymentTrxId: cleanTrxId } : {}),
        status: 'Pending' as OrderStatus,
        items,
        subtotal: summary.subtotal,
        deliveryCharge: summary.deliveryCharge,
        total: summary.total,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const trackingKey = buildOrderTrackingKey(orderNumber, normalizedPhone);
      const trackingPayload = {
        orderNumber,
        division: firestorePayload.division,
        district: firestorePayload.district,
        paymentMethod: firestorePayload.paymentMethod,
        paymentStatus: 'Pending' as PaymentStatus,
        status: 'Pending' as OrderStatus,
        itemCount: summary.itemCount,
        subtotal: summary.subtotal,
        deliveryCharge: summary.deliveryCharge,
        total: summary.total,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const orderRecord: Order = {
        id: orderId,
        ...firestorePayload,
        createdAtLabel: new Date().toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
      };

      const path = `orders/${orderId}`;
      try {
        const batch = writeBatch(db);
        batch.set(doc(db, 'orders', orderId), firestorePayload);
        batch.set(doc(db, 'orderTracking', trackingKey), trackingPayload);
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }

      setLastOrder(orderRecord);
      writeJsonStorage(LAST_ORDER_STORAGE_KEY, orderRecord);
      if (user) {
        setMyOrders((prev) => [orderRecord, ...prev]);
      }
      setCart([]);
      setCartDrawerOpen(false);
      showToast(`Order ${orderNumber} placed!`);
      return orderRecord;
    },
    [cart, settings, user, showToast]
  );

  const trackOrder = useCallback(
    async (orderNumber: string, phone: string): Promise<OrderTrackingRecord | null> => {
      const cleanOrder = normalizeOrderNumber(orderNumber);
      const cleanPhone = normalizeBdPhone(phone);
      const trackingKey = buildOrderTrackingKey(cleanOrder, cleanPhone);
      if (!cleanOrder || !cleanPhone || !trackingKey) {
        return null;
      }
      try {
        const snap = await getDoc(doc(db, 'orderTracking', trackingKey));
        if (!snap.exists()) return null;
        const data = snap.data() as OrderTrackingRecord;
        return {
          ...data,
          createdAtLabel: cleanTimestampLabel(data.createdAt),
        };
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `orderTracking/${trackingKey}`);
      }
    },
    []
  );

  const submitContactMessage = useCallback(
    async (input: Omit<ContactMessage, 'id' | 'status' | 'createdAt' | 'createdAtLabel'>) => {
      const id = `msg-${Date.now()}-${Math.floor(100 + Math.random() * 899)}`;
      try {
        await setDoc(doc(db, 'contactMessages', id), {
          name: input.name.trim().slice(0, 100),
          phone: input.phone.trim().slice(0, 20),
          email: (input.email ?? '').trim().slice(0, 120),
          subject: input.subject.trim().slice(0, 140),
          message: input.message.trim().slice(0, 1200),
          status: 'New',
          createdAt: serverTimestamp(),
        });
        showToast('Message sent. Our team will contact you shortly.');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `contactMessages/${id}`);
      }
    },
    [showToast]
  );

  const submitServiceInquiry = useCallback(
    async (input: Omit<ServiceInquiry, 'id' | 'status' | 'createdAt' | 'createdAtLabel'>) => {
      const id = `srv-${Date.now()}-${Math.floor(100 + Math.random() * 899)}`;
      try {
        await setDoc(doc(db, 'serviceInquiries', id), {
          name: input.name.trim().slice(0, 100),
          phone: input.phone.trim().slice(0, 20),
          deviceModel: input.deviceModel.trim().slice(0, 120),
          serviceType: input.serviceType.trim().slice(0, 100),
          issueDetails: input.issueDetails.trim().slice(0, 1000),
          status: 'New',
          createdAt: serverTimestamp(),
        });
        showToast('Service request submitted. We will reach out soon.');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `serviceInquiries/${id}`);
      }
    },
    [showToast]
  );

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const [ordSnap, custSnap, msgSnap, srvSnap] = await Promise.all([
        getDocs(query(collection(db, 'orders'), limit(100))),
        getDocs(query(collection(db, 'users'), limit(100))),
        getDocs(query(collection(db, 'contactMessages'), limit(100))),
        getDocs(query(collection(db, 'serviceInquiries'), limit(100))),
      ]);

      setAdminOrders(
        ordSnap.docs
          .map((d) => {
            const data = d.data() as Omit<Order, 'id'>;
            return { id: d.id, ...data, createdAtLabel: cleanTimestampLabel(data.createdAt) };
          })
          .sort((a, b) => b.id.localeCompare(a.id))
      );
      setAdminCustomers(custSnap.docs.map((d) => d.data() as UserProfile));
      setAdminMessages(
        msgSnap.docs
          .map((d) => {
            const data = d.data() as Omit<ContactMessage, 'id'>;
            return { id: d.id, ...data, createdAtLabel: cleanTimestampLabel(data.createdAt) };
          })
          .sort((a, b) => b.id.localeCompare(a.id))
      );
      setAdminInquiries(
        srvSnap.docs
          .map((d) => {
            const data = d.data() as Omit<ServiceInquiry, 'id'>;
            return { id: d.id, ...data, createdAtLabel: cleanTimestampLabel(data.createdAt) };
          })
          .sort((a, b) => b.id.localeCompare(a.id))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'admin_dashboard');
    }
  }, [isAdmin]);

  const publishSeedCatalogToCloud = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const batch = writeBatch(db);
      for (const cat of SEED_CATEGORIES) {
        const cleanCat = {
          id: cat.id,
          slug: cat.slug,
          name: cat.name,
          description: cat.description,
          iconKey: cat.iconKey,
          ...(cat.imageUrl ? { imageUrl: cat.imageUrl } : {}),
          sortOrder: cat.sortOrder,
          featured: cat.featured,
        };
        batch.set(doc(db, 'categories', cat.id), cleanCat);
      }
      for (const p of SEED_PRODUCTS) {
        batch.set(doc(db, 'products', p.id), {
          id: p.id,
          slug: p.slug,
          name: p.name,
          brand: p.brand,
          categorySlug: p.categorySlug,
          shortDescription: p.shortDescription,
          description: p.description ?? '',
          regularPrice: p.regularPrice,
          discountPrice: p.discountPrice ?? null,
          stock: p.stock,
          isPlaceholderPrice: Boolean(p.isPlaceholderPrice),
          featured: p.featured,
          bestSeller: Boolean(p.bestSeller),
          specialDeal: Boolean(p.specialDeal),
          ...(p.imageUrl ? { imageUrl: p.imageUrl } : {}),
          ...(p.illustrationKey ? { illustrationKey: p.illustrationKey } : {}),
          ...(p.colors ? { colors: p.colors } : {}),
          ...(p.models ? { models: p.models } : {}),
          ...(p.specs ? { specs: p.specs } : {}),
          updatedAt: serverTimestamp(),
        });
      }
      for (const b of SEED_BANNERS) {
        batch.set(doc(db, 'banners', b.id), b);
      }
      batch.set(doc(db, 'settings', 'store'), DEFAULT_STORE_SETTINGS);
      await batch.commit();
      await refreshCatalog();
      showToast('Default catalog published to your database.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'seed_catalog');
    }
  }, [isAdmin, refreshCatalog, showToast]);

  const saveProduct = useCallback(
    async (product: Product) => {
      if (!isAdmin) return;
      const payload = {
        id: product.id,
        slug: product.slug,
        name: product.name.trim().slice(0, 120),
        brand: product.brand.trim().slice(0, 60),
        categorySlug: product.categorySlug,
        shortDescription: product.shortDescription.trim().slice(0, 240),
        description: (product.description ?? '').trim().slice(0, 2000),
        regularPrice: Math.max(0, Number(product.regularPrice)),
        discountPrice:
          product.discountPrice && product.discountPrice > 0
            ? Number(product.discountPrice)
            : null,
        stock: Math.max(0, Math.round(Number(product.stock))),
        isPlaceholderPrice: Boolean(product.isPlaceholderPrice),
        featured: Boolean(product.featured),
        bestSeller: Boolean(product.bestSeller),
        specialDeal: Boolean(product.specialDeal),
        ...(product.imageUrl ? { imageUrl: product.imageUrl.slice(0, 150000) } : {}),
        ...(product.illustrationKey ? { illustrationKey: product.illustrationKey } : {}),
        ...(product.colors ? { colors: product.colors.slice(0, 300) } : {}),
        ...(product.models ? { models: product.models.slice(0, 300) } : {}),
        ...(product.specs ? { specs: product.specs.slice(0, 20) } : {}),
        updatedAt: serverTimestamp(),
      };
      try {
        await setDoc(doc(db, 'products', product.id), payload);
        setProducts((prev) => {
          const exists = prev.some((p) => p.id === product.id);
          if (exists) return prev.map((p) => (p.id === product.id ? { ...product } : p));
          return [{ ...product }, ...prev];
        });
        setCatalogSource('cloud');
        showToast('Product saved.');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `products/${product.id}`);
      }
    },
    [isAdmin, showToast]
  );

  const deleteProduct = useCallback(
    async (productId: string) => {
      if (!isAdmin) return;
      try {
        await deleteDoc(doc(db, 'products', productId));
        setProducts((prev) => prev.filter((p) => p.id !== productId));
        showToast('Product removed.');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `products/${productId}`);
      }
    },
    [isAdmin, showToast]
  );

  const saveCategory = useCallback(
    async (category: Category) => {
      if (!isAdmin) return;
      const payload = {
        id: category.id,
        slug: category.slug,
        name: category.name.trim().slice(0, 80),
        description: category.description.trim().slice(0, 300),
        iconKey: category.iconKey || 'smartphone',
        ...(category.imageUrl ? { imageUrl: category.imageUrl.slice(0, 150000) } : {}),
        sortOrder: Math.max(0, Math.round(Number(category.sortOrder))),
        featured: Boolean(category.featured),
      };
      try {
        await setDoc(doc(db, 'categories', category.id), payload);
        setCategories((prev) => {
          const exists = prev.some((c) => c.id === category.id);
          const next = exists
            ? prev.map((c) => (c.id === category.id ? { ...category } : c))
            : [...prev, { ...category }];
          return next.sort((a, b) => a.sortOrder - b.sortOrder);
        });
        setCatalogSource('cloud');
        showToast('Category saved.');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `categories/${category.id}`);
      }
    },
    [isAdmin, showToast]
  );

  const deleteCategory = useCallback(
    async (categoryId: string) => {
      if (!isAdmin) return;
      try {
        await deleteDoc(doc(db, 'categories', categoryId));
        setCategories((prev) => prev.filter((c) => c.id !== categoryId));
        showToast('Category removed.');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `categories/${categoryId}`);
      }
    },
    [isAdmin, showToast]
  );

  const saveBanner = useCallback(
    async (banner: Banner) => {
      if (!isAdmin) return;
      try {
        await setDoc(doc(db, 'banners', banner.id), banner);
        setBanners((prev) => {
          const exists = prev.some((b) => b.id === banner.id);
          return exists ? prev.map((b) => (b.id === banner.id ? banner : b)) : [...prev, banner];
        });
        showToast('Banner updated.');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `banners/${banner.id}`);
      }
    },
    [isAdmin, showToast]
  );

  const saveSettings = useCallback(
    async (nextSettings: StoreSettings) => {
      if (!isAdmin) return;
      try {
        await setDoc(doc(db, 'settings', 'store'), { ...nextSettings, id: 'store' });
        setSettings({ ...nextSettings, id: 'store' });
        showToast('Store settings saved.');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'settings/store');
      }
    },
    [isAdmin, showToast]
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus, paymentStatus: PaymentStatus, notes?: string) => {
      if (!isAdmin) return;
      try {
        const patch: Record<string, unknown> = {
          status,
          paymentStatus,
          updatedAt: serverTimestamp(),
        };
        if (notes !== undefined) {
          patch.notes = notes.slice(0, 400);
        }
        await updateDoc(doc(db, 'orders', orderId), patch);
        const targetOrder = adminOrders.find((o) => o.id === orderId);
        if (targetOrder) {
          const trackingKey = buildOrderTrackingKey(targetOrder.orderNumber, targetOrder.phone);
          try {
            await updateDoc(doc(db, 'orderTracking', trackingKey), {
              status,
              paymentStatus,
              updatedAt: serverTimestamp(),
            });
          } catch {
            // Non-fatal: legacy orders may not have a corresponding orderTracking document
          }
        }
        setAdminOrders((prev) =>
          prev.map((o) =>
            o.id === orderId ? { ...o, status, paymentStatus, notes: notes ?? o.notes } : o
          )
        );
        showToast('Order updated.');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
      }
    },
    [isAdmin, adminOrders, showToast]
  );

  const updateMessageStatus = useCallback(
    async (messageId: string, status: 'New' | 'Resolved') => {
      if (!isAdmin) return;
      try {
        await updateDoc(doc(db, 'contactMessages', messageId), { status });
        setAdminMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, status } : m)));
        showToast('Message status updated.');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `contactMessages/${messageId}`);
      }
    },
    [isAdmin, showToast]
  );

  const updateInquiryStatus = useCallback(
    async (inquiryId: string, status: 'New' | 'Reviewed' | 'Completed') => {
      if (!isAdmin) return;
      try {
        await updateDoc(doc(db, 'serviceInquiries', inquiryId), { status });
        setAdminInquiries((prev) => prev.map((s) => (s.id === inquiryId ? { ...s, status } : s)));
        showToast('Inquiry status updated.');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `serviceInquiries/${inquiryId}`);
      }
    },
    [isAdmin, showToast]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      language,
      setLanguage,
      t,
      authReady,
      user,
      isAdmin,
      userProfile,
      catalogSource,
      loadingCatalog,
      categories,
      products,
      banners,
      settings,
      cart,
      cartDrawerOpen,
      setCartDrawerOpen,
      wishlistIds,
      myOrders,
      lastOrder,
      adminOrders,
      adminCustomers,
      adminMessages,
      adminInquiries,
      toastMessage,
      showToast,
      signInWithGoogle,
      signOutUser,
      saveUserProfile,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      placeOrder,
      trackOrder,
      submitContactMessage,
      submitServiceInquiry,
      refreshCatalog,
      loadAdminData,
      publishSeedCatalogToCloud,
      saveProduct,
      deleteProduct,
      saveCategory,
      deleteCategory,
      saveBanner,
      saveSettings,
      updateOrderStatus,
      updateMessageStatus,
      updateInquiryStatus,
    }),
    [
      language,
      setLanguage,
      t,
      authReady,
      user,
      isAdmin,
      userProfile,
      catalogSource,
      loadingCatalog,
      categories,
      products,
      banners,
      settings,
      cart,
      cartDrawerOpen,
      wishlistIds,
      myOrders,
      lastOrder,
      adminOrders,
      adminCustomers,
      adminMessages,
      adminInquiries,
      toastMessage,
      showToast,
      signInWithGoogle,
      signOutUser,
      saveUserProfile,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      placeOrder,
      trackOrder,
      submitContactMessage,
      submitServiceInquiry,
      refreshCatalog,
      loadAdminData,
      publishSeedCatalogToCloud,
      saveProduct,
      deleteProduct,
      saveCategory,
      deleteCategory,
      saveBanner,
      saveSettings,
      updateOrderStatus,
      updateMessageStatus,
      updateInquiryStatus,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
