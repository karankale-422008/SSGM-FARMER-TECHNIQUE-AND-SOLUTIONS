import { jsPDF } from 'jspdf';
import type { Bill, Distributor } from '../types/pos';

export function numberToIndianWords(num: number): string {
  const n = Math.round(Math.max(0, num));
  if (n === 0) return 'ZERO RUPEES ONLY';

  const ones = [
    '', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE',
    'TEN', 'ELEVEN', 'TWELVE', 'THIRTEEN', 'FOURTEEN', 'FIFTEEN', 'SIXTEEN',
    'SEVENTEEN', 'EIGHTEEN', 'NINETEEN',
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

export function buildCompanyInvoicePdf(bill: Bill, distributor?: Distributor): jsPDF {
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const left = 16;
  const right = 194;
  const center = 105;

  // Header Brand
  pdf.setFillColor(16, 68, 42);
  pdf.roundedRect(left, 14, 10, 10, 2, 2, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8);
  pdf.text('SSGM', left + 1.1, 20.5);

  pdf.setTextColor(16, 68, 42);
  pdf.setFontSize(15);
  pdf.text('SSGM FARMER TECHNIQUE & SOLUTIONS', left + 13, 19);
  pdf.setTextColor(100, 116, 139);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8.5);
  pdf.text('Bio-Organic Crop Nutrition & Protection • Authorized Distributor Invoice', left + 13, 24);

  pdf.setDrawColor(203, 213, 225);
  pdf.line(left, 28, right, 28);

  // Bill To + Invoice Meta
  const invoiceDate = new Date(bill.createdAt).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9);
  pdf.setTextColor(100, 116, 139);
  pdf.text('Bill To', left, 36);

  pdf.setTextColor(15, 23, 42);
  pdf.setFontSize(11);
  pdf.text(bill.customerName, left, 41.5);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);
  pdf.setTextColor(51, 65, 85);
  pdf.text(`Mobile: ${bill.customerMobile}`, left, 46.5);
  pdf.text(`Crop: ${bill.crop} (${bill.landAcres} acres)`, left, 51);
  const loc = [bill.village, bill.taluka, bill.district].filter(Boolean).join(', ');
  if (loc) pdf.text(loc, left, 55.5);

  pdf.text(`Invoice Date: ${invoiceDate}`, right, 36, { align: 'right' });
  pdf.text(`Status: ${bill.paymentStatus}`, right, 41, { align: 'right' });
  pdf.text(`Payment Mode: ${bill.paymentMode}`, right, 46, { align: 'right' });

  // Centered Invoice #
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(14);
  pdf.setTextColor(15, 23, 42);
  pdf.text(`Invoice # ${bill.invoiceNo}`, center, 68, { align: 'center' });

  // Table Header
  let y = 78;
  pdf.setFillColor(248, 250, 252);
  pdf.rect(left, y - 5, right - left, 8, 'F');
  pdf.setDrawColor(148, 163, 184);
  pdf.line(left, y - 5, right, y - 5);
  pdf.line(left, y + 3, right, y + 3);

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9);
  pdf.setTextColor(51, 65, 85);
  pdf.text('Description', left + 2, y);
  pdf.text('Qty', 132, y, { align: 'right' });
  pdf.text('Unit Price (MRP)', 164, y, { align: 'right' });
  pdf.text('Subtotal', right - 2, y, { align: 'right' });

  // Table Rows
  y += 8;
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(15, 23, 42);

  bill.items.forEach((item) => {
    pdf.text(`${item.productName} (${item.unit})`, left + 2, y);
    pdf.text(String(item.qty), 132, y, { align: 'right' });
    pdf.text(`Rs. ${item.mrp.toFixed(2)}`, 164, y, { align: 'right' });
    pdf.text(`Rs. ${item.total.toFixed(2)}`, right - 2, y, { align: 'right' });
    y += 6.5;
    pdf.setDrawColor(226, 232, 240);
    pdf.line(left, y - 3.5, right, y - 3.5);
  });

  // Amount in Words
  y += 2;
  pdf.setFontSize(8);
  pdf.setTextColor(100, 116, 139);
  pdf.text(numberToIndianWords(bill.total), left + 2, y);
  y += 3;
  pdf.line(left, y, right, y);

  // Totals
  y += 8;
  pdf.setFontSize(9.5);
  pdf.setTextColor(71, 85, 105);
  pdf.text('Subtotal:', 158, y, { align: 'right' });
  pdf.text(`Rs. ${bill.subtotal.toFixed(2)}`, right - 2, y, { align: 'right' });

  if (bill.discount > 0) {
    y += 5.5;
    pdf.text('Discount:', 158, y, { align: 'right' });
    pdf.text(`-Rs. ${bill.discount.toFixed(2)}`, right - 2, y, { align: 'right' });
  }

  y += 6.5;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(11);
  pdf.setTextColor(15, 23, 42);
  pdf.text('Total:', 158, y, { align: 'right' });
  pdf.text(`Rs. ${bill.total.toFixed(2)}`, right - 2, y, { align: 'right' });

  y += 5.5;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);
  pdf.setTextColor(71, 85, 105);
  pdf.text('Paid:', 158, y, { align: 'right' });
  pdf.text(`Rs. ${bill.paidAmount.toFixed(2)}`, right - 2, y, { align: 'right' });

  if (bill.dueAmount > 0) {
    y += 5.5;
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(185, 28, 28);
    pdf.text('Balance Due:', 158, y, { align: 'right' });
    pdf.text(`Rs. ${bill.dueAmount.toFixed(2)}`, right - 2, y, { align: 'right' });
  }

  // Footer
  y += 16;
  pdf.setDrawColor(203, 213, 225);
  pdf.line(left, y, right, y);
  y += 6;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8.5);
  pdf.setTextColor(15, 23, 42);
  pdf.text('SSGM Farmer Technique & Solutions', left, y);
  pdf.text(bill.distributorName, 85, y);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(100, 116, 139);
  pdf.text('Bio-Organic Agri Solutions', left, y + 4.5);
  if (distributor?.address) pdf.text(distributor.address, 85, y + 4.5);
  if (distributor?.mobile) pdf.text(`Phone: ${distributor.mobile}`, 85, y + 9);
  if (distributor?.gstNo) pdf.text(`GSTIN: ${distributor.gstNo}`, right, y, { align: 'right' });
  if (distributor?.licenseNo) pdf.text(`License: ${distributor.licenseNo}`, right, y + 4.5, { align: 'right' });
  pdf.text(`Mode: ${bill.paymentMode}`, right, y + 9, { align: 'right' });

  return pdf;
}
