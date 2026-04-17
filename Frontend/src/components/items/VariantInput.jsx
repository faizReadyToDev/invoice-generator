import React from 'react';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Plus, Trash2 } from 'lucide-react';

export default function VariantInput({ variants, onChange }) {

  const handleAdd = () => {
    onChange([...variants, { name: '', priceAddition: 0 }]);
  };

  const handleRemove = (index) => {
    const newVariants = [...variants];
    newVariants.splice(index, 1);
    onChange(newVariants);
  };

  const handleChange = (index, field, value) => {
    const newVariants = [...variants];
    newVariants[index][field] = value;
    onChange(newVariants);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label>Item Variants (Sizes, Types, etc.)</Label>
        <Button type="button" variant="outline" size="sm" onClick={handleAdd}>
          <Plus className="w-4 h-4 mr-2" /> Add Variant
        </Button>
      </div>

      {variants.length === 0 && (
        <p className="text-sm text-muted-foreground italic">No variants added yet.</p>
      )}

      {variants.map((v, i) => (
        <div key={i} className="flex items-center gap-3">
          <Input 
            placeholder="Variant Name (e.g., Large)" 
            value={v.name} 
            onChange={(e) => handleChange(i, 'name', e.target.value)} 
          />
          <Input 
            type="number" 
            placeholder="Price Addition (e.g., +2)" 
            value={v.priceAddition} 
            onChange={(e) => handleChange(i, 'priceAddition', parseFloat(e.target.value))} 
          />
          <Button type="button" variant="destructive" size="icon" onClick={() => handleRemove(i)}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      ))}
    </div>
  );
}
