import React, { useState, useEffect } from 'react';
import ItemForm from '../../components/items/ItemForm';
import { useNavigate, useParams } from 'react-router-dom';

export default function ItemEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [initialData, setInitialData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const res = await fetch(`/api/items/${id}`);
        if (!res.ok) throw new Error('Item not found');
        const data = await res.json();
        setInitialData(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setFetchLoading(false);
      }
    };
    fetchItem();
  }, [id]);

  const handleSubmit = async (formData) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/items/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error('Failed to update item');
      navigate('/items');
    } catch (err) {
      alert(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (fetchLoading) return <p className="text-muted-foreground">Loading item...</p>;
  if (error) return <p className="text-destructive">Error: {error}</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Edit Item</h1>
      <ItemForm initialData={initialData} onSubmit={handleSubmit} isLoading={isLoading} />
    </div>
  );
}
