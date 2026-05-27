import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, BookOpen, ArrowUpCircle, ArrowDownCircle, Pencil, Trash2 } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDateTime } from '../utils/formatDate';

const EMPTY = { type: 'CASH_IN', category: '', description: '', amount: '', entryDate: '' };

const CATEGORIES = {
  CASH_IN: ['Sales', 'Investment', 'Loan', 'Refund Received', 'Other Income'],
  CASH_OUT: ['Supplier Payment', 'Utilities', 'Rent', 'Labor', 'Miscellaneous Expense', 'Other'],
};

export default function LedgerPage() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [filterType, setFilterType] = useState('');

  const { data: entriesData } = useQuery({
    queryKey: ['ledger', filterType],
    queryFn: () => api.get(`/ledger?limit=100${filterType ? `&type=${filterType}` : ''}`).then((r) => r.data.data),
  });

  const { data: balanceData } = useQuery({
    queryKey: ['ledger-balance'],
    queryFn: () => api.get('/ledger/balance').then((r) => r.data.data),
  });

  const save = useMutation({
    mutationFn: () =>
      editId
        ? api.put(`/ledger/${editId}`, form)
        : api.post('/ledger', form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ledger'] });
      qc.invalidateQueries({ queryKey: ['ledger-balance'] });
      toast.success(editId ? 'Entry updated!' : 'Entry added!');
      setModal(null);
      setForm(EMPTY);
      setEditId(null);
    },
    onError: () => toast.error('Failed to save entry'),
  });

  const remove = useMutation({
    mutationFn: (id) => api.delete(`/ledger/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ledger'] });
      qc.invalidateQueries({ queryKey: ['ledger-balance'] });
      toast.success('Entry deleted');
    },
  });

  const openAdd = () => { setForm(EMPTY); setEditId(null); setModal(true); };
  const openEdit = (e) => {
    setForm({ type: e.type, category: e.category, description: e.description || '', amount: e.amount, entryDate: '' });
    setEditId(e.id);
    setModal(true);
  };

  const f = (k) => (ev) => setForm((p) => ({ ...p, [k]: ev.target.value }));
  const entries = entriesData || [];
  const balance = balanceData;

  return (
    <div className="space-y-4">
      {/* Balance Cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Cash In', value: balance?.cash_in, icon: ArrowUpCircle, color: 'text-green-600', bg: 'bg-green-50 border-green-100' },
          { label: 'Total Cash Out', value: balance?.cash_out, icon: ArrowDownCircle, color: 'text-red-500', bg: 'bg-red-50 border-red-100' },
          { label: 'Running Balance', value: balance?.balance, icon: BookOpen, color: 'text-brand-700', bg: 'bg-brand-50 border-brand-100' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className={`rounded-2xl border p-5 flex items-center gap-4 ${bg}`}>
            <Icon size={24} className={color} />
            <div>
              <p className="text-xs text-gray-500 font-medium">{label}</p>
              <p className={`font-heading font-bold text-xl ${color}`}>{formatCurrency(value || 0)}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {[{ v: '', label: 'All' }, { v: 'CASH_IN', label: 'Cash In' }, { v: 'CASH_OUT', label: 'Cash Out' }].map(({ v, label }) => (
            <button
              key={v}
              onClick={() => setFilterType(v)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${filterType === v ? 'bg-brand-600 text-white' : 'bg-white border border-brand-200 text-brand-600 hover:bg-brand-50'}`}
            >
              {label}
            </button>
          ))}
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={openAdd}>
          <Plus size={16} /> New Entry
        </button>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-brand-50 border-b border-brand-100">
              <th className="text-left px-4 py-3 font-heading text-brand-700 font-semibold">Date</th>
              <th className="text-left px-4 py-3 font-heading text-brand-700 font-semibold">Type</th>
              <th className="text-left px-4 py-3 font-heading text-brand-700 font-semibold">Category</th>
              <th className="text-left px-4 py-3 font-heading text-brand-700 font-semibold">Description</th>
              <th className="text-right px-4 py-3 font-heading text-brand-700 font-semibold">Amount</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {entries.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-12 text-gray-400">
                  <BookOpen size={32} className="mx-auto mb-2 text-brand-200" />
                  <p className="font-heading">No entries yet</p>
                </td>
              </tr>
            ) : (
              entries.map((e) => (
                <tr key={e.id} className="border-b border-gray-50 hover:bg-brand-50 transition-colors">
                  <td className="px-4 py-3 text-gray-500 text-xs">{formatDateTime(e.entryDate)}</td>
                  <td className="px-4 py-3">
                    {e.type === 'CASH_IN' ? (
                      <span className="badge-green flex items-center gap-1 w-fit">
                        <ArrowUpCircle size={11} /> Cash In
                      </span>
                    ) : (
                      <span className="badge-red flex items-center gap-1 w-fit">
                        <ArrowDownCircle size={11} /> Cash Out
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{e.category}</td>
                  <td className="px-4 py-3 text-gray-400">{e.description || '—'}</td>
                  <td className={`px-4 py-3 text-right font-semibold ${e.type === 'CASH_IN' ? 'text-green-600' : 'text-red-500'}`}>
                    {e.type === 'CASH_IN' ? '+' : '-'}{formatCurrency(e.amount)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 justify-end">
                      <button onClick={() => openEdit(e)} className="p-1.5 rounded-lg hover:bg-brand-50 text-brand-500"><Pencil size={13} /></button>
                      <button onClick={() => remove.mutate(e.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500"><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl">
            <div className="px-6 py-4 border-b border-brand-100">
              <h2 className="font-heading font-bold text-brand-800">{editId ? 'Edit Entry' : 'New Ledger Entry'}</h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="label">Type</label>
                <div className="flex gap-2">
                  {[{ v: 'CASH_IN', label: 'Cash In', color: 'text-green-600 border-green-400 bg-green-50' }, { v: 'CASH_OUT', label: 'Cash Out', color: 'text-red-500 border-red-400 bg-red-50' }].map(({ v, label, color }) => (
                    <button
                      key={v}
                      onClick={() => setForm((p) => ({ ...p, type: v, category: '' }))}
                      className={`flex-1 py-2 rounded-xl text-sm font-semibold border-2 transition-colors ${form.type === v ? color : 'border-gray-200 text-gray-500'}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="label">Category</label>
                <select className="input" value={form.category} onChange={f('category')}>
                  <option value="">Select category</option>
                  {CATEGORIES[form.type].map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Description (optional)</label>
                <input className="input" value={form.description} onChange={f('description')} placeholder="Notes..." />
              </div>
              <div>
                <label className="label">Amount</label>
                <input className="input" type="number" step="0.01" value={form.amount} onChange={f('amount')} placeholder="0.00" />
              </div>
            </div>
            <div className="px-6 pb-6 flex gap-3">
              <button className="btn-outline flex-1" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn-primary flex-1" onClick={() => save.mutate()} disabled={save.isPending || !form.category || !form.amount}>
                {save.isPending ? 'Saving...' : 'Save Entry'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
