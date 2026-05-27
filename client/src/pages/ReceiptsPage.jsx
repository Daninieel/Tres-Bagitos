import { useState, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FileText, Search, Printer } from 'lucide-react';
import api from '../api/axios';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDateTime } from '../utils/formatDate';
import ReceiptPreview from '../components/receipt/ReceiptPreview';
import { useReactToPrint } from 'react-to-print';

export default function ReceiptsPage() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const receiptRef = useRef();

  const { data } = useQuery({
    queryKey: ['receipts'],
    queryFn: () => api.get('/receipts?limit=100').then((r) => r.data.data),
  });

  const receipts = (data || []).filter((r) =>
    r.receiptNumber?.toLowerCase().includes(search.toLowerCase())
  );

  const handlePrint = useReactToPrint({ contentRef: receiptRef });

  return (
    <div className="space-y-4">
      <div className="relative max-w-xs">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input className="input pl-9" placeholder="Search by receipt number..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-brand-50 border-b border-brand-100">
              <th className="text-left px-4 py-3 font-heading text-brand-700 font-semibold">Receipt #</th>
              <th className="text-left px-4 py-3 font-heading text-brand-700 font-semibold">Date & Time</th>
              <th className="text-right px-4 py-3 font-heading text-brand-700 font-semibold">Items</th>
              <th className="text-right px-4 py-3 font-heading text-brand-700 font-semibold">Total</th>
              <th className="text-left px-4 py-3 font-heading text-brand-700 font-semibold">Printed</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {receipts.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-12 text-gray-400">
                  <FileText size={32} className="mx-auto mb-2 text-brand-200" />
                  <p className="font-heading">No receipts yet</p>
                </td>
              </tr>
            ) : (
              receipts.map((r) => (
                <tr key={r.id} className="border-b border-gray-50 hover:bg-brand-50 transition-colors cursor-pointer" onClick={() => setSelected(r.sale)}>
                  <td className="px-4 py-3">
                    <span className="font-mono text-brand-700 font-semibold">{r.receiptNumber}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{formatDateTime(r.createdAt)}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{r.sale?.items?.length ?? 0}</td>
                  <td className="px-4 py-3 text-right font-semibold text-brand-700">{formatCurrency(r.sale?.totalAmount)}</td>
                  <td className="px-4 py-3">
                    {r.printedAt ? <span className="badge-green">Printed</span> : <span className="badge-blue">Not yet</span>}
                  </td>
                  <td className="px-4 py-3">
                    <button className="btn-ghost py-1 px-3 text-xs">View</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Receipt Detail Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-brand-100 flex items-center justify-between">
              <h2 className="font-heading font-bold text-brand-800">Receipt</h2>
              <span className="badge-blue">{selected.receiptNumber}</span>
            </div>
            <div className="p-4">
              <ReceiptPreview ref={receiptRef} sale={selected} />
            </div>
            <div className="px-6 pb-6 flex gap-3">
              <button className="btn-outline flex-1" onClick={() => setSelected(null)}>Close</button>
              <button className="btn-primary flex-1" onClick={handlePrint}>
                <Printer size={14} className="inline mr-1" /> Print
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
