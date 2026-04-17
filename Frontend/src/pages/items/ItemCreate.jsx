import React, { useState } from 'react';
import ItemForm from '../../components/items/ItemForm';
import { useNavigate } from 'react-router-dom';

export default function ItemCreate() {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (formData) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error('Failed to create item');
      navigate('/items');
    } catch (err) {
      alert(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">New Item</h1>
      <ItemForm onSubmit={handleSubmit} isLoading={isLoading} />
    </div>
  );
}
