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
  price: 0,           // effective price (base + variant addition)
  baseItemPrice: 0,   // original item base price
  variantName: '',    // selected variant label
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
        ? {
            ...row,
            itemId: item._id,
            name: item.name,
            price: item.price,
            baseItemPrice: item.price,
            variantName: '',   // reset variant on item change
          }
        : row
    );
    onChange(updated);
  };

  const selectVariant = (index, variantName) => {
    const row = lineItems[index];
    const item = catalog.find((c) => c._id === row.itemId);
    if (!item) return;

    if (variantName === '__none__') {
      // Reset to base price
      const updated = lineItems.map((r, i) =>
        i === index ? { ...r, variantName: '', price: item.price } : r
      );
      onChange(updated);
      return;
    }

    const variant = item.variants?.find((v) => v.name === variantName);
    if (!variant) return;
    const effectivePrice = (parseFloat(item.price) || 0) + (parseFloat(variant.priceAddition) || 0);
    const updated = lineItems.map((r, i) =>
      i === index ? { ...r, variantName: variant.name, price: effectivePrice } : r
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

            {/* Item Selector + Variant */}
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
                        {item.name} — Rs.{parseFloat(item.price).toFixed(2)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Variant selector — only shown if selected item has variants */}
              {(() => {
                const selectedItem = catalog.find((c) => c._id === row.itemId);
                const variants = selectedItem?.variants?.filter((v) => v.name);
                if (!variants || variants.length === 0) return null;
                return (
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">
                      Variant
                      {row.variantName && (
                        <span className="ml-1 text-green-600 font-medium">
                          (+Rs.{(parseFloat(row.price) - parseFloat(row.baseItemPrice)).toFixed(2)})
                        </span>
                      )}
                    </Label>
                    <Select
                      value={row.variantName || '__none__'}
                      onValueChange={(val) => selectVariant(index, val)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="No variant" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__none__">No variant (base price)</SelectItem>
                        {variants.map((v) => (
                          <SelectItem key={v.name} value={v.name}>
                            {v.name} {v.priceAddition > 0 ? `(+Rs.${parseFloat(v.priceAddition).toFixed(2)})` : ''}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                );
              })()}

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
              <span className="text-muted-foreground">
                Unit Price: <strong>Rs.{parseFloat(row.price || 0).toFixed(2)}</strong>
                {row.variantName && (
                  <span className="ml-1 text-xs text-purple-500">({row.variantName})</span>
                )}
              </span>
              <span className="text-muted-foreground">Base: <strong>Rs.{base.toFixed(2)}</strong></span>
              <span className="text-orange-500">Discount: <strong>-Rs.{discountAmt.toFixed(2)}</strong></span>
              <span className="text-blue-500">GST: <strong>+Rs.{gstAmt.toFixed(2)}</strong></span>
              <span className="ml-auto font-semibold text-green-600">
                Row Total: Rs.{rowTotal.toFixed(2)}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
