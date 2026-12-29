import React, { useEffect, useState } from 'react';
import {
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  MessageSquare,
  Package,
  Plus,
  RefreshCw,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Upload,
  Users,
  Wrench,
} from 'lucide-react';
import { ProductVisual } from '../components/ProductVisual';
import { useStore } from '../context/StoreContext';
import { STUDIO_IMAGE_PRESETS } from '../data/seedCatalog';
import type {
  Banner,
  Category,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductSpec,
  StoreSettings,
} from '../types';
import { formatBDT, getEffectivePrice, slugify } from '../utils/commerce';

type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'orders'
  | 'customers'
  | 'banners'
  | 'settings';

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const PAYMENT_STATUSES: PaymentStatus[] = ['Pending', 'Paid', 'Failed'];

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const maxWidth = 640;
        const scale = Math.min(1, maxWidth / img.width);
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        ctx.fillStyle = '#F3F7FC';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function AdminPage() {
  const {
    authReady,
    user,
    isAdmin,
    catalogSource,
    categories,
    products,
    banners,
    settings,
    adminOrders,
    adminCustomers,
    adminMessages,
    adminInquiries,
    signInWithGoogle,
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
    showToast,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [loadingAdmin, setLoadingAdmin] = useState(false);

  // Product editor state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [specRows, setSpecRows] = useState<ProductSpec[]>([]);
  const [uploadingImg, setUploadingImg] = useState(false);

  // Category editor state
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // Settings form state
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(settings);

  // Banner draft map
  const [bannerDrafts, setBannerDrafts] = useState<Banner[]>(banners);

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  useEffect(() => {
    setBannerDrafts(banners);
  }, [banners]);

  useEffect(() => {
    if (isAdmin) {
      setLoadingAdmin(true);
      void loadAdminData().finally(() => setLoadingAdmin(false));
    }
  }, [isAdmin, loadAdminData]);

  const startNewProduct = () => {
    const id = `prod-${Date.now()}`;
    setEditingProduct({
      id,
      slug: '',
      name: '',
      brand: '',
      categorySlug: categories[0]?.slug ?? 'chargers-cables',
      shortDescription: '',
      description: '',
      regularPrice: 0,
      discountPrice: null,
      stock: 10,
      isPlaceholderPrice: false,
      featured: true,
      bestSeller: false,
      specialDeal: false,
      imageUrl: STUDIO_IMAGE_PRESETS[1].url,
      colors: '',
      models: '',
      specs: [],
    });
    setSpecRows([]);
  };

  const startEditProduct = (p: Product) => {
    setEditingProduct({ ...p });
    setSpecRows(p.specs ? p.specs.map((s) => ({ ...s })) : []);
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProduct) return;
    setUploadingImg(true);
    try {
      const dataUrl = await compressImageFile(file);
      if (dataUrl.length > 145000) {
        showToast('Image is still too large after compression. Choose a smaller photo.');
        return;
      }
      setEditingProduct({ ...editingProduct, imageUrl: dataUrl });
      showToast('Product image ready.');
    } catch {
      showToast('Could not process that image file.');
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    if (!editingProduct.name.trim() || !editingProduct.brand.trim()) {
      showToast('Product name and brand are required.');
      return;
    }
    const cleanSlug = slugify(editingProduct.slug || editingProduct.name) || editingProduct.id;
    const cleanSpecs = specRows.filter((s) => s.label.trim() && s.value.trim());
    await saveProduct({
      ...editingProduct,
      slug: cleanSlug,
      specs: cleanSpecs,
    });
    setEditingProduct(null);
  };

  const startNewCategory = () => {
    setEditingCategory({
      id: `cat-${Date.now()}`,
      slug: '',
      name: '',
      description: '',
      iconKey: 'smartphone',
      sortOrder: categories.length + 1,
      featured: true,
    });
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory || !editingCategory.name.trim()) return;
    const cleanSlug = slugify(editingCategory.slug || editingCategory.name) || editingCategory.id;
    await saveCategory({ ...editingCategory, slug: cleanSlug });
    setEditingCategory(null);
  };

  if (!authReady) {
    return <div className="max-w-xl mx-auto px-4 py-20 text-center text-sm text-slate-500">Checking access...</div>;
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#F3F7FC] flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-7 h-7 text-[#123B75]" />
          </div>
          <h1 className="text-2xl font-bold text-[#123B75]">NAIM TELECOM Admin</h1>
          <p className="mt-2 text-sm text-slate-600">
            Sign in with the authorized store administrator Google account to manage products, categories, prices, stock, orders, banners, and delivery charges.
          </p>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="mt-6 w-full h-12 rounded-lg bg-[#123B75] text-white text-sm font-bold hover:bg-[#0e2e5c] cursor-pointer"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <h1 className="text-xl font-bold text-[#123B75]">Admin Access Required</h1>
          <p className="mt-2 text-sm text-slate-600">
            Signed in as <strong>{user.email}</strong>. This account does not have store admin privileges.
          </p>
        </div>
      </div>
    );
  }

  const totalRevenue = adminOrders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.total, 0);

  const navTabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'products', label: 'Products', icon: <Package className="w-4 h-4" /> },
    { id: 'categories', label: 'Categories', icon: <Layers className="w-4 h-4" /> },
    { id: 'orders', label: 'Orders', icon: <ShoppingBag className="w-4 h-4" /> },
    { id: 'customers', label: 'Customers & Inquiries', icon: <Users className="w-4 h-4" /> },
    { id: 'banners', label: 'Banners', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'settings', label: 'Delivery & Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#123B75]">Store Management</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage NAIM TELECOM catalog, orders, banners, and delivery settings without coding.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {catalogSource === 'seed' && (
            <button
              type="button"
              onClick={() => void publishSeedCatalogToCloud()}
              className="h-10 px-4 rounded-lg bg-[#FF8C32] text-[#0F172A] text-xs font-bold hover:bg-[#ff7d1a] cursor-pointer"
            >
              Publish Default Catalog to Database
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setLoadingAdmin(true);
              void loadAdminData().finally(() => setLoadingAdmin(false));
            }}
            className="h-10 px-3.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#F3F7FC] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingAdmin ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-4 mb-6">
        {navTabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`h-10 px-4 rounded-lg text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              tab === item.id
                ? 'bg-[#123B75] text-white'
                : 'bg-[#F3F7FC] text-slate-700 hover:bg-blue-100'
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#F3F7FC] border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Total Products</p>
              <p className="mt-2 text-2xl font-extrabold text-[#123B75] tabular-nums">{products.length}</p>
            </div>
            <div className="bg-[#F3F7FC] border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Orders Received</p>
              <p className="mt-2 text-2xl font-extrabold text-[#123B75] tabular-nums">{adminOrders.length}</p>
            </div>
            <div className="bg-[#F3F7FC] border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Order Value (Active)</p>
              <p className="mt-2 text-2xl font-extrabold text-[#123B75] tabular-nums">{formatBDT(totalRevenue)}</p>
            </div>
            <div className="bg-[#F3F7FC] border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Open Inquiries</p>
              <p className="mt-2 text-2xl font-extrabold text-[#123B75] tabular-nums">
                {adminMessages.filter((m) => m.status === 'New').length +
                  adminInquiries.filter((i) => i.status === 'New').length}
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-600 space-y-2">
            <h2 className="text-base font-bold text-[#123B75]">Quick Setup Checklist</h2>
            <p>
              • <strong>Catalog Source:</strong>{' '}
              {catalogSource === 'cloud'
                ? 'Synced with your live Firestore database.'
                : 'Showing editable starter catalog — click “Publish Default Catalog to Database” above to save all sample products into Firestore.'}
            </p>
            <p>• <strong>Delivery Charges:</strong> Inside Dhaka {formatBDT(settings.insideDhakaCharge)}, Outside Dhaka {formatBDT(settings.outsideDhakaCharge)}.</p>
            <p>• <strong>Payments:</strong> Cash on Delivery active. Toggle bKash / Nagad / Rocket in Delivery & Settings once merchant API integration is ready.</p>
          </div>
        </div>
      )}

      {/* PRODUCTS */}
      {tab === 'products' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-[#123B75]">Products ({products.length})</h2>
            <button
              type="button"
              onClick={startNewProduct}
              className="h-10 px-4 rounded-lg bg-[#123B75] text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#0e2e5c] cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add New Product
            </button>
          </div>

          {editingProduct && (
            <form
              onSubmit={(e) => void handleSaveProduct(e)}
              className="bg-[#F3F7FC] border border-blue-200 rounded-xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[#123B75]">
                  {products.some((p) => p.id === editingProduct.id) ? 'Edit Product' : 'Add Product'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="text-xs font-semibold text-slate-600 hover:underline cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Product Name *</label>
                  <input
                    required
                    value={editingProduct.name}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Brand *</label>
                  <input
                    required
                    value={editingProduct.brand}
                    onChange={(e) => setEditingProduct({ ...editingProduct, brand: e.target.value })}
                    className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
                  <select
                    value={editingProduct.categorySlug}
                    onChange={(e) => setEditingProduct({ ...editingProduct, categorySlug: e.target.value })}
                    className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
                  >
                    {categories.filter((c) => c.slug !== 'mobile-servicing').map((c) => (
                      <option key={c.id} value={c.slug}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Regular Price (৳ BDT) *</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={editingProduct.regularPrice}
                    onChange={(e) => setEditingProduct({ ...editingProduct, regularPrice: Number(e.target.value) })}
                    className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Discount Price (৳ BDT)</label>
                  <input
                    type="number"
                    min={0}
                    value={editingProduct.discountPrice ?? ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        discountPrice: e.target.value === '' ? null : Number(e.target.value),
                      })
                    }
                    className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Stock Quantity *</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={editingProduct.stock}
                    onChange={(e) => setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })}
                    className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Short Description</label>
                <input
                  value={editingProduct.shortDescription}
                  onChange={(e) => setEditingProduct({ ...editingProduct, shortDescription: e.target.value })}
                  className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Description</label>
                <textarea
                  rows={2}
                  value={editingProduct.description ?? ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  className="w-full p-3 text-sm bg-white border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Color Options (comma separated)</label>
                  <input
                    value={editingProduct.colors ?? ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, colors: e.target.value })}
                    placeholder="Navy Blue, Black, White"
                    className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Model / Size Options (comma separated)</label>
                  <input
                    value={editingProduct.models ?? ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, models: e.target.value })}
                    placeholder="1.5m, EU 2-Pin, 256GB"
                    className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              {/* Image Upload / URL / Studio Picker */}
              <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
                <p className="text-xs font-semibold text-slate-700">Product Image</p>
                <div className="flex flex-wrap items-center gap-4">
                  <ProductVisual
                    imageUrl={editingProduct.imageUrl}
                    illustrationKey={editingProduct.illustrationKey}
                    alt={editingProduct.name || 'Preview'}
                    className="w-24 h-18 rounded-lg border border-slate-200 shrink-0"
                  />
                  <div className="flex-1 min-w-[220px] space-y-2">
                    <div className="flex flex-wrap gap-2">
                      <label className="h-9 px-3 rounded-lg bg-[#123B75] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#0e2e5c]">
                        <Upload className="w-3.5 h-3.5" />
                        {uploadingImg ? 'Compressing...' : 'Upload Photo'}
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) => void handleImageFileChange(e)}
                        />
                      </label>
                      <select
                        aria-label="Pick a studio preset image"
                        value=""
                        onChange={(e) => {
                          if (e.target.value) {
                            setEditingProduct({ ...editingProduct, imageUrl: e.target.value });
                          }
                        }}
                        className="h-9 px-2.5 text-xs bg-[#F3F7FC] border border-slate-300 rounded-lg"
                      >
                        <option value="">Or pick studio photo...</option>
                        {STUDIO_IMAGE_PRESETS.map((preset) => (
                          <option key={preset.label} value={preset.url}>{preset.label}</option>
                        ))}
                      </select>
                    </div>
                    <input
                      type="text"
                      value={editingProduct.imageUrl ?? ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, imageUrl: e.target.value })}
                      placeholder="Paste image URL or upload a photo above"
                      className="w-full h-9 px-3 text-xs border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              {/* Specifications */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">Specifications</span>
                  <button
                    type="button"
                    onClick={() => setSpecRows((prev) => [...prev, { label: '', value: '' }])}
                    className="text-xs font-semibold text-[#2878E5] hover:underline cursor-pointer"
                  >
                    + Add Spec Row
                  </button>
                </div>
                {specRows.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2">
                    <input
                      placeholder="Label (e.g. Output)"
                      value={row.label}
                      onChange={(e) =>
                        setSpecRows((prev) =>
                          prev.map((r, i) => (i === idx ? { ...r, label: e.target.value } : r))
                        )
                      }
                      className="col-span-5 h-9 px-3 text-xs bg-white border border-slate-300 rounded-lg"
                    />
                    <input
                      placeholder="Value (e.g. 65W PD)"
                      value={row.value}
                      onChange={(e) =>
                        setSpecRows((prev) =>
                          prev.map((r, i) => (i === idx ? { ...r, value: e.target.value } : r))
                        )
                      }
                      className="col-span-6 h-9 px-3 text-xs bg-white border border-slate-300 rounded-lg"
                    />
                    <button
                      type="button"
                      aria-label="Remove spec row"
                      onClick={() => setSpecRows((prev) => prev.filter((_, i) => i !== idx))}
                      className="col-span-1 flex items-center justify-center text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-5 text-xs font-medium text-slate-700">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.featured}
                    onChange={(e) => setEditingProduct({ ...editingProduct, featured: e.target.checked })}
                  />
                  Featured on Homepage
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct.bestSeller)}
                    onChange={(e) => setEditingProduct({ ...editingProduct, bestSeller: e.target.checked })}
                  />
                  Best Seller
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct.specialDeal)}
                    onChange={(e) => setEditingProduct({ ...editingProduct, specialDeal: e.target.checked })}
                  />
                  Special Deal
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct.isPlaceholderPrice)}
                    onChange={(e) => setEditingProduct({ ...editingProduct, isPlaceholderPrice: e.target.checked })}
                  />
                  Mark as placeholder price
                </label>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="h-10 px-6 rounded-lg bg-[#123B75] text-white text-sm font-bold hover:bg-[#0e2e5c] cursor-pointer"
                >
                  Save Product
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[680px]">
              <thead className="bg-[#F3F7FC] text-xs font-semibold text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price (BDT)</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <ProductVisual
                          imageUrl={p.imageUrl}
                          illustrationKey={p.illustrationKey}
                          alt={p.name}
                          className="w-12 h-10 rounded border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 line-clamp-1">{p.name}</p>
                          <p className="text-xs text-slate-500">{p.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{p.categorySlug}</td>
                    <td className="px-4 py-3 tabular-nums">
                      <span className="font-bold text-[#123B75]">{formatBDT(getEffectivePrice(p))}</span>
                      {p.discountPrice && p.discountPrice < p.regularPrice && (
                        <span className="ml-1.5 text-xs text-slate-400 line-through">{formatBDT(p.regularPrice)}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-xs font-medium">{p.stock}</td>
                    <td className="px-4 py-3 text-right space-x-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => startEditProduct(p)}
                        className="text-xs font-semibold text-[#2878E5] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteProduct(p.id)}
                        className="text-xs font-semibold text-rose-700 hover:underline cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CATEGORIES */}
      {tab === 'categories' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#123B75]">Categories ({categories.length})</h2>
            <button
              type="button"
              onClick={startNewCategory}
              className="h-10 px-4 rounded-lg bg-[#123B75] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Create Category
            </button>
          </div>

          {editingCategory && (
            <form
              onSubmit={(e) => void handleSaveCategory(e)}
              className="bg-[#F3F7FC] border border-blue-200 rounded-xl p-5 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category Name *</label>
                  <input
                    required
                    value={editingCategory.name}
                    onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                    className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Sort Order</label>
                  <input
                    type="number"
                    min={1}
                    value={editingCategory.sortOrder}
                    onChange={(e) => setEditingCategory({ ...editingCategory, sortOrder: Number(e.target.value) })}
                    className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Icon Style</label>
                  <select
                    value={editingCategory.iconKey}
                    onChange={(e) => setEditingCategory({ ...editingCategory, iconKey: e.target.value })}
                    className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
                  >
                    <option value="smartphone">Smartphone</option>
                    <option value="zap">Charger</option>
                    <option value="headphones">Audio</option>
                    <option value="battery-charging">Power Bank</option>
                    <option value="watch">Smart Watch</option>
                    <option value="speaker">Speaker</option>
                    <option value="shield">Case</option>
                    <option value="layers">Glass</option>
                    <option value="monitor">Computer</option>
                    <option value="wrench">Servicing</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <input
                  value={editingCategory.description}
                  onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
                  className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <div className="flex gap-3">
                <button type="submit" className="h-10 px-5 rounded-lg bg-[#123B75] text-white text-sm font-bold cursor-pointer">
                  Save Category
                </button>
                <button type="button" onClick={() => setEditingCategory(null)} className="h-10 px-4 text-sm text-slate-600 cursor-pointer">
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat) => (
              <div key={cat.id} className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-slate-900">{cat.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">/{cat.slug} · Order {cat.sortOrder}</p>
                  <p className="text-xs text-slate-600 mt-2">{cat.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex gap-4 text-xs font-semibold">
                  <button type="button" onClick={() => setEditingCategory({ ...cat })} className="text-[#2878E5] hover:underline cursor-pointer">
                    Edit
                  </button>
                  <button type="button" onClick={() => void deleteCategory(cat.id)} className="text-rose-700 hover:underline cursor-pointer">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ORDERS */}
      {tab === 'orders' && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-[#123B75]">Customer Orders ({adminOrders.length})</h2>
          {adminOrders.length === 0 ? (
            <div className="bg-[#F3F7FC] border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
              No orders have been placed yet.
            </div>
          ) : (
            <div className="space-y-4">
              {adminOrders.map((order) => (
                <div key={order.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="font-mono text-sm font-bold text-[#123B75]">{order.orderNumber}</p>
                      <p className="text-sm font-semibold text-slate-900 mt-0.5">{order.customerName} · <span className="tabular-nums">{order.phone}</span></p>
                      <p className="text-xs text-slate-600">
                        {order.fullAddress}, {order.upazila}, {order.district}, {order.division}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {order.createdAtLabel} · Payment: <span className="uppercase">{order.paymentMethod}</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-extrabold text-[#123B75] tabular-nums">{formatBDT(order.total)}</p>
                      <p className="text-xs text-slate-500 tabular-nums">Delivery: {formatBDT(order.deliveryCharge)}</p>
                    </div>
                  </div>
                  <div className="text-xs text-slate-700 bg-[#F3F7FC] rounded-lg p-3 space-y-1">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span>{item.quantity} × {item.name}{item.color ? ` (${item.color})` : ''}</span>
                        <span className="tabular-nums font-medium">{formatBDT(item.lineTotal)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <select
                      aria-label={`Order status for ${order.orderNumber}`}
                      value={order.status}
                      onChange={(e) =>
                        void updateOrderStatus(order.id, e.target.value as OrderStatus, order.paymentStatus)
                      }
                      className="h-9 px-3 text-xs bg-white border border-slate-300 rounded-lg font-semibold"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <select
                      aria-label={`Payment status for ${order.orderNumber}`}
                      value={order.paymentStatus}
                      onChange={(e) =>
                        void updateOrderStatus(order.id, order.status, e.target.value as PaymentStatus)
                      }
                      className="h-9 px-3 text-xs bg-white border border-slate-300 rounded-lg"
                    >
                      {PAYMENT_STATUSES.map((ps) => (
                        <option key={ps} value={ps}>Payment: {ps}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* CUSTOMERS & INQUIRIES */}
      {tab === 'customers' && (
        <div className="space-y-8">
          <section>
            <h2 className="text-lg font-bold text-[#123B75] mb-3 flex items-center gap-2">
              <Users className="w-5 h-5" /> Registered Customers ({adminCustomers.length})
            </h2>
            <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
              {adminCustomers.length === 0 ? (
                <p className="p-6 text-sm text-slate-500">No registered customers yet.</p>
              ) : (
                <table className="w-full text-left text-sm min-w-[540px]">
                  <thead className="bg-[#F3F7FC] text-xs font-semibold text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Phone</th>
                      <th className="px-4 py-3">Location</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {adminCustomers.map((c) => (
                      <tr key={c.uid}>
                        <td className="px-4 py-3 font-medium">{c.displayName}</td>
                        <td className="px-4 py-3 text-slate-600">{c.email}</td>
                        <td className="px-4 py-3 tabular-nums text-slate-600">{c.phone || '—'}</td>
                        <td className="px-4 py-3 text-slate-600">{[c.district, c.division].filter(Boolean).join(', ') || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#123B75] mb-3 flex items-center gap-2">
              <Wrench className="w-5 h-5" /> Mobile Servicing Inquiries ({adminInquiries.length})
            </h2>
            <div className="space-y-3">
              {adminInquiries.length === 0 ? (
                <p className="p-5 bg-[#F3F7FC] rounded-xl text-sm text-slate-500">No servicing inquiries yet.</p>
              ) : (
                adminInquiries.map((inq) => (
                  <div key={inq.id} className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1 text-sm">
                      <p className="font-bold text-slate-900">{inq.serviceType} · {inq.deviceModel}</p>
                      <p className="text-xs text-slate-600">{inq.name} · <span className="tabular-nums">{inq.phone}</span> · {inq.createdAtLabel}</p>
                      <p className="text-xs text-slate-700">{inq.issueDetails}</p>
                    </div>
                    <select
                      aria-label={`Status for ${inq.deviceModel}`}
                      value={inq.status}
                      onChange={(e) => void updateInquiryStatus(inq.id, e.target.value as 'New' | 'Reviewed' | 'Completed')}
                      className="h-9 px-3 text-xs bg-white border border-slate-300 rounded-lg shrink-0"
                    >
                      <option value="New">New</option>
                      <option value="Reviewed">Reviewed</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                ))
              )}
            </div>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#123B75] mb-3 flex items-center gap-2">
              <MessageSquare className="w-5 h-5" /> Contact Messages ({adminMessages.length})
            </h2>
            <div className="space-y-3">
              {adminMessages.length === 0 ? (
                <p className="p-5 bg-[#F3F7FC] rounded-xl text-sm text-slate-500">No contact messages yet.</p>
              ) : (
                adminMessages.map((msg) => (
                  <div key={msg.id} className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1 text-sm">
                      <p className="font-bold text-slate-900">{msg.subject}</p>
                      <p className="text-xs text-slate-600">{msg.name} · <span className="tabular-nums">{msg.phone}</span>{msg.email ? ` · ${msg.email}` : ''}</p>
                      <p className="text-xs text-slate-700">{msg.message}</p>
                    </div>
                    <select
                      aria-label={`Status for message ${msg.subject}`}
                      value={msg.status}
                      onChange={(e) => void updateMessageStatus(msg.id, e.target.value as 'New' | 'Resolved')}
                      className="h-9 px-3 text-xs bg-white border border-slate-300 rounded-lg shrink-0"
                    >
                      <option value="New">New</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}

      {/* BANNERS */}
      {tab === 'banners' && (
        <div className="space-y-5">
          <h2 className="text-lg font-bold text-[#123B75]">Promotional Banners</h2>
          {bannerDrafts.map((banner, idx) => (
            <div key={banner.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wide text-[#2878E5]">
                  Placement: {banner.placement.replace('_', ' ')}
                </p>
                <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={banner.active}
                    onChange={(e) =>
                      setBannerDrafts((prev) =>
                        prev.map((b, i) => (i === idx ? { ...b, active: e.target.checked } : b))
                      )
                    }
                  />
                  Active
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Heading</label>
                  <input
                    value={banner.title}
                    onChange={(e) =>
                      setBannerDrafts((prev) =>
                        prev.map((b, i) => (i === idx ? { ...b, title: e.target.value } : b))
                      )
                    }
                    className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Button Label</label>
                  <input
                    value={banner.ctaLabel}
                    onChange={(e) =>
                      setBannerDrafts((prev) =>
                        prev.map((b, i) => (i === idx ? { ...b, ctaLabel: e.target.value } : b))
                      )
                    }
                    className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subtitle</label>
                <input
                  value={banner.subtitle}
                  onChange={(e) =>
                    setBannerDrafts((prev) =>
                      prev.map((b, i) => (i === idx ? { ...b, subtitle: e.target.value } : b))
                    )
                  }
                  className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Button Link</label>
                <input
                  value={banner.ctaLink}
                  onChange={(e) =>
                    setBannerDrafts((prev) =>
                      prev.map((b, i) => (i === idx ? { ...b, ctaLink: e.target.value } : b))
                    )
                  }
                  className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="button"
                onClick={() => void saveBanner(banner)}
                className="h-10 px-5 rounded-lg bg-[#123B75] text-white text-xs font-bold hover:bg-[#0e2e5c] cursor-pointer"
              >
                Save Banner
              </button>
            </div>
          ))}
        </div>
      )}

      {/* SETTINGS */}
      {tab === 'settings' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void saveSettings(settingsDraft);
          }}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-6 max-w-3xl"
        >
          <div>
            <h2 className="text-lg font-bold text-[#123B75]">Delivery Charges (৳ BDT)</h2>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Inside Dhaka (৳)</label>
                <input
                  type="number"
                  min={0}
                  value={settingsDraft.insideDhakaCharge}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, insideDhakaCharge: Number(e.target.value) })}
                  className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Outside Dhaka (৳)</label>
                <input
                  type="number"
                  min={0}
                  value={settingsDraft.outsideDhakaCharge}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, outsideDhakaCharge: Number(e.target.value) })}
                  className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Free Delivery Over (৳)</label>
                <input
                  type="number"
                  min={0}
                  value={settingsDraft.freeDeliveryThreshold}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, freeDeliveryThreshold: Number(e.target.value) })}
                  className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5">
            <h2 className="text-lg font-bold text-[#123B75]">Business Contact Information</h2>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Support Phone</label>
                <input
                  value={settingsDraft.supportPhone}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, supportPhone: e.target.value })}
                  className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">WhatsApp Number</label>
                <input
                  value={settingsDraft.whatsappNumber}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })}
                  className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Support Email</label>
                <input
                  value={settingsDraft.supportEmail}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, supportEmail: e.target.value })}
                  className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Facebook Page URL</label>
                <input
                  value={settingsDraft.facebookUrl ?? ''}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, facebookUrl: e.target.value })}
                  className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Store Address</label>
              <input
                value={settingsDraft.storeAddress ?? ''}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, storeAddress: e.target.value })}
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5">
            <h2 className="text-lg font-bold text-[#123B75]">Payment Method Availability</h2>
            <p className="text-xs text-slate-500 mt-1">
              Cash on Delivery is always active. Enable mobile wallets or online gateways only after live integration.
            </p>
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-medium text-slate-700">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(settingsDraft.bkashEnabled)}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, bkashEnabled: e.target.checked })}
                />
                bKash Active
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(settingsDraft.nagadEnabled)}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, nagadEnabled: e.target.checked })}
                />
                Nagad Active
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(settingsDraft.rocketEnabled)}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, rocketEnabled: e.target.checked })}
                />
                Rocket Active
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(settingsDraft.onlinePaymentsEnabled)}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, onlinePaymentsEnabled: e.target.checked })}
                />
                Online Gateway
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="h-11 px-7 rounded-lg bg-[#123B75] text-white text-sm font-bold hover:bg-[#0e2e5c] cursor-pointer"
          >
            Save Store Settings
          </button>
        </form>
      )}
    </div>
  );
}
