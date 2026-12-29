import React, { useEffect, useState } from 'react';
import { LogOut, ShieldCheck, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatBDT } from '../utils/commerce';

export function AccountPage() {
  const {
    authReady,
    user,
    isAdmin,
    userProfile,
    myOrders,
    signInWithGoogle,
    signOutUser,
    saveUserProfile,
  } = useStore();

  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [division, setDivision] = useState('');
  const [district, setDistrict] = useState('');
  const [upazila, setUpazila] = useState('');
  const [address, setAddress] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName ?? '');
      setPhone(userProfile.phone ?? '');
      setDivision(userProfile.division ?? '');
      setDistrict(userProfile.district ?? '');
      setUpazila(userProfile.upazila ?? '');
      setAddress(userProfile.address ?? '');
    }
  }, [userProfile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveUserProfile({ displayName, phone, division, district, upazila, address });
    } finally {
      setSaving(false);
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center text-sm text-slate-500">
        Loading account...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#F3F7FC] flex items-center justify-center mx-auto mb-4">
            <User className="w-7 h-7 text-[#123B75]" />
          </div>
          <h1 className="text-2xl font-bold text-[#123B75]">Sign in to NAIM TELECOM</h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Use Google sign-in to sync your wishlist, save your Bangladesh delivery address, track your orders, or open Store Admin Management.
          </p>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="mt-6 w-full h-12 rounded-lg bg-[#123B75] text-white text-sm font-bold hover:bg-[#0e2e5c] transition-colors cursor-pointer"
          >
            Continue with Google
          </button>
          <p className="mt-4 text-xs text-slate-500">
            Guest checkout is also available anytime with Cash on Delivery.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#123B75]">My Account</h1>
          <p className="mt-1 text-sm text-slate-600">{user.email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {isAdmin && (
            <Link
              to="/admin"
              className="h-10 px-4 rounded-lg bg-[#FF8C32] text-[#0F172A] text-sm font-bold inline-flex items-center gap-2 hover:bg-[#ff7d1a]"
            >
              <ShieldCheck className="w-4 h-4" /> Open Admin Panel
            </Link>
          )}
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="h-10 px-4 rounded-lg border border-slate-300 text-slate-700 text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#F3F7FC] cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={(e) => void handleSave(e)}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <h2 className="text-lg font-bold text-[#123B75]">Saved Delivery Profile</h2>
          <div>
            <label htmlFor="acc-name" className="block text-xs font-semibold text-slate-700 mb-1">
              Full Name
            </label>
            <input
              id="acc-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2878E5]"
            />
          </div>
          <div>
            <label htmlFor="acc-phone" className="block text-xs font-semibold text-slate-700 mb-1">
              Mobile Number
            </label>
            <input
              id="acc-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="017XXXXXXXX"
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2878E5]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="acc-div" className="block text-xs font-semibold text-slate-700 mb-1">
                Division
              </label>
              <input
                id="acc-div"
                type="text"
                value={division}
                onChange={(e) => setDivision(e.target.value)}
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2878E5]"
              />
            </div>
            <div>
              <label htmlFor="acc-dist" className="block text-xs font-semibold text-slate-700 mb-1">
                District
              </label>
              <input
                id="acc-dist"
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2878E5]"
              />
            </div>
          </div>
          <div>
            <label htmlFor="acc-up" className="block text-xs font-semibold text-slate-700 mb-1">
              Upazila / Area
            </label>
            <input
              id="acc-up"
              type="text"
              value={upazila}
              onChange={(e) => setUpazila(e.target.value)}
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2878E5]"
            />
          </div>
          <div>
            <label htmlFor="acc-addr" className="block text-xs font-semibold text-slate-700 mb-1">
              Full Address
            </label>
            <textarea
              id="acc-addr"
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full p-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2878E5]"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="h-11 px-5 rounded-lg bg-[#123B75] text-white text-sm font-semibold hover:bg-[#0e2e5c] disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>

        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-lg font-bold text-[#123B75] mb-4">Order History</h2>
          {myOrders.length === 0 ? (
            <div className="bg-[#F3F7FC] rounded-xl p-8 text-center">
              <p className="text-sm text-slate-600">You have not placed any orders yet.</p>
              <Link
                to="/products"
                className="mt-4 inline-flex h-10 px-5 rounded-lg bg-[#123B75] text-white text-xs font-semibold items-center"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {myOrders.map((order) => (
                <div key={order.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <Link
                      to={`/order/${order.id}`}
                      className="font-mono text-sm font-bold text-[#123B75] hover:underline"
                    >
                      {order.orderNumber}
                    </Link>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {order.createdAtLabel} · {order.items.length} item(s) · {order.status}
                    </p>
                  </div>
                  <span className="text-base font-bold text-slate-900 tabular-nums">
                    {formatBDT(order.total)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
