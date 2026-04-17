import { Routes, Route, Link, NavLink } from 'react-router-dom';
import ItemsList from './pages/items/ItemsList';
import ItemCreate from './pages/items/ItemCreate';
import ItemEdit from './pages/items/ItemEdit';
import InvoiceCreate from './pages/invoice/InvoiceCreate';
import InvoiceHistory from './pages/invoices/InvoiceHistory';
import { Button } from './components/ui/button';
import { Package, Plus, FileText, History, ChefHat } from 'lucide-react';

function NavButton({ to, children, icon: Icon }) {
  return (
    <NavLink to={to}>
      {({ isActive }) => (
        <Button
          variant={isActive ? 'default' : 'ghost'}
          size="sm"
          className="gap-1.5"
        >
          <Icon className="w-4 h-4" />
          {children}
        </Button>
      )}
    </NavLink>
  );
}

function App() {
  return (
    <div className="min-h-screen bg-background">
      {/* Top Nav */}
      <nav className="border-b sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2 font-bold text-lg">
            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
              <ChefHat className="w-4 h-4 text-primary-foreground" />
            </div>
            Healthy Chef
          </Link>

          {/* Links */}
          <div className="flex items-center gap-1">
            <NavButton to="/items" icon={Package}>Items</NavButton>
            <NavButton to="/items/new" icon={Plus}>New Item</NavButton>
            <NavButton to="/invoices" icon={History}>History</NavButton>
            <NavLink to="/invoice/new">
              <Button size="sm" className="gap-1.5 ml-2">
                <FileText className="w-4 h-4" />
                New Invoice
              </Button>
            </NavLink>
          </div>
        </div>
      </nav>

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
