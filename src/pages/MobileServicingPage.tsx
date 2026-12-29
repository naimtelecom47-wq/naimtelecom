import React, { useState } from 'react';
import { Battery, Cpu, MessageCircle, Phone, Plug, Smartphone, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { SERVICING_ITEMS } from '../data/seedCatalog';
import { buildWhatsappUrl, isValidBdPhone } from '../utils/commerce';

function ServiceIcon({ kind }: { kind: string }) {
  const cls = 'w-6 h-6 text-[#123B75]';
  switch (kind) {
    case 'smartphone':
      return <Smartphone className={cls} strokeWidth={1.75} />;
    case 'battery':
      return <Battery className={cls} strokeWidth={1.75} />;
    case 'plug':
      return <Plug className={cls} strokeWidth={1.75} />;
    case 'cpu':
      return <Cpu className={cls} strokeWidth={1.75} />;
    default:
      return <Wrench className={cls} strokeWidth={1.75} />;
  }
}

export function MobileServicingPage() {
  const { settings, submitServiceInquiry } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [deviceModel, setDeviceModel] = useState('');
  const [serviceType, setServiceType] = useState(SERVICING_ITEMS[0].title);
  const [issueDetails, setIssueDetails] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const whatsappUrl = buildWhatsappUrl(
    settings.whatsappNumber,
    `Assalamu Alaikum Naim Telecom, I would like a mobile servicing inquiry for ${serviceType}${deviceModel ? ` (${deviceModel})` : ''}.`
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidBdPhone(phone) && phone.trim().length < 6) {
      setError('Please enter a valid Bangladesh phone number (e.g. 017XXXXXXXX).');
      return;
    }
    if (deviceModel.trim().length < 2) {
      setError('Please enter your phone brand and model.');
      return;
    }
    if (issueDetails.trim().length < 5) {
      setError('Please briefly describe the issue.');
      return;
    }
    setSubmitting(true);
    try {
      await submitServiceInquiry({
        name,
        phone,
        deviceModel,
        serviceType,
        issueDetails,
      });
      setSubmitted(true);
      setName('');
      setPhone('');
      setDeviceModel('');
      setIssueDetails('');
    } catch {
      setError('Could not submit your request right now. Please contact us via phone or WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Hero Banner */}
      <section className="bg-[#123B75] text-white py-14 lg:py-20">
        <div className="max-w-[1360px] mx-auto px-4 lg:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Mobile Servicing & Repair Center
            </h1>
            <p className="mt-3 text-base text-blue-100 max-w-2xl leading-relaxed">
              Practical troubleshooting and hardware repair support for smartphones in Bangladesh. Speak with our team to check part availability and estimated costs before any repair begins.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#service-inquiry-form"
                className="h-12 px-6 rounded-lg bg-[#FF8C32] text-[#0F172A] text-sm font-bold inline-flex items-center gap-2 hover:bg-[#ff7d1a] transition-colors"
              >
                <Phone className="w-4 h-4" /> Contact for Service
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="h-12 px-6 rounded-lg bg-[#16A34A] text-white text-sm font-bold inline-flex items-center gap-2 hover:bg-[#15803D] transition-colors"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp Inquiry
              </a>
            </div>
          </div>
          <div className="lg:col-span-5 bg-white/10 border border-white/20 rounded-2xl p-6 text-sm text-blue-50 space-y-2.5">
            <h2 className="text-base font-bold text-white">Before You Drop Off Your Device</h2>
            <p>• Back up personal photos, chats, and contacts whenever possible.</p>
            <p>• Share your exact brand and model so we can check component availability.</p>
            <p>• Repair estimates and turnaround depend on the specific model and inspection results.</p>
            <p className="text-xs text-blue-200 pt-2 border-t border-white/15">
              Service hotline: <span className="tabular-nums">{settings.supportPhone}</span>
            </p>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="max-w-[1360px] mx-auto px-4 lg:px-6 py-14">
        <h2 className="text-2xl font-bold text-[#123B75] mb-6">Available Repair Services</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {SERVICING_ITEMS.map((service) => (
            <div
              key={service.id}
              className="bg-[#F3F7FC] border border-slate-200 rounded-xl p-6 flex flex-col"
            >
              <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center mb-4">
                <ServiceIcon kind={service.icon} />
              </div>
              <h3 className="text-lg font-bold text-slate-900">{service.title}</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed flex-1">
                {service.summary}
              </p>
              <p className="mt-4 text-xs text-slate-500 pt-3 border-t border-slate-200/80">
                {service.turnaround}
              </p>
              <a
                href="#service-inquiry-form"
                onClick={() => setServiceType(service.title)}
                className="mt-3 text-sm font-semibold text-[#2878E5] hover:text-[#123B75]"
              >
                Request this service →
              </a>
            </div>
          ))}
          <div className="bg-[#123B75] text-white rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center mb-4">
                <MessageCircle className="w-6 h-6 text-[#FF8C32]" strokeWidth={1.75} />
              </div>
              <h3 className="text-lg font-bold">Not Sure What’s Wrong?</h3>
              <p className="mt-2 text-sm text-blue-100 leading-relaxed">
                Send a quick message or photo of the issue on WhatsApp and we will guide you on inspection and next steps.
              </p>
            </div>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-5 h-10 px-4 rounded-lg bg-[#16A34A] text-white text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-[#15803D] transition-colors"
            >
              <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* Inquiry Form */}
      <section id="service-inquiry-form" className="bg-[#F3F7FC] border-t border-slate-200 py-14">
        <div className="max-w-3xl mx-auto px-4 lg:px-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-[#123B75]">Request a Service Quote</h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Send your phone model and issue details. Our team will reply with inspection details and estimated availability.
            </p>

            {submitted && (
              <div className="mt-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
                Thank you. Your mobile servicing inquiry has been received. You can also message us directly on{' '}
                <a href={whatsappUrl} target="_blank" rel="noreferrer" className="font-semibold underline">
                  WhatsApp
                </a>{' '}
                for a faster reply.
              </div>
            )}

            {error && (
              <div role="alert" className="mt-5 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-800">
                {error}
              </div>
            )}

            <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="srv-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="srv-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Tariqul Islam"
                    className="w-full h-11 px-3.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2878E5]"
                  />
                </div>
                <div>
                  <label htmlFor="srv-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Mobile Number
                  </label>
                  <input
                    id="srv-phone"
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
                  <label htmlFor="srv-model" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Phone Brand & Model
                  </label>
                  <input
                    id="srv-model"
                    type="text"
                    required
                    value={deviceModel}
                    onChange={(e) => setDeviceModel(e.target.value)}
                    placeholder="e.g. Samsung Galaxy A54"
                    className="w-full h-11 px-3.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2878E5]"
                  />
                </div>
                <div>
                  <label htmlFor="srv-type" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Service Needed
                  </label>
                  <select
                    id="srv-type"
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    className="w-full h-11 px-3.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#2878E5]"
                  >
                    {SERVICING_ITEMS.map((item) => (
                      <option key={item.id} value={item.title}>
                        {item.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="srv-details" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Describe the Issue
                </label>
                <textarea
                  id="srv-details"
                  required
                  rows={4}
                  value={issueDetails}
                  onChange={(e) => setIssueDetails(e.target.value)}
                  placeholder="Tell us what happened (e.g., cracked screen, not charging properly, fast battery drain)..."
                  className="w-full p-3.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2878E5]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-12 px-7 rounded-lg bg-[#123B75] text-white text-sm font-bold hover:bg-[#0e2e5c] disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Submitting...' : 'Submit Service Inquiry'}
                </button>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="h-12 px-6 rounded-lg border border-slate-300 text-slate-800 text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#F3F7FC]"
                >
                  <MessageCircle className="w-4 h-4 text-[#16A34A]" /> Ask on WhatsApp
                </a>
                <Link to="/contact" className="text-sm text-[#2878E5] font-medium hover:underline ml-auto">
                  More contact options
                </Link>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
