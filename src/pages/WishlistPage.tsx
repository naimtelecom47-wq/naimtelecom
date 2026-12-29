import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

export function WishlistPage() {
  const { products, wishlistIds } = useStore();
  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-10">
      <div className="pb-5 border-b border-slate-200 mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#123B75]">My Wishlist</h1>
        <p className="mt-1 text-sm text-slate-600 tabular-nums">
          {savedProducts.length} saved {savedProducts.length === 1 ? 'item' : 'items'}
        </p>
      </div>

      {savedProducts.length === 0 ? (
        <div className="bg-[#F3F7FC] border border-slate-200 rounded-xl p-12 text-center">
          <Heart className="w-12 h-12 text-slate-300 mx-auto mb-3" strokeWidth={1.5} />
          <h2 className="text-lg font-bold text-[#123B75]">Your wishlist is empty</h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Tap the heart icon on any product to save it for later.
          </p>
          <Link
            to="/products"
            className="mt-5 inline-flex h-10 px-5 rounded-lg bg-[#123B75] text-white text-sm font-semibold items-center"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
