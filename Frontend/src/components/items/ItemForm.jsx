import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../ui/card';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import VariantInput from './VariantInput';
import PriceInput from './PriceInput';
import { useNavigate } from 'react-router-dom';

const DEFAULT_FORM = { name: '', price: 0, variants: [] };

export default function ItemForm({ initialData, onSubmit, isLoading }) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const navigate = useNavigate();

  useEffect(() => {
    if (initialData) {
      setForm(initialData);
    }
  }, [initialData]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit}>
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>{initialData ? 'Edit Item' : 'Create New Item'}</CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Name Field */}
          <div className="space-y-2">
            <Label htmlFor="name">Item Name</Label>
            <Input
              id="name"
              name="name"
              placeholder="e.g., Grilled Chicken Wrap"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          {/* Price Field */}
          <PriceInput
            value={form.price}
            onChange={(val) => setForm((prev) => ({ ...prev, price: val }))}
          />

          {/* Variants Field */}
          <VariantInput
            variants={form.variants}
            onChange={(variants) => setForm((prev) => ({ ...prev, variants }))}
          />
        </CardContent>

        <CardFooter className="flex justify-between">
          <Button type="button" variant="outline" onClick={() => navigate('/items')}>
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Saving...' : initialData ? 'Update Item' : 'Create Item'}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
