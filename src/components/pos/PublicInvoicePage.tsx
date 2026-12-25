import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { FileDown, Image as ImageIcon, Printer, Sprout } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { Bill, BillItem, PaymentMode, PaymentStatus } from '../../types/pos';

function numberToIndianWords(num: number): string {
  const n = Math.round(Math.max(0, num));
  if (n === 0) return 'ZERO RUPEES ONLY';
  const ones = [
    '', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE',
    'TEN', 'ELEVEN', 'TWELVE', 'THIRTEEN', 'FOURTEEN', 'FIFTEEN', 'SIXTEEN',
    'SEVENTEEN', 'EIGHTEEN', 'NINETEEN',
  ];
  const tens = ['', '', 'TWENTY', 'THIRTY', 'FORTY', 'FIFTY', 'SIXTY', 'SEVENTY', 'EIGHTY', 'NINETY'];
  const twoDigits = (x: number) =>
    x < 20 ? ones[x] : `${tens[Math.floor(x / 10)]}${x % 10 ? ` ${ones[x % 10]}` : ''}`;
  const threeDigits = (x: number) =>
    x < 100 ? twoDigits(x) : `${ones[Math.floor(x / 100)]} HUNDRED${x % 100 ? ` ${twoDigits(x % 100)}` : ''}`;

  const parts: string[] = [];
  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const rest = n % 1000;
  if (crore) parts.push(`${twoDigits(crore)} CRORE`);
  if (lakh) parts.push(`${twoDigits(lakh)} LAKH`);
  if (thousand) parts.push(`${twoDigits(thousand)} THOUSAND`);
  if (rest) parts.push(threeDigits(rest));
  return `RUPEES ${parts.join(' ')} ONLY`;
}

