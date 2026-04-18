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

    // Show "Item Name (Large)" inline if a variant was selected
    const itemLabel = row.variantName
      ? `${row.name} (${row.variantName})`
      : row.name;

    return [
      itemLabel,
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
  const finalY = doc.lastAutoTable.finalY + 10;
  const summaryBoxW = 90;
  const summaryX = pageWidth - margin - summaryBoxW;
  const summaryRightX = pageWidth - margin;

  // Background box — taller to fit 3 rows + grand total + padding
  doc.setDrawColor(220, 220, 220);
  doc.setFillColor(248, 250, 248);
  doc.roundedRect(summaryX - 4, finalY - 4, summaryBoxW + 4, 52, 3, 3, 'FD');

  const summaryRows = [
    { label: 'Subtotal', value: subtotal, color: [60, 60, 60] },
    { label: 'Total Discount', value: totalDiscount, prefix: '-Rs.', color: [200, 80, 0] },
    { label: 'Total GST', value: totalGst, prefix: '+Rs.', color: [0, 80, 180] },
  ];

  doc.setFontSize(9);
  summaryRows.forEach(({ label, value, prefix, color }, i) => {
    const rowY = finalY + 5 + i * 11;
    const [r, g, b] = color;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(80, 80, 80);
    doc.text(label, summaryX, rowY);
    doc.setTextColor(r, g, b);
    const valStr = (prefix || 'Rs.') + Math.abs(value).toFixed(2);
    doc.text(valStr, summaryRightX, rowY, { align: 'right' });
  });

  // Divider line
  const gtY = finalY + 38;
  doc.setDrawColor(22, 163, 74);
  doc.line(summaryX - 4, gtY - 2, summaryRightX, gtY - 2);

  // Grand Total row
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(22, 80, 22);
  doc.text('Grand Total', summaryX, gtY + 6);
  doc.text(`Rs.${grandTotal.toFixed(2)}`, summaryRightX, gtY + 6, { align: 'right' });

  // ── Terms & Conditions ──────────────────────────────────
  const tcY = finalY + 54;

  // T&C background box
  doc.setFillColor(245, 247, 245);
  doc.setDrawColor(220, 230, 220);
  doc.roundedRect(margin - 2, tcY - 5, pageWidth - margin * 2 + 4, 38, 2, 2, 'FD');

  // Heading
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(40, 40, 40);
  doc.text('Terms & Conditions', margin + 2, tcY + 1);

  // Numbered clauses
  const clauses = [
    '1. Payment Terms: Payment is due within 15 days of the invoice date.',
    '2. Late Fees: A late fee of 2% per month will be applied to overdue balances.',
    '3. Jurisdiction: All disputes are subject to Bengaluru jurisdiction only.',
    '4. Thank you for choosing HealthyChef!',
  ];

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(90, 90, 90);
  clauses.forEach((line, i) => {
    doc.text(line, margin + 2, tcY + 9 + i * 7);
  });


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
