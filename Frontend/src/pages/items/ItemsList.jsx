import React, { useState, useEffect } from 'react';
import { Button } from '../../components/ui/button';
import ItemTable from '../../components/items/ItemTable';
import { Link } from 'react-router-dom';
import { Plus, Package } from 'lucide-react';

export default function ItemsList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/items');
      if (!res.ok) throw new Error('Failed to fetch items');
      const data = await res.json();
      setItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    try {
      const res = await fetch(`/api/items/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete item');
      setItems((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Package className="w-7 h-7 text-primary" />
          <h1 className="text-3xl font-bold tracking-tight">Items</h1>
        </div>
        <Link to="/items/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            New Item
          </Button>
        </Link>
      </div>

      {loading && <p className="text-muted-foreground">Loading items...</p>}
      {error && <p className="text-destructive">Error: {error}</p>}
      {!loading && !error && (
        <ItemTable items={items} onDelete={handleDelete} />
      )}
    </div>
  );
}
