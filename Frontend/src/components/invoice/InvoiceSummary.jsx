import React, { useMemo } from 'react';
import { calcRowTotals } from './LineItems';
import { Separator } from '../ui/separator';
import { IndianRupee } from 'lucide-react';

export default function InvoiceSummary({ lineItems }) {
  const summary = useMemo(() => {
    let subtotal = 0;
    let totalDiscount = 0;
    let totalGst = 0;

    lineItems.forEach((row) => {
      const { base, discountAmt, gstAmt } = calcRowTotals(row);
      subtotal += base;
      totalDiscount += discountAmt;
      totalGst += gstAmt;
    });

    const grandTotal = subtotal - totalDiscount + totalGst;
    return { subtotal, totalDiscount, totalGst, grandTotal };
  }, [lineItems]);

  const Row = ({ label, value, className = '', bold = false }) => (
    <div className={`flex justify-between items-center text-sm ${className}`}>
      <span className={bold ? 'font-semibold' : 'text-muted-foreground'}>{label}</span>
      <span className={bold ? 'font-bold text-base' : ''}>
        <IndianRupee className="inline w-3.5 h-3.5 mb-0.5" />
        {value.toFixed(2)}
      </span>
    </div>
  );

  return (
    <div className="rounded-xl border bg-muted/20 p-5 space-y-3">
      <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground mb-1">
        Invoice Summary
      </h3>

      <Row label="Subtotal (before discounts & GST)" value={summary.subtotal} />
      <Row label="Total Discount" value={summary.totalDiscount} className="text-orange-500" />
      <Row label="Total GST" value={summary.totalGst} className="text-blue-500" />

      <Separator />

      <Row
        label="Grand Total"
        value={summary.grandTotal}
        className="text-green-600"
        bold
      />
    </div>
  );
}
