import { Link, NavLink } from 'react-router-dom';
import { Button } from '../ui/button';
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

export default function Navbar() {
  return (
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
  );
}
