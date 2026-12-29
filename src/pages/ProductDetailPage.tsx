import { useEffect, useState } from 'react';
import { Heart, Minus, Plus, ShieldCheck, ShoppingCart, Truck } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { ProductVisual } from '../components/ProductVisual';
import { useStore } from '../context/StoreContext';
import {
  formatBDT,
  getDiscountPercent,
  getEffectivePrice,
  parseCsvOptions,
} from '../utils/commerce';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { products, categories, settings, addToCart, isWishlisted, toggleWishlist } = useStore();

  const product = products.find((p) => p.slug === slug);

  const colorOptions = parseCsvOptions(product?.colors);
  const modelOptions = parseCsvOptions(product?.models);

  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedColor(colorOptions[0] ?? '');
    setSelectedModel(modelOptions[0] ?? '');
    setQuantity(1);
    window.scrollTo(0, 0);
  }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!product) {
    return (
      <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#123B75]">Product not found</h1>
        <p className="mt-2 text-sm text-slate-600">
          This item may have been removed or renamed.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-flex h-11 px-6 rounded-lg bg-[#123B75] text-white text-sm font-semibold items-center"
        >
          Back to All Products
        </Link>
      </div>
    );
  }

  const category = categories.find((c) => c.slug === product.categorySlug);
  const effectivePrice = getEffectivePrice(product);
  const discountPct = getDiscountPercent(product.regularPrice, product.discountPrice);
  const saved = isWishlisted(product.id);
  const inStock = product.stock > 0;

  const related = products
    .filter((p) => p.id !== product.id && (p.categorySlug === product.categorySlug || p.featured))
    .slice(0, 4);

  const handleAdd = (openDrawer: boolean) => {
    addToCart(product, quantity, {
      color: selectedColor || undefined,
      model: selectedModel || undefined,
      openDrawer,
    });
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 lg:py-12">
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500 mb-6 flex flex-wrap items-center gap-2">
        <Link to="/" className="hover:text-[#123B75]">Home</Link>
        <span aria-hidden="true">/</span>
        {category && (
          <>
            <Link to={`/category/${category.slug}`} className="hover:text-[#123B75]">
              {category.name}
            </Link>
            <span aria-hidden="true">/</span>
          </>
        )}
        <span className="text-slate-800 font-medium">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Product Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-28">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-slate-200 bg-[#F3F7FC]">
            <ProductVisual
              imageUrl={product.imageUrl}
              illustrationKey={product.illustrationKey}
              alt={product.name}
              className="w-full h-full"
            />
          </div>
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
              <span className="font-semibold text-[#2878E5]">{product.brand}</span>
              <span aria-hidden="true">·</span>
              <span className={inStock ? 'text-emerald-700 font-medium' : 'text-rose-700 font-medium'}>
                {inStock ? `In stock (${product.stock} units)` : 'Out of stock'}
              </span>
              {product.isPlaceholderPrice && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Editable sample price</span>
                </>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-[#123B75] tracking-tight">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-[#123B75] tabular-nums">
                {formatBDT(effectivePrice)}
              </span>
              {discountPct > 0 && (
                <>
                  <span className="text-base text-slate-400 line-through tabular-nums">
                    {formatBDT(product.regularPrice)}
                  </span>
                  <span className="text-sm font-semibold text-[#C85A00]">
                    Save {discountPct}% ({formatBDT(product.regularPrice - effectivePrice)})
                  </span>
                </>
              )}
            </div>

            <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
              {product.description || product.shortDescription}
            </p>
          </div>

          {/* Color Options */}
          {colorOptions.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-700 mb-2">
                Color: <span className="font-normal text-slate-600">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {colorOptions.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      selectedColor === color
                        ? 'border-[#123B75] bg-[#123B75] text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-[#2878E5]'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Model Options */}
          {modelOptions.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-700 mb-2">
                Model / Variant: <span className="font-normal text-slate-600">{selectedModel}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {modelOptions.map((model) => (
                  <button
                    key={model}
                    type="button"
                    onClick={() => setSelectedModel(model)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      selectedModel === model
                        ? 'border-[#123B75] bg-[#123B75] text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-[#2878E5]'
                    }`}
                  >
                    {model}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="pt-2 space-y-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-slate-300 rounded-lg bg-white h-12">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-11 h-full flex items-center justify-center text-slate-700 hover:bg-[#F3F7FC] cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  className="w-11 h-full flex items-center justify-center text-slate-700 hover:bg-[#F3F7FC] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => void toggleWishlist(product.id)}
                aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
                className={`h-12 px-4 rounded-lg border inline-flex items-center gap-2 text-sm font-semibold transition-colors cursor-pointer ${
                  saved
                    ? 'border-[#FF8C32] bg-orange-50 text-[#9A3F00]'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-[#F3F7FC]'
                }`}
              >
                <Heart className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                {saved ? 'Saved' : 'Wishlist'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={!inStock}
                onClick={() => handleAdd(true)}
                className="h-12 px-6 rounded-lg border-2 border-[#123B75] text-[#123B75] text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-[#F3F7FC] disabled:opacity-45 cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                Add to Cart
              </button>
              <button
                type="button"
                disabled={!inStock}
                onClick={() => {
                  handleAdd(false);
                  navigate('/checkout');
                }}
                className="h-12 px-6 rounded-lg bg-[#FF8C32] text-[#0F172A] text-sm font-bold inline-flex items-center justify-center hover:bg-[#ff7d1a] disabled:opacity-45 cursor-pointer"
              >
                Buy Now
              </button>
            </div>
          </div>

          {/* Delivery Info */}
          <div className="bg-[#F3F7FC] border border-slate-200 rounded-xl p-4 space-y-2.5 text-xs text-slate-700">
            <div className="flex items-start gap-2.5">
              <Truck className="w-4 h-4 text-[#123B75] shrink-0 mt-0.5" />
              <p>
                <strong>Delivery across Bangladesh:</strong> Inside Dhaka {formatBDT(settings.insideDhakaCharge)}, Outside Dhaka {formatBDT(settings.outsideDhakaCharge)}. Free delivery on orders of {formatBDT(settings.freeDeliveryThreshold)} or more.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#123B75] shrink-0 mt-0.5" />
              <p>
                <strong>Payment:</strong> Cash on Delivery active nationwide in Bangladeshi Taka (৳).
              </p>
            </div>
          </div>

          {/* Specifications */}
          {product.specs && product.specs.length > 0 && (
            <div className="pt-2">
              <h2 className="text-base font-bold text-[#123B75] mb-3">Specifications</h2>
              <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-200">
                {product.specs.map((spec) => (
                  <div key={spec.label} className="grid grid-cols-2 text-sm px-4 py-3">
                    <span className="text-slate-500">{spec.label}</span>
                    <span className="text-slate-900 font-medium">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 pt-10 border-t border-slate-200">
          <h2 className="text-xl sm:text-2xl font-bold text-[#123B75] mb-6">Related Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
