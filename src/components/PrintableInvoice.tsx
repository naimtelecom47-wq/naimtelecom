import { Printer, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Order } from '../types';
import { formatBDT } from '../utils/commerce';

function formatPaymentLabel(method: Order['paymentMethod']): string {
  switch (method) {
    case 'cod':
      return 'Cash on Delivery';
    case 'bkash':
      return 'bKash (Manual TrxID)';
    case 'nagad':
      return 'Nagad (Manual TrxID)';
    case 'rocket':
      return 'Rocket (Manual TrxID)';
    case 'online':
      return 'Online Payment Gateway';
    default:
      return method;
  }
}

export function PrintableInvoice({
  order,
  onClose,
}: {
  order: Order;
  onClose: () => void;
}) {
  const { settings, t } = useStore();

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 flex items-start justify-center p-4 overflow-y-auto print:static print:inset-auto print:bg-white print:p-0 print:block"
      role="dialog"
      aria-modal="true"
      aria-label={`Invoice ${order.orderNumber}`}
    >
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 my-6 overflow-hidden print:my-0 print:max-w-none print:rounded-none print:border-0 print:shadow-none">
        {/* Toolbar hidden when printing */}
        <div className="px-5 py-3.5 bg-[#F3F7FC] border-b border-slate-200 flex items-center justify-between print:hidden">
          <p className="text-sm font-bold text-[#123B75]">
            Invoice Preview · <span className="font-mono">{order.orderNumber}</span>
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="h-9 px-4 rounded-lg bg-[#123B75] text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#0e2e5c] cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              {t.printInvoice}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice preview"
              className="h-9 w-9 rounded-lg text-slate-500 hover:bg-white hover:text-slate-900 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Body */}
        <div className="p-6 sm:p-8 text-slate-900 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <p
                className="text-2xl font-extrabold text-[#123B75] tracking-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                NAIM TELECOM
              </p>
              <p className="text-xs text-slate-600 mt-1">
                Electronics, Mobile Phones & Accessories · naimtelecom.com
              </p>
              {settings.storeAddress && (
                <p className="text-xs text-slate-500 mt-0.5">{settings.storeAddress}</p>
              )}
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                {settings.supportPhone} · {settings.supportEmail}
              </p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Order Receipt
              </p>
              <p className="font-mono text-lg font-bold text-[#123B75] mt-0.5">
                {order.orderNumber}
              </p>
              <p className="text-xs text-slate-600 mt-1">
                Date: {order.createdAtLabel || 'Recent'}
              </p>
              <p className="text-xs font-semibold text-slate-800 mt-0.5">
                Status: {order.status} · Payment: {order.paymentStatus}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">
                Billed & Shipped To
              </p>
              <p className="font-bold text-slate-900">{order.customerName}</p>
              <p className="text-slate-700 tabular-nums">{order.phone}</p>
              <p className="text-slate-600 mt-1">{order.fullAddress}</p>
              <p className="text-slate-600">
                {order.upazila}, {order.district}, {order.division}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">
                Payment Details
              </p>
              <p className="font-semibold text-slate-900">
                {formatPaymentLabel(order.paymentMethod)}
              </p>
              {order.paymentSenderPhone && (
                <p className="text-xs text-slate-700 mt-1 tabular-nums">
                  Sender Number: {order.paymentSenderPhone}
                </p>
              )}
              {order.paymentTrxId && (
                <p className="text-xs text-slate-700 mt-0.5">
                  TrxID: <span className="font-mono font-semibold">{order.paymentTrxId}</span>
                </p>
              )}
              {order.notes && (
                <p className="text-xs text-slate-500 mt-2">Note: {order.notes}</p>
              )}
            </div>
          </div>

          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F3F7FC] text-xs font-semibold text-slate-700 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-2.5">Item</th>
                  <th className="px-3 py-2.5 text-center">Qty</th>
                  <th className="px-3 py-2.5 text-right">Unit Price</th>
                  <th className="px-4 py-2.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {order.items.map((item, idx) => (
                  <tr key={`${item.productId}-${idx}`}>
                    <td className="px-4 py-2.5">
                      <p className="font-medium text-slate-900">{item.name}</p>
                      {(item.color || item.model) && (
                        <p className="text-xs text-slate-500">
                          {[item.color, item.model].filter(Boolean).join(' · ')}
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-center tabular-nums">{item.quantity}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {formatBDT(item.unitPrice)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-semibold tabular-nums">
                      {formatBDT(item.lineTotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end">
            <div className="w-full sm:w-64 space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium">{formatBDT(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery Charge</span>
                <span className="tabular-nums font-medium">
                  {order.deliveryCharge === 0 ? 'Free' : formatBDT(order.deliveryCharge)}
                </span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-[#123B75] pt-2 border-t border-slate-200">
                <span>Total (BDT)</span>
                <span className="tabular-nums">{formatBDT(order.total)}</span>
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-slate-500 border-t border-slate-100 pt-4">
            Thank you for shopping with NAIM TELECOM. Keep this order number ({order.orderNumber}) to track your delivery status online.
          </p>
        </div>
      </div>
    </div>
  );
}
