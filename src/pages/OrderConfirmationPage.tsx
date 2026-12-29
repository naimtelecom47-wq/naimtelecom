import { CheckCircle2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatBDT } from '../utils/commerce';

export function OrderConfirmationPage() {
  const { id } = useParams<{ id: string }>();
  const { lastOrder, myOrders } = useStore();

  const order =
    myOrders.find((o) => o.id === id) ??
    (lastOrder && (!id || lastOrder.id === id) ? lastOrder : null);

  if (!order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#123B75]">Order details unavailable</h1>
        <p className="mt-2 text-sm text-slate-600">
          Sign in on your Account page to view your saved order history.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/account" className="h-11 px-5 rounded-lg bg-[#123B75] text-white text-sm font-semibold inline-flex items-center">
            My Account
          </Link>
          <Link to="/products" className="h-11 px-5 rounded-lg border border-slate-300 text-slate-800 text-sm font-semibold inline-flex items-center">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex items-start gap-3.5 pb-6 border-b border-slate-200">
          <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <h1 className="text-2xl font-bold text-[#123B75]">Order Confirmed</h1>
            <p className="mt-1 text-sm text-slate-600">
              Order <strong className="font-mono text-slate-900">{order.orderNumber}</strong> has been received and is pending confirmation by Naim Telecom.
            </p>
          </div>
        </div>

        <div className="py-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm border-b border-slate-200">
          <div>
            <p className="text-xs font-semibold text-slate-500">Customer & Contact</p>
            <p className="mt-1 font-semibold text-slate-900">{order.customerName}</p>
            <p className="text-slate-600 tabular-nums">{order.phone}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Delivery Address</p>
            <p className="mt-1 text-slate-800">{order.fullAddress}</p>
            <p className="text-slate-600">
              {order.upazila}, {order.district}, {order.division}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Payment Method</p>
            <p className="mt-1 font-medium text-slate-900 uppercase">
              {order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.paymentMethod}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Order Status</p>
            <p className="mt-1 font-medium text-[#123B75]">{order.status}</p>
          </div>
        </div>

        <div className="py-5 divide-y divide-slate-100">
          {order.items.map((item, idx) => (
            <div key={`${item.productId}-${idx}`} className="py-2.5 flex justify-between text-sm">
              <div>
                <p className="font-medium text-slate-900">{item.name}</p>
                <p className="text-xs text-slate-500">
                  Qty {item.quantity} × {formatBDT(item.unitPrice)}
                </p>
              </div>
              <span className="font-semibold tabular-nums">{formatBDT(item.lineTotal)}</span>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-slate-200 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-600">Subtotal</span>
            <span className="tabular-nums">{formatBDT(order.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Delivery Charge</span>
            <span className="tabular-nums">
              {order.deliveryCharge === 0 ? 'Free' : formatBDT(order.deliveryCharge)}
            </span>
          </div>
          <div className="flex justify-between text-lg font-bold text-[#123B75] pt-2">
            <span>Total</span>
            <span className="tabular-nums">{formatBDT(order.total)}</span>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/products"
            className="h-11 px-6 rounded-lg bg-[#123B75] text-white text-sm font-semibold inline-flex items-center hover:bg-[#0e2e5c]"
          >
            Continue Shopping
          </Link>
          <Link
            to="/account"
            className="h-11 px-6 rounded-lg border border-slate-300 text-slate-800 text-sm font-semibold inline-flex items-center hover:bg-[#F3F7FC]"
          >
            View My Orders
          </Link>
        </div>
      </div>
    </div>
  );
}
