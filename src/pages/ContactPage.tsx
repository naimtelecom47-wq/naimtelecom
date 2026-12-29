import React, { useState } from 'react';
import { Facebook, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsappUrl } from '../utils/commerce';

export function ContactPage() {
  const { settings, submitContactMessage } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const whatsappUrl = buildWhatsappUrl(
    settings.whatsappNumber,
    'Assalamu Alaikum Naim Telecom, I need assistance with an order or product.'
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2 || phone.trim().length < 6 || subject.trim().length < 2 || message.trim().length < 5) {
      setError('Please complete all required fields.');
      return;
    }
    setSubmitting(true);
    try {
      await submitContactMessage({ name, phone, email, subject, message });
      setSubmitted(true);
      setName('');
      setPhone('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setError('Could not send your message right now. Please try WhatsApp or phone.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#123B75]">Contact Us</h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Questions about orders, product compatibility, delivery charges, or mobile servicing? Get in touch.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#F3F7FC] border border-slate-200 rounded-xl p-6 space-y-5 text-sm">
            <h2 className="text-lg font-bold text-[#123B75]">Customer Support Details</h2>
            <p className="text-xs text-slate-500">
              Placeholder business contact details below can be edited anytime in Admin → Store Settings.
            </p>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#123B75] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">Support Phone</p>
                <p className="text-slate-600 tabular-nums">{settings.supportPhone}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#123B75] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">Business Email</p>
                <p className="text-slate-600">{settings.supportEmail}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#123B75] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">Store Location</p>
                <p className="text-slate-600">{settings.storeAddress}</p>
              </div>
            </div>

            <div className="pt-3 flex flex-wrap gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="h-11 px-5 rounded-lg bg-[#16A34A] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#15803D]"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp Support
              </a>
              {settings.facebookUrl && (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="h-11 px-5 rounded-lg bg-[#123B75] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#0e2e5c]"
                >
                  <Facebook className="w-4 h-4" /> Facebook Page
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <h2 className="text-lg font-bold text-[#123B75]">Send a Message</h2>

          {submitted && (
            <div className="mt-4 p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
              Your message has been sent. We will get back to you as soon as possible.
            </div>
          )}

          {error && (
            <div role="alert" className="mt-4 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-800">
              {error}
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cnt-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Name *
                </label>
                <input
                  id="cnt-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 px-3.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2878E5]"
                />
              </div>
              <div>
                <label htmlFor="cnt-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Mobile Number *
                </label>
                <input
                  id="cnt-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full h-11 px-3.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2878E5]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cnt-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email (Optional)
                </label>
                <input
                  id="cnt-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 px-3.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2878E5]"
                />
              </div>
              <div>
                <label htmlFor="cnt-subj" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Subject *
                </label>
                <input
                  id="cnt-subj"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Order inquiry / Product question"
                  className="w-full h-11 px-3.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2878E5]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="cnt-msg" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Message *
              </label>
              <textarea
                id="cnt-msg"
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-3.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2878E5]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="h-12 px-7 rounded-lg bg-[#123B75] text-white text-sm font-bold hover:bg-[#0e2e5c] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
