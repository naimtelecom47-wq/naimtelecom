import React, { useMemo, useState } from 'react';
import { CheckCircle2, Lock, Truck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { BD_DIVISIONS } from '../data/bdLocations';
import type { PaymentMethod } from '../types';
import {
  calculateCartSummary,
  formatBDT,
  isValidBdPhone,
  normalizeBdPhone,
} from '../utils/commerce';

export function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, settings, userProfile, placeOrder } = useStore();

  const [customerName, setCustomerName] = useState(userProfile?.displayName ?? '');
  const [phone, setPhone] = useState(userProfile?.phone ?? '');
  const [division, setDivision] = useState(userProfile?.division || 'Dhaka');
  const [district, setDistrict] = useState(userProfile?.district || 'Dhaka');
  const [upazila, setUpazila] = useState(userProfile?.upazila || 'Mirpur');
  const [fullAddress, setFullAddress] = useState(userProfile?.address ?? '');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const selectedDivisionObj = useMemo(
    () => BD_DIVISIONS.find((d) => d.name === division) ?? BD_DIVISIONS[0],
    [division]
  );

  const selectedDistrictObj = useMemo(
    () =>
      selectedDivisionObj.districts.find((dist) => dist.name === district) ??
      selectedDivisionObj.districts[0],
    [selectedDivisionObj, district]
  );

  const summary = calculateCartSummary(cart, division, district, settings);

  const handleDivisionChange = (nextDivision: string) => {
    setDivision(nextDivision);
    const div = BD_DIVISIONS.find((d) => d.name === nextDivision);
    if (div && div.districts.length > 0) {
      setDistrict(div.districts[0].name);
      setUpazila(div.districts[0].upazilas[0] ?? '');
    }
  };

  const handleDistrictChange = (nextDistrict: string) => {
    setDistrict(nextDistrict);
    const dist = selectedDivisionObj.districts.find((d) => d.name === nextDistrict);
    if (dist && dist.upazilas.length > 0) {
      setUpazila(dist.upazilas[0]);
    }
  };

  const paymentOptions: {
    id: PaymentMethod;
    label: string;
    desc: string;
    active: boolean;
  }[] = [
    {
      id: 'cod',
      label: 'Cash on Delivery',
      desc: 'Pay in cash (৳ BDT) when your order is delivered.',
      active: true,
    },
    {
      id: 'bkash',
      label: 'bKash',
      desc: settings.bkashEnabled
        ? 'Mobile wallet payment enabled by store admin.'
        : 'Available after bKash merchant gateway integration.',
      active: Boolean(settings.bkashEnabled),
    },
    {
      id: 'nagad',
      label: 'Nagad',
      desc: settings.nagadEnabled
        ? 'Mobile wallet payment enabled by store admin.'
        : 'Available after Nagad merchant gateway integration.',
      active: Boolean(settings.nagadEnabled),
    },
    {
      id: 'rocket',
      label: 'Rocket',
      desc: settings.rocketEnabled
        ? 'Mobile banking payment enabled by store admin.'
        : 'Available after Rocket merchant gateway integration.',
      active: Boolean(settings.rocketEnabled),
    },
    {
      id: 'online',
      label: 'Online Payment Gateway',
      desc: settings.onlinePaymentsEnabled
        ? 'Cards & MFS online payment active.'
        : 'Available after SSLCommerz / online gateway integration.',
      active: Boolean(settings.onlinePaymentsEnabled),
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (customerName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidBdPhone(phone)) {
      setError('Please enter a valid 11-digit Bangladesh mobile number (e.g. 01712345678).');
      return;
    }
    if (fullAddress.trim().length < 5) {
      setError('Please provide your house, road, or area address.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await placeOrder({
        customerName,
        phone: normalizeBdPhone(phone),
        division,
        district,
        upazila,
        fullAddress,
        notes,
        paymentMethod,
      });
      navigate(`/order/${order.id}`);
    } catch {
      setError('We could not place your order right now. Please verify your details and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#123B75]">No items ready for checkout</h1>
        <p className="mt-2 text-sm text-slate-600">Add products to your cart before checking out.</p>
        <Link
          to="/products"
          className="mt-6 inline-flex h-11 px-6 rounded-lg bg-[#123B75] text-white text-sm font-semibold items-center"
        >
          Browse Electronics
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-10">
      <h1 className="text-2xl sm:text-3xl font-bold text-[#123B75] mb-2">Checkout</h1>
      <p className="text-sm text-slate-600 mb-8">
        Enter your Bangladesh delivery details to confirm your order in Bangladeshi Taka (৳ BDT).
      </p>

      <form onSubmit={(e) => void handleSubmit(e)} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Customer & Shipping Details */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#123B75]">Customer & Delivery Address</h2>

            {error && (
              <div role="alert" className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-800">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="chk-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Name *
                </label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter full name"
                  className="w-full h-11 px-3.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2878E5]"
                />
              </div>
              <div>
                <label htmlFor="chk-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Mobile Number (Bangladesh) *
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01712345678"
                  className="w-full h-11 px-3.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2878E5] tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="chk-division" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Division *
                </label>
                <select
                  id="chk-division"
                  value={division}
                  onChange={(e) => handleDivisionChange(e.target.value)}
                  className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#2878E5]"
                >
                  {BD_DIVISIONS.map((div) => (
                    <option key={div.name} value={div.name}>
                      {div.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="chk-district" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  District *
                </label>
                <select
                  id="chk-district"
                  value={district}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                  className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#2878E5]"
                >
                  {selectedDivisionObj.districts.map((dist) => (
                    <option key={dist.name} value={dist.name}>
                      {dist.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="chk-upazila" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Upazila / Thana *
                </label>
                <select
                  id="chk-upazila"
                  value={upazila}
                  onChange={(e) => setUpazila(e.target.value)}
                  className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#2878E5]"
                >
                  {selectedDistrictObj.upazilas.map((up) => (
                    <option key={up} value={up}>
                      {up}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="chk-address" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Address *
              </label>
              <textarea
                id="chk-address"
                required
                rows={3}
                value={fullAddress}
                onChange={(e) => setFullAddress(e.target.value)}
                placeholder="House no, road no, sector/block, landmark..."
                className="w-full p-3.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2878E5]"
              />
            </div>

            <div>
              <label htmlFor="chk-notes" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Order Notes (Optional)
              </label>
              <input
                id="chk-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any delivery instruction or preferred phone model note..."
                className="w-full h-11 px-3.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2878E5]"
              />
            </div>
          </div>

          {/* Payment Options */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <h2 className="text-lg font-bold text-[#123B75]">Payment Method</h2>
            <p className="text-xs text-slate-500">
              Online payment methods appear as active only after merchant gateway integration.
            </p>
            <div className="space-y-2.5 pt-2">
              {paymentOptions.map((opt) => (
                <label
                  key={opt.id}
                  className={`flex items-start gap-3 p-3.5 rounded-lg border transition-colors ${
                    !opt.active
                      ? 'border-slate-200 bg-slate-50 opacity-65 cursor-not-allowed'
                      : paymentMethod === opt.id
                      ? 'border-[#123B75] bg-[#F3F7FC] cursor-pointer'
                      : 'border-slate-200 hover:border-[#2878E5] cursor-pointer'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={opt.id}
                    disabled={!opt.active}
                    checked={paymentMethod === opt.id}
                    onChange={() => setPaymentMethod(opt.id)}
                    className="mt-1 text-[#123B75] focus:ring-[#2878E5]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900">{opt.label}</span>
                      <span className="text-xs text-slate-500">
                        {opt.active ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Active
                          </span>
                        ) : (
                          'Not integrated yet'
                        )}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">{opt.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <aside className="lg:col-span-5 bg-[#F3F7FC] border border-slate-200 rounded-xl p-6 space-y-5 lg:sticky lg:top-28">
          <h2 className="text-lg font-bold text-[#123B75]">Order Summary</h2>
          <div className="divide-y divide-slate-200 max-h-80 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div
                key={`${item.productId}-${item.color ?? ''}-${item.model ?? ''}`}
                className="py-3 flex items-start justify-between gap-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 line-clamp-1">{item.name}</p>
                  <p className="text-xs text-slate-500">
                    Qty: {item.quantity}
                    {item.color ? ` · ${item.color}` : ''}
                    {item.model ? ` · ${item.model}` : ''}
                  </p>
                </div>
                <span className="font-semibold text-[#123B75] tabular-nums shrink-0">
                  {formatBDT(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-200 pt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Subtotal</span>
              <span className="font-semibold tabular-nums">{formatBDT(summary.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#123B75]" />
                Delivery ({division === 'Dhaka' && district === 'Dhaka' ? 'Inside Dhaka' : 'Outside Dhaka'})
              </span>
              <span className="font-semibold tabular-nums">
                {summary.deliveryCharge === 0 ? 'Free' : formatBDT(summary.deliveryCharge)}
              </span>
            </div>
          </div>

          <div className="border-t border-slate-300 pt-4 flex items-baseline justify-between">
            <span className="text-base font-bold text-slate-900">Total Payable</span>
            <span className="text-2xl font-extrabold text-[#123B75] tabular-nums">
              {formatBDT(summary.total)}
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-12 rounded-lg bg-[#FF8C32] text-[#0F172A] text-sm font-bold hover:bg-[#ff7d1a] disabled:opacity-60 transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            {submitting ? 'Placing Order...' : `Confirm Order · ${formatBDT(summary.total)}`}
          </button>
          <p className="text-xs text-center text-slate-500">
            By placing your order you confirm your Bangladesh delivery address and phone number.
          </p>
        </aside>
      </form>
    </div>
  );
}
