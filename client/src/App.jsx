import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { CartProvider } from './context/CartContext';
import AppLayout from './components/layout/AppLayout';
import POSPage from './pages/POSPage';
import InventoryPage from './pages/InventoryPage';
import StockPage from './pages/StockPage';
import ReceiptsPage from './pages/ReceiptsPage';
import LedgerPage from './pages/LedgerPage';
import ReportsPage from './pages/ReportsPage';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              style: { fontFamily: 'Inter, sans-serif', fontSize: '14px' },
              success: { iconTheme: { primary: '#2563eb', secondary: '#fff' } },
            }}
          />
          <Routes>
            <Route element={<AppLayout />}>
              <Route path="/"          element={<POSPage />} />
              <Route path="/inventory" element={<InventoryPage />} />
              <Route path="/stock"     element={<StockPage />} />
              <Route path="/receipts"  element={<ReceiptsPage />} />
              <Route path="/ledger"    element={<LedgerPage />} />
              <Route path="/reports"   element={<ReportsPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </QueryClientProvider>
  );
}
