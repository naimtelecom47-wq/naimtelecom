import React, { useState } from 'react';
import {
  Heart,
  Menu,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { buildWhatsappUrl, formatBDT } from '../utils/commerce';
import { ProductVisual } from './ProductVisual';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'All Products', to: '/products' },
  { label: 'Mobile Phones', to: '/category/smartphones' },
  { label: 'Chargers', to: '/category/chargers-cables' },
  { label: 'Mobile Accessories', to: '/category/mobile-covers-cases' },
  { label: 'Headphones & Earbuds', to: '/category/earphones-headphones' },
  { label: 'Smart Watches', to: '/category/smart-watches' },
  { label: 'Speakers', to: '/category/speakers' },
  { label: 'Power Banks', to: '/category/power-banks' },
  { label: 'Computer Accessories', to: '/category/computer-accessories' },
  { label: 'Mobile Servicing', to: '/mobile-servicing' },
  { label: 'Contact Us', to: '/contact' },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const {
    user,
    isAdmin,
    settings,
    cart,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQuantity,
    removeFromCart,
    wishlistIds,
    toastMessage,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartSubtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setMobileMenuOpen(false);
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
  };

  const whatsappUrl = buildWhatsappUrl(
    settings.whatsappNumber,
    'Assalamu Alaikum Naim Telecom, I have a question about a product or mobile servicing.'
  );

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-4 lg:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Mobile menu button + Brand Wordmark */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-1.5 -ml-1 text-[#123B75] hover:bg-[#F3F7FC] rounded-lg cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link
              to="/"
              className="flex items-center gap-2 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2878E5] rounded"
            >
              <span
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#123B75] text-white font-bold text-xs sm:text-sm flex items-center justify-center tracking-tight shrink-0"
                style={{ fontFamily: 'var(--font-display)' }}
                aria-hidden="true"
              >
                NT
              </span>
              <span
                className="text-[15px] sm:text-lg font-extrabold tracking-tight text-[#123B75]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                NAIM TELECOM
              </span>
            </Link>
          </div>

          {/* Center: Desktop Search Bar */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl" role="search">
            <label htmlFor="header-search-input" className="sr-only">
              Search electronics and accessories
            </label>
            <div className="relative flex w-full">
              <input
                id="header-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search smartphones, chargers, earbuds, power banks..."
                className="w-full h-10 pl-4 pr-12 text-sm bg-[#F3F7FC] border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-500 focus:outline-none focus:bg-white focus:border-[#2878E5] transition-colors"
              />
              <button
                type="submit"
                aria-label="Search products"
                className="absolute right-1 top-1 h-8 w-9 rounded-md bg-[#123B75] text-white flex items-center justify-center hover:bg-[#0e2e5c] transition-colors cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Right: Support, Account, Wishlist, Cart */}
          <div className="flex items-center gap-0.5 sm:gap-2 shrink-0">
            <a
              href={`tel:${settings.supportPhone.replace(/\s+/g, '')}`}
              className="hidden xl:flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-[#123B75] whitespace-nowrap shrink-0"
            >
              <Phone className="w-4 h-4 text-[#2878E5]" />
              <span className="tabular-nums">{settings.supportPhone}</span>
            </a>

            <Link
              to="/account"
              aria-label={user ? 'Account profile' : 'Account login'}
              className="flex items-center justify-center gap-1.5 h-9 w-9 sm:h-10 sm:w-auto sm:px-3 rounded-lg text-sm font-medium text-slate-700 hover:text-[#123B75] hover:bg-[#F3F7FC] transition-colors whitespace-nowrap shrink-0"
            >
              <User className="w-[18px] h-[18px]" />
              <span className="hidden sm:inline">{user ? 'Account' : 'Login'}</span>
            </Link>

            <Link
              to="/wishlist"
              aria-label={`Wishlist (${wishlistIds.length} items)`}
              className="relative flex items-center justify-center h-9 w-9 sm:h-10 sm:w-10 rounded-lg text-slate-700 hover:text-[#123B75] hover:bg-[#F3F7FC] transition-colors shrink-0"
            >
              <Heart className="w-[18px] h-[18px]" />
              {wishlistIds.length > 0 && (
                <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#2878E5] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label={`Open shopping cart (${cartCount} items)`}
              className="relative flex items-center gap-1.5 h-9 sm:h-10 px-2.5 sm:px-3 rounded-lg bg-[#123B75] text-white text-sm font-semibold hover:bg-[#0e2e5c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="min-w-[18px] h-[18px] sm:min-w-[20px] sm:h-5 px-1 rounded bg-[#FF8C32] text-[#0F172A] text-[11px] font-bold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Desktop Single-Line Category Navigation */}
        <nav
          aria-label="Primary categories"
          className="hidden lg:block bg-[#123B75] text-white"
        >
          <div className="max-w-[1360px] mx-auto px-4 lg:px-6 flex items-center gap-5 h-10 overflow-x-auto no-scrollbar">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `text-[13px] font-medium whitespace-nowrap shrink-0 h-full inline-flex items-center border-b-2 transition-colors ${
                    isActive
                      ? 'border-[#FF8C32] text-white'
                      : 'border-transparent text-blue-100 hover:text-white hover:border-white/40'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            {isAdmin && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `ml-auto text-[13px] font-semibold whitespace-nowrap shrink-0 h-full inline-flex items-center border-b-2 transition-colors ${
                    isActive ? 'border-[#FF8C32] text-[#FF8C32]' : 'border-transparent text-amber-200 hover:text-white'
                  }`
                }
              >
                Admin
              </NavLink>
            )}
          </div>
        </nav>
      </header>

      {/* Mobile Non-Sticky Search Row (keeps sticky mobile chrome well below 15%) */}
      <div className="md:hidden px-4 py-2.5 bg-[#F3F7FC] border-b border-slate-200">
        <form onSubmit={handleSearch} role="search" className="relative flex">
          <label htmlFor="mobile-search-input" className="sr-only">
            Search products
          </label>
          <input
            id="mobile-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search chargers, earbuds, phones..."
            className="w-full h-10 pl-3.5 pr-11 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#2878E5]"
          />
          <button
            type="submit"
            aria-label="Search"
            className="absolute right-1 top-1 h-8 w-9 rounded-md bg-[#123B75] text-white flex items-center justify-center cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-[#0E2B54] text-blue-100 mt-16 border-t border-[#123B75]">
        <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="text-xl font-extrabold text-white tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>
              NAIM TELECOM
            </p>
            <p className="mt-3 text-sm text-blue-100/85 leading-relaxed">
              Your trusted destination for smartphones, fast chargers, wireless audio, power banks, computer accessories, and mobile servicing across Bangladesh.
            </p>
            <p className="mt-3 text-xs text-blue-200/80">
              Domain: naimtelecom.com · Currency: BDT (৳)
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white mb-3">Shop Categories</h2>
            <ul className="space-y-2 text-sm text-blue-100/85">
              <li><Link to="/products" className="hover:text-white">All Products</Link></li>
              <li><Link to="/category/smartphones" className="hover:text-white">Smartphones</Link></li>
              <li><Link to="/category/chargers-cables" className="hover:text-white">Chargers & Cables</Link></li>
              <li><Link to="/category/earphones-headphones" className="hover:text-white">Headphones & Earbuds</Link></li>
              <li><Link to="/category/power-banks" className="hover:text-white">Power Banks</Link></li>
              <li><Link to="/category/smart-watches" className="hover:text-white">Smart Watches</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white mb-3">Customer Care</h2>
            <ul className="space-y-2 text-sm text-blue-100/85">
              <li><Link to="/deals" className="hover:text-white">Special Deals & Offers</Link></li>
              <li><Link to="/mobile-servicing" className="hover:text-white">Mobile Servicing</Link></li>
              <li><Link to="/about" className="hover:text-white">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-white">Contact Us</Link></li>
              <li><Link to="/account" className="hover:text-white">My Account & Orders</Link></li>
              <li><Link to="/admin" className="hover:text-white">Store Admin Panel</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white mb-3">Contact & Payments</h2>
            <div className="space-y-2 text-sm text-blue-100/85">
              <p>Phone: <span className="tabular-nums">{settings.supportPhone}</span></p>
              <p>Email: {settings.supportEmail}</p>
              <p>{settings.storeAddress}</p>
              <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-blue-200">
                <a href={whatsappUrl} target="_blank" rel="noreferrer" className="underline hover:text-white">
                  WhatsApp Support
                </a>
                {settings.facebookUrl && (
                  <a href={settings.facebookUrl} target="_blank" rel="noreferrer" className="underline hover:text-white">
                    Facebook Page
                  </a>
                )}
              </div>
              <p className="pt-3 text-xs text-blue-200/80 border-t border-white/10">
                Active Payment: Cash on Delivery (BDT).
                {settings.onlinePaymentsEnabled || settings.bkashEnabled || settings.nagadEnabled || settings.rocketEnabled
                  ? ' Selected mobile payments enabled.'
                  : ' bKash / Nagad / Rocket activate upon gateway integration.'}
              </p>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 px-4 lg:px-6">
          <div className="max-w-[1360px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-blue-200/80">
            <p>© {new Date().getFullYear()} NAIM TELECOM. All rights reserved.</p>
            <p>Sample catalog prices marked “Est.” are editable placeholders.</p>
          </div>
        </div>
      </footer>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <nav
            aria-label="Mobile menu"
            className="relative w-80 max-w-[85vw] bg-white h-full overflow-y-auto flex flex-col shadow-xl"
          >
            <div className="flex items-center justify-between px-4 h-16 border-b border-slate-200 bg-[#123B75] text-white">
              <span className="font-bold text-base" style={{ fontFamily: 'var(--font-display)' }}>
                NAIM TELECOM
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="py-2 flex-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `block px-5 py-3 text-sm font-medium border-b border-slate-100 ${
                      isActive ? 'bg-[#F3F7FC] text-[#123B75] font-semibold' : 'text-slate-700'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/deals"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-5 py-3 text-sm font-semibold text-[#C85A00] border-b border-slate-100"
              >
                Special Deals & Offers
              </Link>
              <Link
                to="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-5 py-3 text-sm font-medium text-slate-700 border-b border-slate-100"
              >
                About Us
              </Link>
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-5 py-3 text-sm font-medium text-[#123B75] border-b border-slate-100"
              >
                Admin Management
              </Link>
            </div>
            <div className="p-4 bg-[#F3F7FC] border-t border-slate-200 text-xs text-slate-600 space-y-2">
              <p className="font-semibold text-[#123B75]">Customer Support</p>
              <p className="tabular-nums">{settings.supportPhone}</p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[#123B75] font-semibold underline"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp
              </a>
            </div>
          </nav>
        </div>
      )}

      {/* Slide-over Cart Drawer */}
      {cartDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-slate-900/45"
            onClick={() => setCartDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside
            aria-label="Shopping cart"
            className="relative w-full max-w-md bg-white h-full flex flex-col shadow-2xl"
          >
            <div className="px-5 h-16 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-base font-bold text-[#123B75]">Shopping Cart ({cartCount})</h2>
              <button
                type="button"
                onClick={() => setCartDrawerOpen(false)}
                aria-label="Close cart drawer"
                className="p-2 rounded-lg text-slate-500 hover:bg-[#F3F7FC] hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
                <ShoppingCart className="w-12 h-12 text-slate-300 mb-3" strokeWidth={1.5} />
                <p className="text-base font-semibold text-slate-800">Your cart is empty</p>
                <p className="mt-1 text-sm text-slate-500">
                  Browse chargers, earbuds, smartphones, and daily tech accessories.
                </p>
                <Link
                  to="/products"
                  onClick={() => setCartDrawerOpen(false)}
                  className="mt-5 px-5 py-2.5 rounded-lg bg-[#123B75] text-white text-sm font-semibold hover:bg-[#0e2e5c]"
                >
                  Explore Products
                </Link>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto divide-y divide-slate-100 px-5">
                  {cart.map((item) => (
                    <div
                      key={`${item.productId}-${item.color ?? ''}-${item.model ?? ''}`}
                      className="py-4 flex gap-3.5"
                    >
                      <ProductVisual
                        imageUrl={item.imageUrl}
                        illustrationKey={item.illustrationKey}
                        alt={item.name}
                        className="w-20 h-16 rounded-lg shrink-0 border border-slate-100"
                      />
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/product/${item.slug}`}
                          onClick={() => setCartDrawerOpen(false)}
                          className="text-sm font-semibold text-slate-900 line-clamp-2 hover:text-[#123B75]"
                        >
                          {item.name}
                        </Link>
                        {(item.color || item.model) && (
                          <p className="text-xs text-slate-500 mt-0.5">
                            {[item.color, item.model].filter(Boolean).join(' · ')}
                          </p>
                        )}
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-[#123B75] tabular-nums">
                            {formatBDT(item.price * item.quantity)}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${item.name}`}
                              onClick={() => updateCartQuantity(item.productId, item.color, item.model, -1)}
                              className="w-7 h-7 rounded border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-[#F3F7FC] cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-7 text-center text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${item.name}`}
                              onClick={() => updateCartQuantity(item.productId, item.color, item.model, 1)}
                              className="w-7 h-7 rounded border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-[#F3F7FC] cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Remove ${item.name}`}
                              onClick={() => removeFromCart(item.productId, item.color, item.model)}
                              className="ml-1 w-7 h-7 rounded text-slate-400 hover:text-rose-600 flex items-center justify-center cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-5 border-t border-slate-200 bg-[#F3F7FC] space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">Subtotal</span>
                    <span className="font-bold text-lg text-[#123B75] tabular-nums">
                      {formatBDT(cartSubtotal)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Delivery charge calculated at checkout (Inside Dhaka {formatBDT(settings.insideDhakaCharge)}, Outside Dhaka {formatBDT(settings.outsideDhakaCharge)}).
                  </p>
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <Link
                      to="/cart"
                      onClick={() => setCartDrawerOpen(false)}
                      className="h-11 rounded-lg border border-[#123B75] text-[#123B75] text-sm font-semibold flex items-center justify-center hover:bg-white transition-colors"
                    >
                      View Cart
                    </Link>
                    <Link
                      to="/checkout"
                      onClick={() => setCartDrawerOpen(false)}
                      className="h-11 rounded-lg bg-[#123B75] text-white text-sm font-semibold flex items-center justify-center hover:bg-[#0e2e5c] transition-colors"
                    >
                      Checkout
                    </Link>
                  </div>
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      {/* Floating WhatsApp Support Button */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with Naim Telecom on WhatsApp"
        className="fixed bottom-5 right-5 z-30 h-12 px-4 rounded-full bg-[#16A34A] text-white shadow-lg hover:bg-[#15803D] transition-colors flex items-center gap-2 text-sm font-semibold"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-lg bg-[#0F172A] text-white text-sm font-medium shadow-xl whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
