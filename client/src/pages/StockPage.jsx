import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Minus, RotateCcw, AlertTriangle, Package } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { formatDate } from '../utils/formatDate';

export default function StockPage() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null); // null | { productId, name, current }
  const [adjForm, setAdjForm] = useState({ type: 'IN', quantity: '', reason: '' });
  const [historyModal, setHistoryModal] = useState(null);

  const { data } = useQuery({
    queryKey: ['stock'],
    queryFn: () => api.get('/stock').then((r) => r.data.data),
  });

  const { data: historyData } = useQuery({
    queryKey: ['stock-history', historyModal?.productId],
    queryFn: () => api.get(`/stock/${historyModal.productId}/history`).then((r) => r.data.data),
    enabled: !!historyModal,
  });

  const adjust = useMutation({
    mutationFn: () => api.post(`/stock/${modal.productId}/adjust`, {
      type: adjForm.type,
      quantity: parseInt(adjForm.quantity),
      reason: adjForm.reason,
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock'] });
      qc.invalidateQueries({ queryKey: ['products'] });
      toast.success('Stock adjusted!');
      setModal(null);
      setAdjForm({ type: 'IN', quantity: '', reason: '' });
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Adjustment failed'),
  });

  const stocks = data || [];
  const low = stocks.filter((s) => s.quantity <= s.lowStockAlert);

  return (
    <div className="space-y-4">
      {/* Low Stock Alert */}
      {low.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 flex items-start gap-3">
          <AlertTriangle size={18} className="text-yellow-500 mt-0.5 shrink-0" />
          <div>
            <p className="font-heading font-semibold text-yellow-800 text-sm">Low Stock Alert</p>
            <p className="text-yellow-700 text-xs mt-0.5">
              {low.length} product{low.length !== 1 ? 's are' : ' is'} running low:{' '}
              {low.map((s) => s.product?.name).join(', ')}
            </p>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-brand-100">
          <h2 className="font-heading font-bold text-brand-800">Stock Levels</h2>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-brand-50 border-b border-brand-100">
              <th className="text-left px-4 py-3 font-heading text-brand-700 font-semibold">Product</th>
              <th className="text-right px-4 py-3 font-heading text-brand-700 font-semibold">Current Stock</th>
              <th className="text-right px-4 py-3 font-heading text-brand-700 font-semibold">Alert Level</th>
              <th className="text-left px-4 py-3 font-heading text-brand-700 font-semibold">Status</th>
              <th className="text-right px-4 py-3 font-heading text-brand-700 font-semibold">Last Updated</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {stocks.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-12 text-gray-400">
                  <Package size={32} className="mx-auto mb-2 text-brand-200" />
                  <p className="font-heading">No stock data yet</p>
                </td>
              </tr>
            ) : (
              stocks.map((s) => {
                const isLow = s.quantity <= s.lowStockAlert;
                const isOut = s.quantity <= 0;
                return (
                  <tr key={s.id} className="border-b border-gray-50 hover:bg-brand-50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-brand-800">{s.product?.name}</p>
                      <p className="text-xs text-gray-400">{s.product?.unit}</p>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className={`font-bold text-lg ${isOut ? 'text-red-500' : isLow ? 'text-yellow-500' : 'text-brand-700'}`}>
                        {s.quantity}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-gray-500">{s.lowStockAlert}</td>
                    <td className="px-4 py-3">
                      {isOut ? (
                        <span className="badge-red">Out of Stock</span>
                      ) : isLow ? (
                        <span className="badge-yellow">Low Stock</span>
                      ) : (
                        <span className="badge-green">Good</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-400 text-xs">{formatDate(s.updatedAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        <button
                          onClick={() => setHistoryModal({ productId: s.productId, name: s.product?.name })}
                          className="p-1.5 rounded-lg hover:bg-brand-50 text-gray-400 hover:text-brand-600 text-xs font-medium"
                        >
                          History
                        </button>
                        <button
                          onClick={() => setModal({ productId: s.productId, name: s.product?.name, current: s.quantity })}
                          className="btn-outline py-1 px-3 text-xs"
                        >
                          Adjust
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Adjust Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl">
            <div className="px-6 py-4 border-b border-brand-100">
              <h2 className="font-heading font-bold text-brand-800">Adjust Stock</h2>
              <p className="text-sm text-gray-500">{modal.name} — Current: {modal.current}</p>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="label">Adjustment Type</label>
                <div className="flex gap-2">
                  {[{ v: 'IN', label: 'Add Stock', icon: Plus }, { v: 'OUT', label: 'Remove Stock', icon: Minus }, { v: 'CORRECTION', label: 'Set to', icon: RotateCcw }].map(({ v, label, icon: Icon }) => (
                    <button
                      key={v}
                      onClick={() => setAdjForm((p) => ({ ...p, type: v }))}
                      className={`flex-1 py-2 rounded-xl text-xs font-semibold flex flex-col items-center gap-1 border-2 transition-colors ${adjForm.type === v ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-gray-200 text-gray-500'}`}
                    >
                      <Icon size={14} />
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="label">Quantity</label>
                <input className="input" type="number" min="0" value={adjForm.quantity} onChange={(e) => setAdjForm((p) => ({ ...p, quantity: e.target.value }))} placeholder="Enter quantity" />
              </div>
              <div>
                <label className="label">Reason (optional)</label>
                <input className="input" value={adjForm.reason} onChange={(e) => setAdjForm((p) => ({ ...p, reason: e.target.value }))} placeholder="e.g. Restocked from supplier" />
              </div>
            </div>
            <div className="px-6 pb-6 flex gap-3">
              <button className="btn-outline flex-1" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn-primary flex-1" onClick={() => adjust.mutate()} disabled={adjust.isPending || !adjForm.quantity}>
                {adjust.isPending ? 'Saving...' : 'Adjust'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History Modal */}
      {historyModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl max-h-[80vh] overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-brand-100 flex items-center justify-between">
              <div>
                <h2 className="font-heading font-bold text-brand-800">Stock History</h2>
                <p className="text-sm text-gray-500">{historyModal.name}</p>
              </div>
              <button onClick={() => setHistoryModal(null)} className="text-gray-400 hover:text-gray-600 text-sm font-medium">Close</button>
            </div>
            <div className="overflow-y-auto flex-1 p-4 space-y-2">
              {(historyData || []).length === 0 ? (
                <p className="text-center text-gray-400 py-8">No adjustments recorded yet</p>
              ) : (
                (historyData || []).map((a) => (
                  <div key={a.id} className="flex items-center justify-between bg-brand-50 rounded-xl px-4 py-2.5">
                    <div>
                      <span className={`text-xs font-semibold ${a.type === 'IN' ? 'text-green-600' : a.type === 'OUT' ? 'text-red-500' : 'text-brand-600'}`}>
                        {a.type}
                      </span>
                      {a.reason && <p className="text-xs text-gray-500">{a.reason}</p>}
                    </div>
                    <div className="text-right">
                      <p className={`font-bold ${a.type === 'IN' ? 'text-green-600' : 'text-red-500'}`}>
                        {a.type === 'IN' ? '+' : a.type === 'OUT' ? '-' : '='}{a.quantity}
                      </p>
                      <p className="text-xs text-gray-400">{formatDate(a.createdAt, 'MMM D, h:mm A')}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