export function PublicInvoicePage({ invoiceNo }: { invoiceNo: string }) {
  const [bill, setBill] = useState<Bill | null>(null);
  const [loading, setLoading] = useState(true);
  const invoiceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void supabase
      .from('ssgm_bills')
      .select('*')
      .eq('invoice_no', invoiceNo)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setBill({
            id: String(data.id),
            invoiceNo: String(data.invoice_no),
            distributorId: String(data.distributor_id),
            distributorName: String(data.distributor_name),
            createdAt: String(data.created_at),
            customerName: String(data.customer_name),
            customerMobile: String(data.customer_mobile),
            landAcres: Number(data.land_acres ?? 1),
            crop: String(data.crop ?? ''),
            district: String(data.district ?? ''),
            taluka: String(data.taluka ?? ''),
            village: String(data.village ?? ''),
            items: (Array.isArray(data.items) ? data.items : []) as BillItem[],
            subtotal: Number(data.subtotal ?? 0),
            discount: Number(data.discount ?? 0),
            total: Number(data.total ?? 0),
            paidAmount: Number(data.paid_amount ?? 0),
            dueAmount: Number(data.due_amount ?? 0),
            paymentMode: (data.payment_mode as PaymentMode) ?? 'Cash',
            paymentStatus: (data.payment_status as PaymentStatus) ?? 'Paid',
          });
        }
        setLoading(false);
      });
  }, [invoiceNo]);

  const downloadFile = async (format: 'png' | 'pdf') => {
    if (!invoiceRef.current || !bill) return;
    const pngDataUrl = await toPng(invoiceRef.current, {
      pixelRatio: 2,
      backgroundColor: '#ffffff',
    });
    const baseName = `SSGM-Invoice-${bill.invoiceNo}`;
    if (format === 'png') {
      const a = document.createElement('a');
      a.href = pngDataUrl;
      a.download = `${baseName}.png`;
      a.click();
    } else {
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const props = pdf.getImageProperties(pngDataUrl);
      const w = pdf.internal.pageSize.getWidth() - 20;
      const h = (props.height * w) / props.width;
      pdf.addImage(pngDataUrl, 'PNG', 10, 10, w, h);
      pdf.save(`${baseName}.pdf`);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-100">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-700 border-t-transparent" />
      </div>
    );
  }

  if (!bill) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-100 p-6 text-center">
        <h1 className="text-xl font-bold text-neutral-900">Invoice Not Found</h1>
        <p className="mt-1 text-sm text-neutral-500">Invoice #{invoiceNo} could not be located.</p>
      </div>
    );
  }

  const invoiceDate = new Date(bill.createdAt).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen bg-neutral-100 px-3 py-6 sm:px-6">
      <div className="mx-auto mb-4 flex max-w-2xl flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-3 shadow-xs">
        <span className="text-xs font-bold text-neutral-700">Invoice #{bill.invoiceNo}</span>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => void downloadFile('png')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Download Image
          </button>
          <button
            onClick={() => void downloadFile('pdf')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-bold text-white"
          >
            <FileDown className="h-3.5 w-3.5" />
            Download PDF
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-bold text-neutral-800"
          >
            <Printer className="h-3.5 w-3.5" />
            Print
          </button>
        </div>
      </div>

      <div
        ref={invoiceRef}
        id="ssgm-printable-invoice"
        className="mx-auto max-w-2xl rounded-lg border border-neutral-200 bg-white p-6 text-neutral-900 shadow-sm sm:p-8"
      >
        <div className="flex items-center gap-3 border-b border-neutral-300 pb-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-900 text-amber-300">
            <Sprout className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-emerald-950 sm:text-xl">
              SSGM FARMER TECHNIQUE &amp; SOLUTIONS
            </h1>
            <p className="text-[11px] font-medium text-neutral-500">
              Bio-Organic Crop Nutrition &amp; Protection • Official Farmer Invoice
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 text-xs sm:grid-cols-2">
          <div className="space-y-0.5">
            <p className="font-bold text-neutral-500">Bill To</p>
            <p className="text-sm font-bold text-neutral-950">{bill.customerName}</p>
            <p className="text-neutral-700">Mobile: {bill.customerMobile}</p>
            <p className="text-neutral-700">
              Crop: {bill.crop} ({bill.landAcres} acres)
            </p>
            {(bill.village || bill.taluka || bill.district) && (
              <p className="text-neutral-600">
                {[bill.village, bill.taluka, bill.district].filter(Boolean).join(', ')}
              </p>
            )}
          </div>
          <div className="space-y-1 sm:text-right">
            <p>
              <span className="text-neutral-500">Invoice Date: </span>
              <span className="font-semibold text-neutral-900">{invoiceDate}</span>
            </p>
            <p>
              <span className="text-neutral-500">Status: </span>
              <span className="font-bold text-neutral-950">{bill.paymentStatus}</span>
            </p>
            <p>
              <span className="text-neutral-500">Payment Mode: </span>
              <span className="font-semibold text-neutral-900">{bill.paymentMode}</span>
            </p>
          </div>
        </div>

        <h2 className="my-6 text-center text-lg font-extrabold text-neutral-950">
          Invoice # {bill.invoiceNo}
        </h2>

        <table className="w-full border-t border-b border-neutral-300 text-left text-xs">
          <thead>
            <tr className="border-b border-neutral-300 bg-neutral-50 text-neutral-700">
              <th className="py-2.5 pr-3 font-bold">Description</th>
              <th className="px-3 py-2.5 text-right font-bold">Qty</th>
              <th className="px-3 py-2.5 text-right font-bold">Unit Price (MRP)</th>
              <th className="py-2.5 pl-3 text-right font-bold">Subtotal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {bill.items.map((item, idx) => (
              <tr key={idx}>
                <td className="py-2.5 pr-3 font-medium text-neutral-900">
                  {item.productName} <span className="text-[11px] text-neutral-500">({item.unit})</span>
                </td>
                <td className="px-3 py-2.5 text-right">{item.qty}</td>
                <td className="px-3 py-2.5 text-right">₹{item.mrp.toFixed(2)}</td>
                <td className="py-2.5 pl-3 text-right font-semibold">₹{item.total.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="mt-3 border-b border-neutral-200 pb-3 text-[11px] font-medium text-neutral-500 uppercase">
          {numberToIndianWords(bill.total)}
        </p>

        <div className="mt-4 flex justify-end">
          <div className="w-full max-w-xs space-y-1 text-right text-xs">
            <div className="flex justify-between text-neutral-600">
              <span>Subtotal:</span>
              <span>₹{bill.subtotal.toFixed(2)}</span>
            </div>
            {bill.discount > 0 && (
              <div className="flex justify-between text-neutral-600">
                <span>Discount:</span>
                <span>-₹{bill.discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-neutral-200 pt-1.5 text-sm font-extrabold text-neutral-950">
              <span>Total:</span>
              <span>₹{bill.total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[11px] text-neutral-600">
              <span>Paid:</span>
              <span>₹{bill.paidAmount.toFixed(2)}</span>
            </div>
            {bill.dueAmount > 0 && (
              <div className="flex justify-between text-[11px] font-bold text-rose-700">
                <span>Balance Due:</span>
                <span>₹{bill.dueAmount.toFixed(2)}</span>
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 grid gap-4 border-t border-neutral-300 pt-4 text-[11px] text-neutral-600 sm:grid-cols-2">
          <div>
            <p className="font-bold text-neutral-900">SSGM Farmer Technique &amp; Solutions</p>
            <p>Issued By: {bill.distributorName}</p>
          </div>
          <div className="sm:text-right">
            <p>Payment Mode: {bill.paymentMode}</p>
            <p>Status: {bill.paymentStatus}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
