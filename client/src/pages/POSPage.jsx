import { useState, useRef } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Search, ShoppingCart, Plus, Minus, Trash2, Receipt, AlertTriangle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/formatCurrency';
import api from '../api/axios';
import toast from 'react-hot-toast';
import ReceiptPreview from '../components/receipt/ReceiptPreview';
import { useReactToPrint } from 'react-to-print';

export default function POSPage() {
  const [search, setSearch] = useState('');
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [tendered, setTendered] = useState('');
  const [lastSale, setLastSale] = useState(null);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const receiptRef = useRef();
  const { items, addItem, updateQty, removeItem, clearCart, total, itemCount } = useCart();

  const { data: productsData } = useQuery({
    queryKey: ['products'],
    queryFn: () => api.get('/products').then((r) => r.data.data),
  });

  const products = (productsData || []).filter(
    (p) => p.name.toLowerCase().includes(search.toLowerCase())
  );

  const handlePrint = useReactToPrint({ contentRef: receiptRef });

  const checkout = useMutation({
    mutationFn: (payload) => api.post('/sales', payload).then((r) => r.data.data),
    onSuccess: (sale) => {
      setLastSale(sale);
      clearCart();
      setCheckoutOpen(false);
      setTendered('');
      setReceiptOpen(true);
      toast.success(`Receipt ${sale.receiptNumber} created!`);
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Checkout failed'),
  });

  const handleCheckout = () => {
    const paid = parseFloat(tendered);
    if (isNaN(paid) || paid < total) {
      toast.error('Amount tendered is less than the total');
      return;
    }
    checkout.mutate({
      items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      amountTendered: paid,
    });
  };

  const change = parseFloat(tendered || 0) - total;

  return (
    <div className="flex gap-4 h-full">
      {/* Product Grid */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="relative mb-4">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="input pl-9"
            placeholder="Search product by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 overflow-y-auto pr-1">
          {products.map((p) => {
            const qty = p.stock?.quantity ?? 0;
            const inCart = items.find((i) => i.productId === p.id)?.quantity ?? 0;
            const outOfStock = qty <= 0;
            return (
              <button
                key={p.id}
                onClick={() => !outOfStock && addItem(p)}
                disabled={outOfStock}
                className={`bg-white rounded-2xl border p-3 text-left transition-all hover:shadow-md hover:border-brand-300 active:scale-95 ${
                  outOfStock ? 'opacity-50 cursor-not-allowed' : 'border-brand-100 cursor-pointer'
                }`}
              >
                <div className="w-full aspect-square rounded-xl bg-brand-50 mb-2 overflow-hidden">
                  {p.imagePath ? (
                    <img src={`/uploads/${p.imagePath}`} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ShoppingCart size={28} className="text-brand-200" />
                    </div>
                  )}
                </div>
                <p className="font-heading font-semibold text-brand-800 text-sm truncate">{p.name}</p>
                <p className="text-brand-600 font-semibold text-sm">{formatCurrency(p.sellingPrice)}</p>
                <div className="flex items-center justify-between mt-1">
                  <span className={`text-xs ${qty <= 5 ? 'text-red-500' : 'text-gray-400'}`}>
                    {outOfStock ? 'Out of stock' : `Stock: ${qty}`}
                  </span>
                  {inCart > 0 && (
                    <span className="badge-blue">{inCart} in cart</span>
                  )}
                </div>
              </button>
            );
          })}
          {products.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center py-16 text-gray-400">
              <ShoppingCart size={40} className="mb-2 text-brand-200" />
              <p className="font-heading">No products found</p>
            </div>
          )}
        </div>
      </div>

      {/* Cart */}
      <div className="w-80 flex flex-col bg-white rounded-2xl border border-brand-100 shadow-sm shrink-0">
        <div className="px-4 py-3 border-b border-brand-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingCart size={18} className="text-brand-600" />
            <span className="font-heading font-bold text-brand-800">Cart</span>
          </div>
          {itemCount > 0 && (
            <span className="badge-blue">{itemCount} item{itemCount !== 1 ? 's' : ''}</span>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 py-10">
              <ShoppingCart size={32} className="mb-2 text-brand-200" />
              <p className="text-sm font-heading">Cart is empty</p>
              <p className="text-xs">Tap a product to add</p>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.productId} className="flex items-center gap-2 bg-brand-50 rounded-xl p-2">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-brand-800 truncate">{item.name}</p>
                  <p className="text-xs text-brand-500">{formatCurrency(item.unitPrice)} / {item.unit}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => updateQty(item.productId, item.quantity - 1)}
                    className="w-6 h-6 rounded-lg bg-white border border-brand-200 flex items-center justify-center hover:bg-brand-50"
                  >
                    <Minus size={10} className="text-brand-600" />
                  </button>
                  <span className="w-6 text-center text-sm font-semibold text-brand-800">{item.quantity}</span>
                  <button
                    onClick={() => item.quantity < item.maxQty && updateQty(item.productId, item.quantity + 1)}
                    disabled={item.quantity >= item.maxQty}
                    className="w-6 h-6 rounded-lg bg-white border border-brand-200 flex items-center justify-center hover:bg-brand-50 disabled:opacity-40"
                  >
                    <Plus size={10} className="text-brand-600" />
                  </button>
                  <button onClick={() => removeItem(item.productId)} className="ml-1">
                    <Trash2 size={13} className="text-red-400 hover:text-red-600" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t border-brand-100">
          <div className="flex justify-between mb-3">
            <span className="font-heading font-semibold text-brand-700">Total</span>
            <span className="font-heading font-bold text-xl text-brand-800">{formatCurrency(total)}</span>
          </div>
          <button
            className="btn-primary w-full py-3 text-base"
            disabled={items.length === 0}
            onClick={() => setCheckoutOpen(true)}
          >
            Checkout
          </button>
        </div>
      </div>

      {/* Checkout Modal */}
      {checkoutOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl">
            <div className="px-6 py-4 border-b border-brand-100">
              <h2 className="font-heading font-bold text-brand-800 text-lg">Checkout</h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <p className="label">Order Total</p>
                <p className="text-3xl font-heading font-bold text-brand-800">{formatCurrency(total)}</p>
              </div>
              <div>
                <label className="label">Amount Tendered</label>
                <input
                  className="input text-lg font-semibold"
                  type="number"
                  placeholder="0.00"
                  value={tendered}
                  onChange={(e) => setTendered(e.target.value)}
                  autoFocus
                />
              </div>
              {tendered && parseFloat(tendered) >= total && (
                <div className="bg-brand-50 rounded-xl p-3 flex justify-between">
                  <span className="text-sm text-brand-600 font-medium">Change</span>
                  <span className="font-heading font-bold text-brand-800">{formatCurrency(change)}</span>
                </div>
              )}
              {tendered && parseFloat(tendered) < total && (
                <div className="bg-red-50 rounded-xl p-3 flex items-center gap-2">
                  <AlertTriangle size={14} className="text-red-500" />
                  <span className="text-sm text-red-600">Amount is less than total</span>
                </div>
              )}
            </div>
            <div className="px-6 pb-6 flex gap-3">
              <button className="btn-outline flex-1" onClick={() => setCheckoutOpen(false)}>Cancel</button>
              <button
                className="btn-primary flex-1 py-2.5"
                onClick={handleCheckout}
                disabled={checkout.isPending}
              >
                {checkout.isPending ? 'Processing...' : 'Confirm Sale'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      {receiptOpen && lastSale && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-brand-100 flex items-center justify-between">
              <h2 className="font-heading font-bold text-brand-800">Receipt</h2>
              <span className="badge-blue">{lastSale.receiptNumber}</span>
            </div>
            <div className="p-4">
              <ReceiptPreview ref={receiptRef} sale={lastSale} />
            </div>
            <div className="px-6 pb-6 flex gap-3">
              <button className="btn-outline flex-1" onClick={() => setReceiptOpen(false)}>
                Close
              </button>
              <button className="btn-primary flex-1" onClick={handlePrint}>
                <Receipt size={14} className="inline mr-1" /> Print
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
