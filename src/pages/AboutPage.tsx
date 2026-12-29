import { Shield, Smartphone, Truck, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';

export function AboutPage() {
  return (
    <div className="bg-white">
      <section className="bg-[#123B75] text-white py-14 lg:py-20">
        <div className="max-w-[1100px] mx-auto px-4 lg:px-6">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">About Naim Telecom</h1>
          <p className="mt-4 text-base sm:text-lg text-blue-100 max-w-2xl leading-relaxed">
            A trusted electronics and mobile accessories store serving everyday smartphone users, students, and professionals across Bangladesh.
          </p>
        </div>
      </section>

      <section className="max-w-[1100px] mx-auto px-4 lg:px-6 py-14 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <div>
            <h2 className="text-2xl font-bold text-[#123B75]">Built for Reliable Everyday Tech</h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              At Naim Telecom (naimtelecom.com), we focus on practical, high-demand electronics: smartphones, GaN fast chargers, braided USB Type-C cables, wireless earbuds, portable Bluetooth speakers, power banks, smartwatches, protective covers, tempered glass, and computer accessories.
            </p>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              Our goal is straightforward shopping in Bangladeshi Taka (৳ BDT), transparent pricing, helpful WhatsApp support, and convenient Cash on Delivery nationwide.
            </p>
          </div>
          <div className="bg-[#F3F7FC] border border-slate-200 rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-[#123B75]">What We Focus On</h3>
            <ul className="space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-2.5">
                <Smartphone className="w-5 h-5 text-[#2878E5] shrink-0 mt-0.5" />
                <span>Curated smartphones and daily mobile accessories only.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Truck className="w-5 h-5 text-[#2878E5] shrink-0 mt-0.5" />
                <span>Clear inside Dhaka and outside Dhaka delivery charges.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Shield className="w-5 h-5 text-[#2878E5] shrink-0 mt-0.5" />
                <span>Cash on Delivery checkout built for Bangladesh customers.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Wrench className="w-5 h-5 text-[#2878E5] shrink-0 mt-0.5" />
                <span>Dedicated mobile servicing inquiry and repair coordination.</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#123B75]">Need help choosing a charger or accessory?</h2>
            <p className="text-sm text-slate-600 mt-1">
              Reach out to our customer support team before ordering.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/products"
              className="h-11 px-6 rounded-lg bg-[#123B75] text-white text-sm font-semibold inline-flex items-center hover:bg-[#0e2e5c]"
            >
              Explore Products
            </Link>
            <Link
              to="/contact"
              className="h-11 px-6 rounded-lg border border-slate-300 text-slate-800 text-sm font-semibold inline-flex items-center hover:bg-[#F3F7FC]"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
