import { Heart, ShoppingCart } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types';
import { formatBDT, getDiscountPercent, getEffectivePrice } from '../utils/commerce';
import { ProductVisual } from './ProductVisual';

export function ProductCard({ product }: { product: Product }) {
  const navigate = useNavigate();
  const { addToCart, isWishlisted, toggleWishlist } = useStore();
  const saved = isWishlisted(product.id);
  const effectivePrice = getEffectivePrice(product);
  const discountPct = getDiscountPercent(product.regularPrice, product.discountPrice);
  const inStock = product.stock > 0;

  const handleBuyNow = () => {
    addToCart(product, 1, { openDrawer: false });
    navigate('/checkout');
  };

  return (
    <article className="group flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] bg-[#F3F7FC] overflow-hidden">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <ProductVisual
            imageUrl={product.imageUrl}
            illustrationKey={product.illustrationKey}
            alt={product.name}
            className="w-full h-full"
            imgClassName="transition-transform duration-300 group-hover:scale-105"
          />
        </Link>
        <button
          type="button"
          onClick={() => void toggleWishlist(product.id)}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
            saved
              ? 'bg-[#FF8C32] text-white'
              : 'bg-white/95 text-slate-600 hover:text-[#123B75] border border-slate-200'
          }`}
        >
          <Heart className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="flex flex-col flex-1 p-4">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1.5">
          <span className="font-medium text-[#2878E5]">{product.brand}</span>
          <span aria-hidden="true">·</span>
          <span className={inStock ? 'text-emerald-700' : 'text-rose-700'}>
            {inStock ? 'In stock' : 'Out of stock'}
          </span>
          {discountPct > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#C85A00]">Save {discountPct}%</span>
            </>
          )}
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="text-[15px] font-semibold text-slate-900 leading-snug line-clamp-2 hover:text-[#123B75] transition-colors"
        >
          {product.name}
        </Link>

        <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
          {product.shortDescription}
        </p>

        <div className="mt-auto pt-4">
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-lg font-bold text-[#123B75] tabular-nums">
              {formatBDT(effectivePrice)}
            </span>
            {discountPct > 0 && (
              <span className="text-xs text-slate-400 line-through tabular-nums">
                {formatBDT(product.regularPrice)}
              </span>
            )}
            {product.isPlaceholderPrice && (
              <span className="text-[11px] text-slate-400 ml-auto">Est.</span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={!inStock}
              onClick={() => addToCart(product, 1)}
              className="flex items-center justify-center gap-1.5 h-10 px-3 rounded-lg border border-[#123B75] text-[#123B75] text-xs font-semibold hover:bg-[#F3F7FC] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              Add to Cart
            </button>
            <button
              type="button"
              disabled={!inStock}
              onClick={handleBuyNow}
              className="flex items-center justify-center h-10 px-3 rounded-lg bg-[#123B75] text-white text-xs font-semibold hover:bg-[#0e2e5c] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
