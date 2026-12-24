import { CheckCircle2, MessageCircle, Printer, RotateCcw, Trash2, X } from 'lucide-react';
import type { Bill } from '../../types/pos';

interface BillDetailModalProps {
  bill: Bill | null;
  onClose: () => void;
  onMarkPaid?: (billId: string) => void;
  onReturn?: (billId: string) => void;
  onDelete?: (billId: string) => void;
}

export function BillDetailModal({
  bill,
  onClose,
  onMarkPaid,
  onReturn,
  onDelete,
}: BillDetailModalProps) {
  if (!bill) return null;

  const formattedDate = new Date(bill.createdAt).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const handleWhatsApp = () => {
    const itemsText = bill.items
      .map((i) => `• ${i.productName} (${i.qty} x ₹${i.price}) = ₹${i.total}`)
      .join('\n');
    const msg =
      `*SSGM Farmer Technique & Solutions*\n` +
      `Distributor: ${bill.distributorName}\n` +
      `Invoice: ${bill.invoiceNo}\n` +
      `Date: ${formattedDate}\n` +
      `Farmer: ${bill.customerName} (${bill.crop}, ${bill.landAcres} acres)\n\n` +
      `${itemsText}\n\n` +
      `Subtotal: ₹${bill.subtotal}\n` +
      (bill.discount > 0 ? `Discount: -₹${bill.discount}\n` : '') +
      `*Total: ₹${bill.total}*\n` +
      `Paid: ₹${bill.paidAmount} | Due: ₹${bill.dueAmount}\n` +
      `Status: ${bill.paymentStatus} (${bill.paymentMode})\n\n` +
      `Thank you for choosing SSGM Farmer Technique & Solutions!`;

    const phone = bill.customerMobile.replace(/\D/g, '');
    const waPhone = phone.length === 10 ? `91${phone}` : phone;
    window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-emerald-500/30 bg-[#0d1f15] text-stone-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-emerald-900/60 px-5 py-4">
          <div>
            <p className="text-[11px] font-bold tracking-wider text-emerald-400 uppercase">
              SSGM Farmer Technique &amp; Solutions
            </p>
            <h3 className="text-lg font-extrabold text-white">Bill Detail</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-400 transition hover:bg-emerald-900/50 hover:text-white"
            aria-label="Close bill detail"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-5 text-sm">
          <div className="rounded-xl border border-emerald-800/60 bg-[#09160f] p-4">
            <p className="text-center text-base font-extrabold text-emerald-400">
              {bill.distributorName}
            </p>
            <div className="mt-3 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-stone-400">Bill No</span>
                <span className="font-bold text-white">{bill.invoiceNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-400">Date</span>
                <span className="text-stone-200">{formattedDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-400">Customer</span>
                <span className="font-semibold text-white">{bill.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-400">Mobile</span>
                <span className="text-stone-200">{bill.customerMobile}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-400">Crop &amp; Land</span>
                <span className="text-stone-200">
                  {bill.crop} • {bill.landAcres} acres
                </span>
              </div>
              {(bill.village || bill.district) && (
                <div className="flex justify-between">
                  <span className="text-stone-400">Location</span>
                  <span className="text-stone-200">
                    {[bill.village, bill.taluka, bill.district].filter(Boolean).join(', ')}
                  </span>
                </div>
              )}
            </div>

            <div className="my-3 border-t border-dashed border-emerald-800" />

            <div className="space-y-1.5 text-xs">
              {bill.items.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between gap-2">
                  <span className="text-stone-200">
                    {item.productName}{' '}
                    <span className="text-stone-400">
                      ({item.qty} × ₹{item.price})
                    </span>
                  </span>
                  <span className="font-bold text-white">₹{item.total.toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>

            <div className="my-3 border-t border-dashed border-emerald-800" />

            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-stone-400">
                <span>Subtotal</span>
                <span>₹{bill.subtotal.toLocaleString('en-IN')}</span>
              </div>
              {bill.discount > 0 && (
                <div className="flex justify-between text-amber-300">
                  <span>Discount</span>
                  <span>-₹{bill.discount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between pt-1 text-base font-extrabold text-emerald-400">
                <span>Total</span>
                <span>₹{bill.total.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-stone-300">
                <span>Payment ({bill.paymentMode})</span>
                <span className="font-bold">
                  {bill.paymentStatus}
                  {bill.dueAmount > 0 ? ` • Due ₹${bill.dueAmount.toLocaleString('en-IN')}` : ''}
                </span>
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={onClose}
              className="rounded-xl border border-emerald-800 bg-[#0a1810] py-2.5 text-xs font-bold text-stone-300 transition hover:bg-emerald-900/40"
            >
              Close
            </button>
            <button
              onClick={handleWhatsApp}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-500"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-700 bg-emerald-950 py-2.5 text-xs font-bold text-emerald-200 transition hover:bg-emerald-900"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>
          </div>

          {/* Status / Management Actions */}
          {(onMarkPaid || onReturn || onDelete) && (
            <div className="flex flex-wrap gap-2">
              {onMarkPaid && bill.dueAmount > 0 && bill.paymentStatus !== 'Returned' && (
                <button
                  onClick={() => {
                    onMarkPaid(bill.id);
                    onClose();
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-500/20 px-3 py-2 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/30"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Mark Fully Paid
                </button>
              )}
              {onReturn && bill.paymentStatus !== 'Returned' && (
                <button
                  onClick={() => {
                    onReturn(bill.id);
                    onClose();
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-500/15 px-3 py-2 text-xs font-bold text-amber-300 transition hover:bg-amber-500/25"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Return
                </button>
              )}
              {onDelete && (
                <button
                  onClick={() => {
                    onDelete(bill.id);
                    onClose();
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-300 transition hover:bg-rose-500/25"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
