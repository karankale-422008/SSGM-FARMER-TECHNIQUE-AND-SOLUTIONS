import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import {
  CheckCircle2,
  FileDown,
  Image as ImageIcon,
  Printer,
  RotateCcw,
  Sprout,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useAppStore } from '../../context/AppStoreContext';
import type { Bill } from '../../types/pos';

interface BillDetailModalProps {
  bill: Bill | null;
  autoSendOnOpen?: boolean;
  onClose: () => void;
  onMarkPaid?: (billId: string) => void;
  onReturn?: (billId: string) => void;
  onDelete?: (billId: string) => void;
}

function numberToIndianWords(num: number): string {
  const n = Math.round(Math.max(0, num));
  if (n === 0) return 'ZERO RUPEES ONLY';

  const ones = [
    '',
    'ONE',
    'TWO',
    'THREE',
    'FOUR',
    'FIVE',
    'SIX',
    'SEVEN',
    'EIGHT',
    'NINE',
    'TEN',
    'ELEVEN',
    'TWELVE',
    'THIRTEEN',
    'FOURTEEN',
    'FIFTEEN',
    'SIXTEEN',
    'SEVENTEEN',
    'EIGHTEEN',
    'NINETEEN',
  ];
  const tens = ['', '', 'TWENTY', 'THIRTY', 'FORTY', 'FIFTY', 'SIXTY', 'SEVENTY', 'EIGHTY', 'NINETY'];

  const twoDigits = (x: number): string => {
    if (x < 20) return ones[x];
    return `${tens[Math.floor(x / 10)]}${x % 10 ? ` ${ones[x % 10]}` : ''}`;
  };

  const threeDigits = (x: number): string => {
    if (x < 100) return twoDigits(x);
    const rem = x % 100;
    return `${ones[Math.floor(x / 100)]} HUNDRED${rem ? ` ${twoDigits(rem)}` : ''}`;
  };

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

export function BillDetailModal({
  bill,
  autoSendOnOpen = false,
  onClose,
  onMarkPaid,
  onReturn,
  onDelete,
}: BillDetailModalProps) {
  const { distributors } = useAppStore();
  const invoiceRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState<'png' | 'pdf' | null>(null);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const autoSentBillIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!bill || !autoSendOnOpen) return;
    if (autoSentBillIdRef.current === bill.id) return;
    autoSentBillIdRef.current = bill.id;

    // Wait a tick for #ssgm-printable-invoice DOM to render, then auto-send PDF
    const timer = setTimeout(() => {
      void handleShareInvoiceFile('pdf', true);
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bill?.id, autoSendOnOpen]);

  if (!bill) return null;

  const distributor = distributors.find((d) => d.id === bill.distributorId);

  const invoiceDate = new Date(bill.createdAt).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  const amountInWords = numberToIndianWords(bill.total);

  const getFarmerWhatsAppUrl = () => {
    let digits = bill.customerMobile.replace(/\D/g, '');
    if (digits.length === 11 && digits.startsWith('0')) {
      digits = digits.slice(1);
    }
    if (digits.length === 10) {
      digits = `91${digits}`;
    }
    return `https://api.whatsapp.com/send?phone=${digits}`;
  };

  const triggerDownload = (url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShareInvoiceFile = async (format: 'png' | 'pdf', isAuto = false) => {
    if (!invoiceRef.current) return;
    setExporting(format);
    setShareNote(isAuto ? `Sending invoice PDF to ${bill.customerName}'s WhatsApp...` : null);

    const waUrl = getFarmerWhatsAppUrl();

    try {
      const pngDataUrl = await toPng(invoiceRef.current, {
        pixelRatio: 2,
        backgroundColor: '#ffffff',
      });

      const baseName = `SSGM-Invoice-${bill.invoiceNo}`;

      if (format === 'png') {
        try {
          const res = await fetch(pngDataUrl);
          const blob = await res.blob();
          if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          }
        } catch {
          // ignore clipboard permission errors
        }
        triggerDownload(pngDataUrl, `${baseName}.png`);
        setShareNote(
          `${baseName}.png copied & downloaded! Press Ctrl+V (or attach) in ${bill.customerName}'s WhatsApp chat.`
        );
      } else {
        const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
        const imgProps = pdf.getImageProperties(pngDataUrl);
        const pageWidth = pdf.internal.pageSize.getWidth();
        const margin = 10;
        const renderWidth = pageWidth - margin * 2;
        const renderHeight = (imgProps.height * renderWidth) / imgProps.width;
        pdf.addImage(pngDataUrl, 'PNG', margin, 10, renderWidth, renderHeight);
        const pdfBlob = pdf.output('blob');
        const pdfBase64 = pdf.output('datauristring');

        // Try sending automatically via WhatsApp Cloud API (/api/send-invoice)
        try {
          const apiResp = await fetch('/api/send-invoice', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              toPhone: bill.customerMobile,
              customerName: bill.customerName,
              invoiceNo: bill.invoiceNo,
              filename: `${baseName}.pdf`,
              pdfBase64,
            }),
          });
          const apiJson = (await apiResp.json()) as {
            success?: boolean;
            configured?: boolean;
            error?: string;
          };

          if (apiResp.ok && apiJson.success) {
            setShareNote(
              `Sent ${baseName}.pdf directly to ${bill.customerName}'s WhatsApp!`
            );
            return;
          }

          if (apiResp.status !== 501 && apiJson.error) {
            setShareNote(`WhatsApp API: ${apiJson.error}${isAuto ? '' : ' (downloaded PDF locally instead)'}`);
            if (!isAuto) {
              triggerDownload(URL.createObjectURL(pdfBlob), `${baseName}.pdf`);
            }
            return;
          }
        } catch {
          // Local dev or network error -> fall back to download + WhatsApp redirect
        }

        if (isAuto) return;

        const downloadUrl = URL.createObjectURL(pdfBlob);
        triggerDownload(downloadUrl, `${baseName}.pdf`);
        setShareNote(
          `${baseName}.pdf downloaded! Attach it in ${bill.customerName}'s WhatsApp chat.`
        );
      }

      const opened = window.open(waUrl, '_blank', 'noopener,noreferrer');
      if (!opened) {
        window.location.assign(waUrl);
      }
    } catch {
      window.location.assign(waUrl);
    } finally {
      setExporting(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-3 sm:p-6 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl bg-neutral-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Action Bar (not printed) */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 bg-white px-5 py-3">
          <span className="text-xs font-bold text-neutral-700">
            SSGM Company Invoice • {bill.invoiceNo}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => void handleShareInvoiceFile('png')}
              disabled={exporting !== null}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-600 disabled:opacity-50"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              {exporting === 'png' ? 'Preparing...' : 'Send Image (WhatsApp)'}
            </button>
            <button
              onClick={() => void handleShareInvoiceFile('pdf')}
              disabled={exporting !== null}
              className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-neutral-800 disabled:opacity-50"
            >
              <FileDown className="h-3.5 w-3.5" />
              {exporting === 'pdf' ? 'Creating PDF...' : 'Send PDF (WhatsApp)'}
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-bold text-neutral-800 transition hover:bg-neutral-50"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900"
              aria-label="Close invoice"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {shareNote && (
          <div className="border-b border-emerald-200 bg-emerald-50 px-5 py-2 text-xs font-semibold text-emerald-900">
            {shareNote}
          </div>
        )}

        {/* Clean White Company Invoice Template */}
        <div className="max-h-[75vh] overflow-y-auto p-4 sm:p-6">
          <div
            ref={invoiceRef}
            id="ssgm-printable-invoice"
            className="mx-auto rounded-lg border border-neutral-200 bg-white p-6 text-neutral-900 shadow-sm sm:p-8"
          >
            {/* Header Brand */}
            <div className="flex items-center justify-between border-b border-neutral-300 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-900 text-amber-300">
                  <Sprout className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold tracking-tight text-emerald-950 sm:text-xl">
                    SSGM FARMER TECHNIQUE &amp; SOLUTIONS
                  </h2>
                  <p className="text-[11px] font-medium text-neutral-500">
                    Bio-Organic Crop Nutrition &amp; Protection • Authorized Distributor Invoice
                  </p>
                </div>
              </div>
            </div>

            {/* Bill To + Invoice Meta */}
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

            {/* Centered Invoice Title */}
            <h3 className="my-6 text-center text-lg font-extrabold tracking-tight text-neutral-950">
              Invoice # {bill.invoiceNo}
            </h3>

            {/* 4-Column Line Items Table */}
            <div className="overflow-x-auto">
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
                        {item.productName}{' '}
                        <span className="text-[11px] text-neutral-500">({item.unit})</span>
                      </td>
                      <td className="px-3 py-2.5 text-right text-neutral-800">{item.qty}</td>
                      <td className="px-3 py-2.5 text-right text-neutral-800">
                        ₹{item.mrp.toFixed(2)}
                      </td>
                      <td className="py-2.5 pl-3 text-right font-semibold text-neutral-950">
                        ₹{item.total.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Amount in Words */}
            <p className="mt-3 border-b border-neutral-200 pb-3 text-[11px] font-medium tracking-wide text-neutral-500 uppercase">
              {amountInWords}
            </p>

            {/* Right-Aligned Totals */}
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

            {/* 3-Column Company & Distributor Footer */}
            <div className="mt-8 grid gap-4 border-t border-neutral-300 pt-4 text-[11px] text-neutral-600 sm:grid-cols-3">
              <div>
                <p className="font-bold text-neutral-900">SSGM Farmer Technique &amp; Solutions</p>
                <p className="mt-0.5 text-neutral-500">Bio-Organic Agri Solutions</p>
              </div>
              <div>
                <p className="font-semibold text-neutral-800">{bill.distributorName}</p>
                {distributor?.address && <p>{distributor.address}</p>}
                {distributor?.mobile && <p>Phone: {distributor.mobile}</p>}
              </div>
              <div className="sm:text-right">
                {distributor?.gstNo && <p>GSTIN: {distributor.gstNo}</p>}
                {distributor?.licenseNo && <p>License: {distributor.licenseNo}</p>}
                <p>Mode: {bill.paymentMode}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Status / Management Footer (not printed) */}
        {(onMarkPaid || onReturn || onDelete) && (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-neutral-200 bg-white px-5 py-3">
            {onMarkPaid && bill.dueAmount > 0 && bill.paymentStatus !== 'Returned' && (
              <button
                onClick={() => {
                  onMarkPaid(bill.id);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-600"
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
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100"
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
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
