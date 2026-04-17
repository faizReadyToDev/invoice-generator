import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Plus, Trash2, Percent, IndianRupee } from 'lucide-react';

// Math helpers
export function calcRowTotals(row) {
  const base = (parseFloat(row.price) || 0) * (parseInt(row.quantity) || 0);
  const discountAmt = row.discountType === 'percent'
    ? base * ((parseFloat(row.discount) || 0) / 100)
    : (parseFloat(row.discount) || 0);
  const discounted = Math.max(0, base - discountAmt);
  const gstAmt = discounted * ((parseFloat(row.gst) || 0) / 100);
  const rowTotal = discounted + gstAmt;
  return { base, discountAmt, gstAmt, rowTotal };
}

const EMPTY_ROW = {
  itemId: '',
  name: '',
  price: 0,
  quantity: 1,
  gst: 18,
  discount: 0,
  discountType: 'percent', // 'percent' | 'absolute'
};

const GST_RATES = [0, 5, 12, 18];

export default function LineItems({ lineItems, onChange }) {
  const [catalog, setCatalog] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const res = await fetch('/api/items');
        if (!res.ok) throw new Error('Failed to fetch items');
        const data = await res.json();
        setCatalog(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingCatalog(false);
      }
    };
    fetchItems();
  }, []);

  const addRow = () => {
    onChange([...lineItems, { ...EMPTY_ROW }]);
  };

  const removeRow = (index) => {
    onChange(lineItems.filter((_, i) => i !== index));
  };

  const updateRow = (index, field, value) => {
    const updated = lineItems.map((row, i) =>
      i === index ? { ...row, [field]: value } : row
    );
    onChange(updated);
  };

  const selectItem = (index, itemId) => {
    const item = catalog.find((c) => c._id === itemId);
    if (!item) return;
    const updated = lineItems.map((row, i) =>
      i === index
        ? { ...row, itemId: item._id, name: item.name, price: item.price }
        : row
    );
    onChange(updated);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-base font-semibold">Line Items</Label>
        <Button type="button" size="sm" variant="outline" onClick={addRow}>
          <Plus className="w-4 h-4 mr-1" /> Add Item
        </Button>
      </div>

      {lineItems.length === 0 && (
        <div className="text-center py-10 border-2 border-dashed rounded-lg text-muted-foreground">
          No items added yet. Click <strong>Add Item</strong> to begin.
        </div>
      )}

      {lineItems.map((row, index) => {
        const { base, discountAmt, gstAmt, rowTotal } = calcRowTotals(row);

        return (
          <div key={index} className="border rounded-xl p-4 space-y-3 bg-muted/20">
            {/* Row Header */}
            <div className="flex items-center justify-between">
              <Badge variant="outline">Item {index + 1}</Badge>
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="h-7 w-7"
                onClick={() => removeRow(index)}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>

            {/* Item Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Item</Label>
                <Select
                  value={row.itemId}
                  onValueChange={(val) => selectItem(index, val)}
                  disabled={loadingCatalog}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={loadingCatalog ? 'Loading...' : 'Select item'} />
                  </SelectTrigger>
                  <SelectContent>
                    {catalog.map((item) => (
                      <SelectItem key={item._id} value={item._id}>
                        {item.name} — ₹{parseFloat(item.price).toFixed(2)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Quantity */}
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Quantity</Label>
                <Input
                  type="number"
                  min="1"
                  value={row.quantity}
                  onChange={(e) => updateRow(index, 'quantity', parseInt(e.target.value) || 1)}
                />
              </div>
            </div>

            {/* GST & Discount */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* GST Rate */}
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">GST %</Label>
                <Select
                  value={String(row.gst)}
                  onValueChange={(val) => updateRow(index, 'gst', Number(val))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {GST_RATES.map((r) => (
                      <SelectItem key={r} value={String(r)}>{r}%</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Discount */}
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Discount</Label>
                <Input
                  type="number"
                  min="0"
                  value={row.discount}
                  onChange={(e) => updateRow(index, 'discount', parseFloat(e.target.value) || 0)}
                />
              </div>

              {/* Discount Type Toggle */}
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Type</Label>
                <div className="flex gap-1">
                  <Button
                    type="button"
                    size="sm"
                    variant={row.discountType === 'percent' ? 'default' : 'outline'}
                    className="flex-1"
                    onClick={() => updateRow(index, 'discountType', 'percent')}
                  >
                    <Percent className="w-3.5 h-3.5 mr-1" /> %
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={row.discountType === 'absolute' ? 'default' : 'outline'}
                    className="flex-1"
                    onClick={() => updateRow(index, 'discountType', 'absolute')}
                  >
                    <IndianRupee className="w-3.5 h-3.5 mr-1" /> Flat
                  </Button>
                </div>
              </div>
            </div>

            {/* Row Totals */}
            <div className="flex flex-wrap gap-3 text-sm pt-1 border-t">
              <span className="text-muted-foreground">Base: <strong>₹{base.toFixed(2)}</strong></span>
              <span className="text-orange-500">Discount: <strong>-₹{discountAmt.toFixed(2)}</strong></span>
              <span className="text-blue-500">GST: <strong>+₹{gstAmt.toFixed(2)}</strong></span>
              <span className="ml-auto font-semibold text-green-600">
                Row Total: ₹{rowTotal.toFixed(2)}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
