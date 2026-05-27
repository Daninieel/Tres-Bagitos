import { useLocation } from 'react-router-dom';
import dayjs from 'dayjs';

const pageTitles = {
  '/':          { title: 'Point of Sale', subtitle: 'Serve your customers well' },
  '/inventory': { title: 'Inventory',     subtitle: 'Manage your products and prices' },
  '/stock':     { title: 'Stock Goods',   subtitle: 'Keep track of what\'s on your shelves' },
  '/receipts':  { title: 'Receipts',      subtitle: 'View all purchase receipts' },
  '/ledger':    { title: 'Cash Ledger',   subtitle: 'Track your cash in and out' },
  '/reports':   { title: 'Reports',       subtitle: 'See how your store is doing' },
};

export default function Topbar() {
  const { pathname } = useLocation();
  const info = pageTitles[pathname] || { title: 'Tres Bagitos', subtitle: '' };

  return (
    <header className="h-16 bg-white border-b border-brand-100 flex items-center justify-between px-6 shrink-0">
      <div>
        <h1 className="text-lg font-bold text-brand-800 leading-tight">{info.title}</h1>
        <p className="text-xs text-gray-400">{info.subtitle}</p>
      </div>
      <div className="text-right">
        <p className="text-sm font-medium text-brand-700">{dayjs().format('dddd')}</p>
        <p className="text-xs text-gray-400">{dayjs().format('MMMM D, YYYY')}</p>
      </div>
    </header>
  );
}
