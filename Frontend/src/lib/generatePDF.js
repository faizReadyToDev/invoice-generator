import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function calcRowTotals(row) {
  const base = (parseFloat(row.price) || 0) * (parseInt(row.quantity) || 0);
  const discountAmt =
    row.discountType === 'percent'
      ? base * ((parseFloat(row.discount) || 0) / 100)
      : parseFloat(row.discount) || 0;
  const discounted = Math.max(0, base - discountAmt);
  const gstAmt = discounted * ((parseFloat(row.gst) || 0) / 100);
  const rowTotal = discounted + gstAmt;
  return { base, discountAmt, gstAmt, rowTotal };
}

export function generateInvoicePDF(invoice) {
  const { customer, meta, lineItems, subtotal, totalDiscount, totalGst, grandTotal } = invoice;

  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 16;

  // ── Header ──────────────────────────────────────────────
  // Company Name Block
  doc.setFillColor(22, 163, 74); // green-600
  doc.rect(0, 0, pageWidth, 32, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('Healthy Chef', margin, 14);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Fresh Food • Quality Service', margin, 22);

  // Invoice label top right
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('INVOICE', pageWidth - margin, 14, { align: 'right' });
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`# ${meta.invoiceNumber}`, pageWidth - margin, 21, { align: 'right' });
  doc.text(`Date: ${meta.invoiceDate}`, pageWidth - margin, 27, { align: 'right' });

  // ── Customer & Invoice Meta Info ────────────────────────
  doc.setTextColor(30, 30, 30);
  let y = 44;

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 100, 100);
  doc.text('BILL TO', margin, y);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(30, 30, 30);
  doc.setFontSize(10);
  doc.text(customer.fullName || '—', margin, y + 6);
  if (customer.email) doc.text(customer.email, margin, y + 12);
  if (customer.phone) doc.text(customer.phone, margin, y + 18);
  if (customer.billingAddress) doc.text(customer.billingAddress, margin, y + 24);

  // Due date (right side)
  if (meta.dueDate) {
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text('DUE DATE', pageWidth - margin, y, { align: 'right' });
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(30, 30, 30);
    doc.text(meta.dueDate, pageWidth - margin, y + 6, { align: 'right' });
  }

  y += 36;

  // ── Line Items Table ────────────────────────────────────
  const tableBody = lineItems.map((row) => {
    const { base, discountAmt, gstAmt, rowTotal } = calcRowTotals(row);
    const discLabel =
      row.discount > 0
        ? row.discountType === 'percent'
          ? `${row.discount}%`
          : `Rs.${Number(row.discount).toFixed(2)}`
        : '-';
    return [
      row.name,
      row.quantity,
      `Rs.${parseFloat(row.price).toFixed(2)}`,
      `Rs.${base.toFixed(2)}`,
      discLabel,
      `${row.gst}%`,
      `Rs.${gstAmt.toFixed(2)}`,
      `Rs.${rowTotal.toFixed(2)}`,
    ];
  });

  autoTable(doc, {
    startY: y,
    head: [['Item', 'Qty', 'Unit Price', 'Base Amt', 'Discount', 'GST%', 'GST Amt', 'Total']],
    body: tableBody,
    theme: 'striped',
    headStyles: {
      fillColor: [22, 163, 74],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    bodyStyles: { fontSize: 8 },
    columnStyles: {
      0: { cellWidth: 42 },
      7: { fontStyle: 'bold' },
    },
    margin: { left: margin, right: margin },
  });

  // ── Summary Block ───────────────────────────────────────
  const finalY = doc.lastAutoTable.finalY + 8;
  const summaryX = pageWidth - margin - 70;

  doc.setDrawColor(220, 220, 220);
  doc.setFillColor(248, 250, 248);
  doc.roundedRect(summaryX - 4, finalY - 4, 76, 44, 3, 3, 'FD');

  doc.setFontSize(9);

  const summaryRows = [
    ['Subtotal', subtotal],
    ['Total Discount', -totalDiscount],
    ['Total GST', totalGst],
  ];

  summaryRows.forEach(([label, value], i) => {
    const rowY = finalY + 4 + i * 9;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(80, 80, 80);
    doc.text(label, summaryX, rowY);
    const valStr = (value < 0 ? '-Rs.' : 'Rs.') + Math.abs(value).toFixed(2);
    doc.setTextColor(30, 30, 30);
    doc.text(valStr, pageWidth - margin, rowY, { align: 'right' });
  });

  // Grand Total
  const gtY = finalY + 34;
  doc.setDrawColor(22, 163, 74);
  doc.line(summaryX - 4, gtY - 3, pageWidth - margin, gtY - 3);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(22, 80, 22);
  doc.text('Grand Total', summaryX, gtY + 4);
  doc.text(`Rs.${grandTotal.toFixed(2)}`, pageWidth - margin, gtY + 4, { align: 'right' });

  // ── Terms & Conditions ──────────────────────────────────
  const tcY = finalY + 54;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(80, 80, 80);
  doc.text('Terms & Conditions', margin, tcY);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  doc.text(
    'Payment is due within 15 days. Subject to local jurisdiction.',
    margin,
    tcY + 6
  );

  // ── Footer ──────────────────────────────────────────────
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setFillColor(22, 163, 74);
  doc.rect(0, pageHeight - 10, pageWidth, 10, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(7);
  doc.text('Thank you for your business! | Healthy Chef', pageWidth / 2, pageHeight - 3.5, {
    align: 'center',
  });

  // Save PDF
  doc.save(`${meta.invoiceNumber}.pdf`);
}
