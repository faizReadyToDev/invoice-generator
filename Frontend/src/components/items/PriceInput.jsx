import React from 'react';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { DollarSign } from 'lucide-react';

export default function PriceInput({ value, onChange }) {
  return (
    <div className="space-y-2">
      <Label htmlFor="price">Base Price</Label>
      <div className="relative">
        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          id="price"
          type="number"
          step="0.01"
          min="0"
          placeholder="0.00"
          className="pl-9"
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        />
      </div>
    </div>
  );
}
