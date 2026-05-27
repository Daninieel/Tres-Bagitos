import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Package, Search, ImagePlus } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { formatCurrency } from '../utils/formatCurrency';

const EMPTY_FORM = { name: '', description: '', barcode: '', unit: 'pcs', costPrice: '', sellingPrice: '', marginPct: '', initialStock: '' };

export default function InventoryPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // null | 'add' | 'edit'
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const { data } = useQuery({
    queryKey: ['products'],
    queryFn: () => api.get('/products').then((r) => r.data.data),
  });

  const products = (data || []).filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setImageFile(null);
    setImagePreview(null);
    setEditId(null);
    setModal('add');
  };

  const openEdit = (p) => {
    setForm({
      name: p.name,
      description: p.description || '',
      barcode: p.barcode || '',
      unit: p.unit,
      costPrice: p.costPrice,
      sellingPrice: p.sellingPrice,
      marginPct: p.marginPct,
      initialStock: '',
    });
    setImageFile(null);
    setImagePreview(p.imagePath ? `/uploads/${p.imagePath}` : null);
    setEditId(p.id);
    setModal('edit');
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const save = useMutation({
    mutationFn: async () => {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => v !== '' && fd.append(k, v));
      if (imageFile) fd.append('image', imageFile);
      if (modal === 'edit') return api.put(`/products/${editId}`, fd);
      return api.post('/products', fd);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] });
      toast.success(modal === 'edit' ? 'Product updated!' : 'Product added!');
      setModal(null);
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed to save product'),
  });

  const remove = useMutation({
    mutationFn: (id) => api.delete(`/products/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product removed');
    },
    onError: () => toast.error('Failed to remove product'),
  });

  const f = (k) => (e) => setForm((prev) => ({ ...prev, [k]: e.target.value }));

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="relative flex-1 max-w-xs">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-9" placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={openAdd}>
          <Plus size={16} /> Add Product
        </button>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-brand-50 border-b border-brand-100">
              <th className="text-left px-4 py-3 font-heading text-brand-700 font-semibold">Product</th>
              <th className="text-left px-4 py-3 font-heading text-brand-700 font-semibold">Unit</th>
              <th className="text-right px-4 py-3 font-heading text-brand-700 font-semibold">Cost</th>
              <th className="text-right px-4 py-3 font-heading text-brand-700 font-semibold">Price</th>
              <th className="text-right px-4 py-3 font-heading text-brand-700 font-semibold">Margin %</th>
              <th className="text-right px-4 py-3 font-heading text-brand-700 font-semibold">Stock</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-12 text-gray-400">
                  <Package size={32} className="mx-auto mb-2 text-brand-200" />
                  <p className="font-heading">No products yet</p>
                </td>
              </tr>
            ) : (
              products.map((p, i) => (
                <tr key={p.id} className={`border-b border-gray-50 hover:bg-brand-50 transition-colors ${i % 2 === 0 ? '' : 'bg-gray-50/40'}`}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-brand-100 overflow-hidden shrink-0">
                        {p.imagePath ? (
                          <img src={`/uploads/${p.imagePath}`} alt={p.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package size={14} className="text-brand-400" />
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-brand-800">{p.name}</p>
                        {p.description && <p className="text-xs text-gray-400 truncate max-w-[200px]">{p.description}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{p.unit}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{formatCurrency(p.costPrice)}</td>
                  <td className="px-4 py-3 text-right font-semibold text-brand-700">{formatCurrency(p.sellingPrice)}</td>
                  <td className="px-4 py-3 text-right">{parseFloat(p.marginPct).toFixed(1)}%</td>
                  <td className="px-4 py-3 text-right">
                    <span className={`badge-${p.stock?.quantity <= 5 ? 'red' : p.stock?.quantity <= 10 ? 'yellow' : 'blue'}`}>
                      {p.stock?.quantity ?? 0}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 justify-end">
                      <button onClick={() => openEdit(p)} className="p-1.5 rounded-lg hover:bg-brand-50 text-brand-500 hover:text-brand-700">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => remove.mutate(p.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-brand-100">
              <h2 className="font-heading font-bold text-brand-800 text-lg">
                {modal === 'add' ? 'Add New Product' : 'Edit Product'}
              </h2>
            </div>
            <div className="p-6 space-y-4">
              {/* Image Upload */}
              <div>
                <label className="label">Product Image</label>
                <label className="flex flex-col items-center justify-center w-full h-32 rounded-xl border-2 border-dashed border-brand-200 bg-brand-50 hover:bg-brand-100 cursor-pointer transition-colors overflow-hidden">
                  {imagePreview ? (
                    <img src={imagePreview} alt="preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center text-brand-400">
                      <ImagePlus size={24} className="mb-1" />
                      <p className="text-xs">Click to upload photo</p>
                    </div>
                  )}
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="label">Product Name *</label>
                  <input className="input" value={form.name} onChange={f('name')} placeholder="e.g. Joy Dishwashing Liquid" />
                </div>
                <div className="col-span-2">
                  <label className="label">Description</label>
                  <input className="input" value={form.description} onChange={f('description')} placeholder="Short description" />
                </div>
                <div>
                  <label className="label">Barcode</label>
                  <input className="input" value={form.barcode} onChange={f('barcode')} placeholder="Optional" />
                </div>
                <div>
                  <label className="label">Unit</label>
                  <select className="input" value={form.unit} onChange={f('unit')}>
                    {['pcs', 'bottle', 'sachet', 'pack', 'kg', 'g', 'liter', 'bar', 'box'].map((u) => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Cost Price *</label>
                  <input className="input" type="number" step="0.01" value={form.costPrice} onChange={f('costPrice')} placeholder="0.00" />
                </div>
                <div>
                  <label className="label">Selling Price *</label>
                  <input className="input" type="number" step="0.01" value={form.sellingPrice} onChange={f('sellingPrice')} placeholder="0.00" />
                </div>
                <div>
                  <label className="label">Margin %</label>
                  <input className="input" type="number" step="0.1" value={form.marginPct} onChange={f('marginPct')} placeholder="0" />
                </div>
                {modal === 'add' && (
                  <div>
                    <label className="label">Initial Stock</label>
                    <input className="input" type="number" value={form.initialStock} onChange={f('initialStock')} placeholder="0" />
                  </div>
                )}
              </div>
            </div>
            <div className="px-6 pb-6 flex gap-3">
              <button className="btn-outline flex-1" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn-primary flex-1" onClick={() => save.mutate()} disabled={save.isPending || !form.name || !form.costPrice || !form.sellingPrice}>
                {save.isPending ? 'Saving...' : modal === 'add' ? 'Add Product' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
