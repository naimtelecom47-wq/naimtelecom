import { ArrowRight, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductVisual } from '../components/ProductVisual';
import { useStore } from '../context/StoreContext';
import { calculateCartSummary, formatBDT } from '../utils/commerce';

export function CartPage() {
  const { cart, settings, updateCartQuantity, removeFromCart, clearCart } = useStore();
  const summary = calculateCartSummary(cart, 'Dhaka', 'Dhaka', settings);

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <ShoppingCart className="w-14 h-14 text-slate-300 mx-auto mb-4" strokeWidth={1.5} />
        <h1 className="text-2xl font-bold text-[#123B75]">Your shopping cart is empty</h1>
        <p className="mt-2 text-sm text-slate-600">
          Add smartphones, fast chargers, earbuds, or mobile accessories to begin checkout.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-flex h-11 px-6 rounded-lg bg-[#123B75] text-white text-sm font-semibold items-center hover:bg-[#0e2e5c]"
        >
          Shop All Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-10">
      <div className="flex items-end justify-between gap-4 pb-5 border-b border-slate-200 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#123B75]">Shopping Cart</h1>
          <p className="mt-1 text-sm text-slate-600 tabular-nums">
            {summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'} in your bag
          </p>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-semibold text-rose-700 hover:underline cursor-pointer"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          {cart.map((item) => (
            <div
              key={`${item.productId}-${item.color ?? ''}-${item.model ?? ''}`}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4"
            >
              <Link to={`/product/${item.slug}`} className="shrink-0">
                <ProductVisual
                  imageUrl={item.imageUrl}
                  illustrationKey={item.illustrationKey}
                  alt={item.name}
                  className="w-24 h-20 rounded-lg border border-slate-100"
                />
              </Link>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-[#2878E5] font-medium">{item.brand}</p>
                <Link
                  to={`/product/${item.slug}`}
                  className="text-base font-semibold text-slate-900 hover:text-[#123B75]"
                >
                  {item.name}
                </Link>
                {(item.color || item.model) && (
                  <p className="text-xs text-slate-500 mt-0.5">
                    {[item.color, item.model].filter(Boolean).join(' · ')}
                  </p>
                )}
                <p className="text-sm font-semibold text-slate-700 mt-1 tabular-nums">
                  {formatBDT(item.price)} each
                </p>
              </div>

              <div className="flex items-center justify-between sm:flex-col sm:items-end gap-3">
                <div className="inline-flex items-center border border-slate-200 rounded-lg h-9 bg-[#F3F7FC]">
                  <button
                    type="button"
                    aria-label={`Decrease quantity of ${item.name}`}
                    onClick={() => updateCartQuantity(item.productId, item.color, item.model, -1)}
                    className="w-8 h-full flex items-center justify-center hover:bg-white rounded-l-lg cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-xs font-bold tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase quantity of ${item.name}`}
                    onClick={() => updateCartQuantity(item.productId, item.color, item.model, 1)}
                    className="w-8 h-full flex items-center justify-center hover:bg-white rounded-r-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-base font-bold text-[#123B75] tabular-nums">
                    {formatBDT(item.price * item.quantity)}
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => removeFromCart(item.productId, item.color, item.model)}
                    className="text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:col-span-4 bg-[#F3F7FC] border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#123B75]">Order Summary</h2>
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Subtotal</span>
              <span className="font-semibold tabular-nums">{formatBDT(summary.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Estimated Delivery (Inside Dhaka)</span>
              <span className="font-semibold tabular-nums">
                {summary.deliveryCharge === 0 ? 'Free' : formatBDT(summary.deliveryCharge)}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Outside Dhaka delivery: {formatBDT(settings.outsideDhakaCharge)} (updated after choosing district at checkout).
            </p>
            {summary.amountToFreeDelivery > 0 && (
              <p className="text-xs font-medium text-[#123B75] bg-white border border-blue-200 rounded-lg p-2.5">
                Add <span className="tabular-nums font-bold">{formatBDT(summary.amountToFreeDelivery)}</span> more for free delivery.
              </p>
            )}
          </div>
          <div className="border-t border-slate-200 pt-3 flex justify-between items-baseline">
            <span className="text-sm font-bold text-slate-900">Estimated Total</span>
            <span className="text-xl font-extrabold text-[#123B75] tabular-nums">
              {formatBDT(summary.total)}
            </span>
          </div>
          <Link
            to="/checkout"
            className="w-full h-12 rounded-lg bg-[#123B75] text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-[#0e2e5c] transition-colors"
          >
            Proceed to Checkout <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/products"
            className="block text-center text-xs font-semibold text-[#2878E5] hover:underline"
          >
            Continue Shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
