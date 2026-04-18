import { Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import ItemsList from './pages/items/ItemsList';
import ItemCreate from './pages/items/ItemCreate';
import ItemEdit from './pages/items/ItemEdit';
import InvoiceCreate from './pages/invoice/InvoiceCreate';
import InvoiceHistory from './pages/invoices/InvoiceHistory';
import { ChefHat } from 'lucide-react';

function App() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Page Content */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        <Routes>
          <Route path="/" element={
            <div className="text-center py-20 space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mx-auto shadow-lg">
                <ChefHat className="w-9 h-9 text-primary-foreground" />
              </div>
              <h1 className="text-3xl font-bold">Healthy Chef Invoice Generator</h1>
              <p className="text-muted-foreground">Manage items and create professional invoices with PDF download.</p>
            </div>
          } />
          <Route path="/items" element={<ItemsList />} />
          <Route path="/items/new" element={<ItemCreate />} />
          <Route path="/items/edit/:id" element={<ItemEdit />} />
          <Route path="/invoice/new" element={<InvoiceCreate />} />
          <Route path="/invoices" element={<InvoiceHistory />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
