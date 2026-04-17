import React from 'react';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { CalendarDays, Hash } from 'lucide-react';

export default function InvoiceMeta({ meta, onChange }) {
  const handleChange = (e) => {
    onChange({ ...meta, [e.target.name]: e.target.value });
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
      <div className="space-y-2">
        <Label htmlFor="invoiceNumber" className="flex items-center gap-1.5">
          <Hash className="w-4 h-4" /> Invoice Number
        </Label>
        <Input
          id="invoiceNumber"
          name="invoiceNumber"
          placeholder="e.g., INV-001"
          value={meta.invoiceNumber}
          onChange={handleChange}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="invoiceDate" className="flex items-center gap-1.5">
          <CalendarDays className="w-4 h-4" /> Invoice Date
        </Label>
        <Input
          id="invoiceDate"
          name="invoiceDate"
          type="date"
          value={meta.invoiceDate}
          onChange={handleChange}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="dueDate" className="flex items-center gap-1.5">
          <CalendarDays className="w-4 h-4" /> Due Date
        </Label>
        <Input
          id="dueDate"
          name="dueDate"
          type="date"
          value={meta.dueDate}
          onChange={handleChange}
        />
      </div>
    </div>
  );
}
