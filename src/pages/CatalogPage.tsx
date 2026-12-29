import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { getEffectivePrice, isValidProductSearchMatch } from '../utils/commerce';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'discount';

export function CatalogPage({ mode }: { mode: 'all' | 'category' | 'deals' }) {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories, products } = useStore();

  const urlQuery = searchParams.get('q') ?? '';
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);

  const activeCategory =
    mode === 'category' ? categories.find((c) => c.slug === slug) : undefined;

  const filtered = useMemo(() => {
    let list = [...products];
    if (mode === 'category' && slug) {
      list = list.filter((p) => p.categorySlug === slug);
    } else if (mode === 'deals') {
      list = list.filter(
        (p) =>
          p.specialDeal ||
          (typeof p.discountPrice === 'number' && p.discountPrice > 0 && p.discountPrice < p.regularPrice)
      );
    }

    if (urlQuery.trim()) {
      list = list.filter((p) => isValidProductSearchMatch(p, urlQuery));
    }

    if (inStockOnly) {
      list = list.filter((p) => p.stock > 0);
    }

    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
        break;
      case 'price-desc':
        list.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
        break;
      case 'discount':
        list.sort(
          (a, b) =>
            (b.regularPrice - getEffectivePrice(b)) - (a.regularPrice - getEffectivePrice(a))
        );
        break;
      default:
        list.sort((a, b) => Number(b.featured) - Number(a.featured));
    }

    return list;
  }, [products, mode, slug, urlQuery, inStockOnly, sortBy]);

  const title =
    mode === 'deals'
      ? 'Special Deals & Exclusive Offers'
      : mode === 'category'
      ? activeCategory?.name ?? 'Category'
      : urlQuery
      ? `Search results for “${urlQuery}”`
      : 'All Electronics & Accessories';

  const subtitle =
    mode === 'deals'
      ? 'Discounted mobile accessories, combo offers, and best-selling tech essentials.'
      : activeCategory?.description ??
        'Browse smartphones, chargers, audio gear, power banks, smartwatches, and computer accessories.';

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500 mb-4 flex items-center gap-2">
        <Link to="/" className="hover:text-[#123B75]">Home</Link>
        <span aria-hidden="true">/</span>
        <span className="text-slate-800 font-medium">{title}</span>
      </nav>

      {/* Header */}
      <div className="border-b border-slate-200 pb-6 mb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#123B75] tracking-tight">{title}</h1>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="rounded border-slate-300 text-[#123B75] focus:ring-[#2878E5]"
            />
            In stock only
          </label>
          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-[#2878E5]"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="discount">Biggest Savings</option>
          </select>
        </div>
      </div>

      {/* Category Filter Strip */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-6">
        <Link
          to="/products"
          className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
            mode === 'all' && !urlQuery
              ? 'bg-[#123B75] text-white'
              : 'bg-[#F3F7FC] text-slate-700 hover:bg-blue-100'
          }`}
        >
          All Products
        </Link>
        {categories
          .filter((c) => c.slug !== 'mobile-servicing')
          .map((cat) => (
            <Link
              key={cat.id}
              to={`/category/${cat.slug}`}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                mode === 'category' && slug === cat.slug
                  ? 'bg-[#123B75] text-white'
                  : 'bg-[#F3F7FC] text-slate-700 hover:bg-blue-100'
              }`}
            >
              {cat.name}
            </Link>
          ))}
        <Link
          to="/deals"
          className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
            mode === 'deals'
              ? 'bg-[#FF8C32] text-[#0F172A]'
              : 'bg-orange-50 text-[#9A3F00] hover:bg-orange-100'
          }`}
        >
          Special Deals
        </Link>
      </div>

      <p className="text-xs text-slate-500 mb-5 tabular-nums">
        Showing {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
        {urlQuery && (
          <>
            {' '}
            ·{' '}
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="underline text-[#2878E5] hover:text-[#123B75] cursor-pointer"
            >
              Clear search
            </button>
          </>
        )}
      </p>

      {filtered.length === 0 ? (
        <div className="bg-[#F3F7FC] border border-slate-200 rounded-xl p-12 text-center">
          <h2 className="text-lg font-bold text-[#123B75]">No matching products found</h2>
          <p className="mt-2 text-sm text-slate-600">
            Try clearing your search filter or exploring another electronics category.
          </p>
          <Link
            to="/products"
            className="mt-5 inline-flex h-10 px-5 rounded-lg bg-[#123B75] text-white text-sm font-semibold items-center hover:bg-[#0e2e5c]"
          >
            View All Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
