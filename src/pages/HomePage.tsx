import {
  ArrowRight,
  BatteryCharging,
  Headphones,
  Layers,
  Monitor,
  Shield,
  Smartphone,
  Speaker,
  Truck,
  Watch,
  Wrench,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { ProductVisual, StudioSvgIllustration } from '../components/ProductVisual';
import { useStore } from '../context/StoreContext';
import { HERO_IMAGE } from '../data/seedCatalog';
import { formatBDT } from '../utils/commerce';

function getCategoryIllustrationKey(iconKey: string): string {
  switch (iconKey) {
    case 'speaker':
      return 'speaker';
    case 'shield':
      return 'case';
    case 'layers':
      return 'glass';
    case 'monitor':
      return 'hub';
    case 'wrench':
      return 'servicing';
    default:
      return 'cable';
  }
}

function CategoryIcon({ iconKey }: { iconKey: string }) {
  const cls = 'w-6 h-6 text-[#123B75]';
  switch (iconKey) {
    case 'smartphone':
      return <Smartphone className={cls} strokeWidth={1.75} />;
    case 'zap':
      return <Zap className={cls} strokeWidth={1.75} />;
    case 'headphones':
      return <Headphones className={cls} strokeWidth={1.75} />;
    case 'battery-charging':
      return <BatteryCharging className={cls} strokeWidth={1.75} />;
    case 'watch':
      return <Watch className={cls} strokeWidth={1.75} />;
    case 'speaker':
      return <Speaker className={cls} strokeWidth={1.75} />;
    case 'shield':
      return <Shield className={cls} strokeWidth={1.75} />;
    case 'layers':
      return <Layers className={cls} strokeWidth={1.75} />;
    case 'monitor':
      return <Monitor className={cls} strokeWidth={1.75} />;
    case 'wrench':
      return <Wrench className={cls} strokeWidth={1.75} />;
    default:
      return <Smartphone className={cls} strokeWidth={1.75} />;
  }
}

export function HomePage() {
  const { categories, products, banners, settings } = useStore();

  const heroBanner = banners.find((b) => b.placement === 'hero' && b.active) ?? {
    title: 'Welcome to Naim Telecom',
    subtitle: 'Your Trusted Destination for Electronics & Mobile Accessories in Bangladesh.',
    ctaLabel: 'Shop Now',
    ctaLink: '/products',
  };

  const promoBanner = banners.find((b) => b.placement === 'promo_primary' && b.active) ?? {
    title: 'Special Deals & Exclusive Offers',
    subtitle: 'Save on fast chargers, wireless earbuds, smartwatches, and everyday phone essentials.',
    ctaLabel: 'View All Deals',
    ctaLink: '/deals',
  };

  const comboBanner = banners.find((b) => b.placement === 'promo_combo' && b.active) ?? {
    title: 'Fast-Charge Combo Bundle',
    subtitle: 'Pair the 65W GaN Adapter with a braided 100W Type-C cable and save ৳850.',
    ctaLabel: 'Shop Combo',
    ctaLink: '/product/fast-charge-essential-combo-pack',
  };

  const featuredProducts = products.filter((p) => p.featured).slice(0, 8);
  const specialDeals = products.filter((p) => p.specialDeal || p.bestSeller).slice(0, 4);

  return (
    <div className="bg-white">
      {/* 1. Hero Banner */}
      <section className="relative bg-[#123B75] overflow-hidden">
        <img
          src={HERO_IMAGE}
          alt="Naim Telecom smartphones, wireless earbuds, smartwatch, and 65W GaN fast charger"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center lg:object-right opacity-90"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#0B254B]/95 via-[#0B254B]/88 to-[#123B75]/65 lg:via-[#123B75]/78 lg:to-[#123B75]/20"
          aria-hidden="true"
        />
        <div className="relative max-w-[1360px] mx-auto px-4 lg:px-6 py-16 md:py-24 lg:py-28">
          <div className="max-w-xl">
            <h1
              className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-[1.12]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {heroBanner.title}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-blue-100 leading-relaxed max-w-lg">
              {heroBanner.subtitle}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to={heroBanner.ctaLink}
                className="h-12 px-7 rounded-lg bg-[#FF8C32] text-[#0F172A] text-sm font-bold inline-flex items-center gap-2 hover:bg-[#ff7d1a] transition-colors whitespace-nowrap shrink-0"
              >
                {heroBanner.ctaLabel}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/products"
                className="h-12 px-7 rounded-lg bg-white text-[#123B75] text-sm font-bold inline-flex items-center hover:bg-[#F3F7FC] transition-colors whitespace-nowrap shrink-0"
              >
                Explore Products
              </Link>
            </div>
            <p className="mt-6 text-xs text-blue-200/90">
              Cash on Delivery across Bangladesh · Inside Dhaka {formatBDT(settings.insideDhakaCharge)} · Outside Dhaka {formatBDT(settings.outsideDhakaCharge)}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Product Categories Grid */}
      <section className="max-w-[1360px] mx-auto px-4 lg:px-6 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#123B75] tracking-tight">
              Shop by Category
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Genuine-grade phones, chargers, audio gear, protective accessories, and repair services.
            </p>
          </div>
          <Link
            to="/products"
            className="text-sm font-semibold text-[#2878E5] hover:text-[#123B75] inline-flex items-center gap-1 whitespace-nowrap"
          >
            View all products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {categories.map((cat) => {
            const target = cat.slug === 'mobile-servicing' ? '/mobile-servicing' : `/category/${cat.slug}`;
            return (
              <Link
                key={cat.id}
                to={target}
                className="group bg-[#F3F7FC] border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:border-[#2878E5] hover:shadow-sm transition-all"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#F3F7FC] flex items-center justify-center">
                  {cat.imageUrl ? (
                    <ProductVisual
                      imageUrl={cat.imageUrl}
                      alt={cat.name}
                      className="w-full h-full"
                      imgClassName="transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : ['speaker', 'shield', 'layers', 'monitor', 'wrench'].includes(cat.iconKey) ? (
                    <div className="w-full h-full transition-transform duration-300 group-hover:scale-105">
                      <StudioSvgIllustration kind={getCategoryIllustrationKey(cat.iconKey)} />
                    </div>
                  ) : (
                    <div className="w-full h-full bg-[#F3F7FC] flex items-center justify-center group-hover:bg-blue-50 transition-colors">
                      <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center">
                        <CategoryIcon iconKey={cat.iconKey} />
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-3.5 text-center border-t border-slate-200/70">
                  <span className="text-sm font-semibold text-slate-900 group-hover:text-[#123B75] line-clamp-1">
                    {cat.name}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Products Grid */}
      <section className="bg-[#F3F7FC] border-y border-slate-200 py-14">
        <div className="max-w-[1360px] mx-auto px-4 lg:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#123B75] tracking-tight">
                Featured Electronics & Accessories
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Sample BDT prices marked “Est.” are editable placeholders managed directly from Admin.
              </p>
            </div>
            <Link
              to="/products"
              className="text-sm font-semibold text-[#2878E5] hover:text-[#123B75] inline-flex items-center gap-1 whitespace-nowrap"
            >
              Browse full catalog <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Special Deals & Exclusive Offers */}
      <section className="max-w-[1360px] mx-auto px-4 lg:px-6 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#123B75] tracking-tight">
              {promoBanner.title}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{promoBanner.subtitle}</p>
          </div>
          <Link
            to={promoBanner.ctaLink}
            className="text-sm font-semibold text-[#C85A00] hover:text-[#9A3F00] inline-flex items-center gap-1 whitespace-nowrap"
          >
            {promoBanner.ctaLabel} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8">
          <div className="bg-[#123B75] text-white rounded-2xl p-8 flex flex-col justify-between min-h-[210px]">
            <div>
              <p className="text-xs font-semibold text-blue-200 tracking-wide">Combo Offer</p>
              <h3 className="mt-2 text-2xl font-bold tracking-tight">{comboBanner.title}</h3>
              <p className="mt-2 text-sm text-blue-100 max-w-md leading-relaxed">
                {comboBanner.subtitle}
              </p>
            </div>
            <div className="mt-6">
              <Link
                to={comboBanner.ctaLink}
                className="h-10 px-5 rounded-lg bg-[#FF8C32] text-[#0F172A] text-sm font-bold inline-flex items-center gap-2 hover:bg-[#ff7d1a] transition-colors"
              >
                {comboBanner.ctaLabel} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="bg-[#F3F7FC] border border-slate-200 rounded-2xl p-8 flex flex-col justify-between min-h-[210px]">
            <div>
              <p className="text-xs font-semibold text-[#2878E5] tracking-wide">Device Care</p>
              <h3 className="mt-2 text-2xl font-bold text-[#123B75] tracking-tight">
                Mobile Servicing & Repair Support
              </h3>
              <p className="mt-2 text-sm text-slate-600 max-w-md leading-relaxed">
                Display replacement, battery swaps, charging port repair, and software troubleshooting for popular smartphones in Bangladesh.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/mobile-servicing"
                className="h-10 px-5 rounded-lg bg-[#123B75] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#0e2e5c] transition-colors"
              >
                <Wrench className="w-4 h-4" /> Book Repair Inquiry
              </Link>
              <Link
                to="/contact"
                className="h-10 px-5 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-semibold inline-flex items-center hover:bg-slate-50 transition-colors"
              >
                Contact Support
              </Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {specialDeals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Quiet Store Commitments Strip */}
      <section className="border-t border-slate-200 bg-[#F3F7FC]">
        <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-10 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="flex items-start gap-3.5">
            <Truck className="w-6 h-6 text-[#123B75] shrink-0 mt-0.5" strokeWidth={1.75} />
            <div>
              <h3 className="text-sm font-bold text-slate-900">Nationwide Bangladesh Delivery</h3>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Inside Dhaka {formatBDT(settings.insideDhakaCharge)} · Outside Dhaka {formatBDT(settings.outsideDhakaCharge)}. Free delivery over {formatBDT(settings.freeDeliveryThreshold)}.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <Shield className="w-6 h-6 text-[#123B75] shrink-0 mt-0.5" strokeWidth={1.75} />
            <div>
              <h3 className="text-sm font-bold text-slate-900">Cash on Delivery Available</h3>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Order online without prepayment and pay in Bangladeshi Taka (৳) when your package arrives.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <Wrench className="w-6 h-6 text-[#123B75] shrink-0 mt-0.5" strokeWidth={1.75} />
            <div>
              <h3 className="text-sm font-bold text-slate-900">Dedicated Phone Servicing</h3>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Request quick repair quotes via form or WhatsApp for screen, battery, port, and software issues.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
