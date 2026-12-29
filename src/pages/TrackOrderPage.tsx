import React, { useState } from 'react';
import {
  CheckCircle2,
  Package,
  Search,
  ShieldCheck,
  Truck,
  XCircle,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import type { OrderStatus, OrderTrackingRecord } from '../types';
import {
  formatBDT,
  isValidBdPhone,
  normalizeBdPhone,
  normalizeOrderNumber,
} from '../utils/commerce';

const TRACK_STEPS: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
];

function paymentMethodText(method: OrderTrackingRecord['paymentMethod']): string {
  switch (method) {
    case 'cod':
      return 'Cash on Delivery';
    case 'bkash':
      return 'bKash';
    case 'nagad':
      return 'Nagad';
    case 'rocket':
      return 'Rocket';
    case 'online':
      return 'Online Payment';
    default:
      return method;
  }
}

export function TrackOrderPage() {
  const [searchParams] = useSearchParams();
  const { trackOrder, t } = useStore();

  const [orderNumber, setOrderNumber] = useState(searchParams.get('order') ?? '');
  const [phone, setPhone] = useState(searchParams.get('phone') ?? '');
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [result, setResult] = useState<OrderTrackingRecord | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotFound(false);
    setResult(null);

    const cleanOrder = normalizeOrderNumber(orderNumber);
    if (cleanOrder.length < 5) {
      setError('Please enter your full order number (for example: NT-261226-1234).');
      return;
    }
    if (!isValidBdPhone(phone)) {
      setError('Please enter the 11-digit Bangladesh mobile number used on the order.');
      return;
    }

    setSearching(true);
    try {
      const record = await trackOrder(cleanOrder, normalizeBdPhone(phone));
      if (!record) {
        setNotFound(true);
      } else {
        setResult(record);
      }
    } catch {
      setError('Could not look up that order right now. Please try again.');
    } finally {
      setSearching(false);
    }
  };

  const activeStepIndex = result ? TRACK_STEPS.indexOf(result.status) : -1;

  return (
    <div className="max-w-3xl mx-auto px-4 lg:px-6 py-12 space-y-8">
      <div>
        <nav aria-label="Breadcrumb" className="text-xs text-slate-500 mb-3 flex items-center gap-2">
          <Link to="/" className="hover:text-[#123B75]">{t.nav.home}</Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-800 font-medium">{t.trackOrder}</span>
        </nav>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#123B75] tracking-tight">
          {t.trackOrder}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Enter your order number and the mobile number used during checkout to check live delivery progress. Your street address, phone, and email are never shown publicly.
        </p>
      </div>

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="bg-[#F3F7FC] border border-slate-200 rounded-2xl p-6 space-y-4"
      >
        {error && (
          <div role="alert" className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-800">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="track-order-number" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Order Number *
            </label>
            <input
              id="track-order-number"
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="NT-261226-1234"
              className="w-full h-11 px-3.5 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#2878E5]"
            />
          </div>
          <div>
            <label htmlFor="track-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Mobile Number (BD) *
            </label>
            <input
              id="track-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01712345678"
              className="w-full h-11 px-3.5 text-sm bg-white border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:border-[#2878E5]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={searching}
          className="h-11 px-6 rounded-lg bg-[#123B75] text-white text-sm font-bold inline-flex items-center gap-2 hover:bg-[#0e2e5c] disabled:opacity-60 transition-colors cursor-pointer"
        >
          <Search className="w-4 h-4" />
          {searching ? 'Checking...' : 'Check Order Status'}
        </button>
      </form>

      {notFound && (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <Package className="w-10 h-10 text-slate-300 mx-auto mb-3" strokeWidth={1.5} />
          <h2 className="text-lg font-bold text-[#123B75]">No matching order found</h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
            Double-check both your order number (NT-...) and your 11-digit mobile number. If you need help, reach out via our Contact page or WhatsApp.
          </p>
          <Link
            to="/contact"
            className="mt-5 inline-flex h-10 px-5 rounded-lg border border-slate-300 text-slate-800 text-xs font-semibold items-center hover:bg-[#F3F7FC]"
          >
            Contact Support
          </Link>
        </div>
      )}

      {result && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Order Reference
              </p>
              <h2 className="font-mono text-2xl font-extrabold text-[#123B75] mt-0.5">
                {result.orderNumber}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Placed: {result.createdAtLabel || 'Recent'} · Destination: {result.district}, {result.division}
              </p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-semibold text-slate-500">Current Status</p>
              <p className="mt-0.5 text-lg font-bold text-[#123B75] inline-flex items-center gap-1.5">
                {result.status === 'Cancelled' ? (
                  <XCircle className="w-5 h-5 text-rose-600" />
                ) : result.status === 'Delivered' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                ) : (
                  <Truck className="w-5 h-5 text-[#2878E5]" />
                )}
                {result.status}
              </p>
            </div>
          </div>

          {result.status !== 'Cancelled' ? (
            <div className="grid grid-cols-5 gap-2">
              {TRACK_STEPS.map((step, idx) => {
                const done = activeStepIndex >= idx;
                const current = activeStepIndex === idx;
                return (
                  <div key={step} className="flex flex-col items-center text-center gap-2">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border transition-colors ${
                        current
                          ? 'bg-[#FF8C32] border-[#FF8C32] text-[#0F172A]'
                          : done
                          ? 'bg-[#123B75] border-[#123B75] text-white'
                          : 'bg-slate-100 border-slate-200 text-slate-400'
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <span
                      className={`text-[11px] sm:text-xs font-medium leading-tight ${
                        done ? 'text-[#123B75] font-semibold' : 'text-slate-400'
                      }`}
                    >
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
              This order was cancelled. Contact Naim Telecom support if you believe this is a mistake.
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-[#F3F7FC] rounded-xl p-4 text-sm">
            <div>
              <p className="text-xs text-slate-500">Items</p>
              <p className="font-bold text-slate-900 tabular-nums mt-0.5">
                {result.itemCount} {result.itemCount === 1 ? 'item' : 'items'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Payment</p>
              <p className="font-bold text-slate-900 mt-0.5">
                {paymentMethodText(result.paymentMethod)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Payment Status</p>
              <p className="font-bold text-[#123B75] mt-0.5">{result.paymentStatus}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Total (BDT)</p>
              <p className="font-extrabold text-[#123B75] tabular-nums mt-0.5">
                {formatBDT(result.total)}
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-500 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            For privacy, full street address, customer name, and phone number are hidden on public tracking. Sign in on My Account for complete receipts.
          </p>
        </section>
      )}
    </div>
  );
}
