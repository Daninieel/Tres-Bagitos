import { NavLink } from 'react-router-dom';
import {
  ShoppingCart, Package, BarChart2, FileText,
  BookOpen, TrendingUp, Store,
} from 'lucide-react';

const links = [
  { to: '/',          icon: ShoppingCart, label: 'Point of Sale' },
  { to: '/inventory', icon: Package,      label: 'Inventory' },
  { to: '/stock',     icon: Store,        label: 'Stock Goods' },
  { to: '/receipts',  icon: FileText,     label: 'Receipts' },
  { to: '/ledger',    icon: BookOpen,     label: 'Cash Ledger' },
  { to: '/reports',   icon: TrendingUp,   label: 'Reports' },
];

export default function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-brand-800 flex flex-col shrink-0">
      {/* Brand */}
      <div className="px-6 py-6 border-b border-brand-700">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center">
            <BarChart2 size={18} className="text-brand-700" />
          </div>
          <div>
            <p className="font-heading font-bold text-white text-sm leading-tight">Tres Bagitos</p>
            <p className="text-brand-300 text-xs">Family Store</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        <p className="section-label text-brand-400 px-3 mb-3">Menu</p>
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-brand-600 text-white'
                  : 'text-brand-200 hover:bg-brand-700 hover:text-white'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-brand-700">
        <p className="text-brand-400 text-xs">© 2025 Tres Bagitos</p>
        <p className="text-brand-500 text-xs">Family Business</p>
      </div>
    </aside>
  );
}
