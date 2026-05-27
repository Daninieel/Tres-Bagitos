import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  TrendingUp, ShoppingBag, DollarSign, PieChart,
  FileSpreadsheet, FileText, Calendar,
} from 'lucide-react';
import api from '../api/axios';
import { formatCurrency } from '../utils/formatCurrency';

const PERIODS = [
  { v: 'day',   label: 'Today' },
  { v: 'week',  label: 'This Week' },
  { v: 'month', label: 'This Month' },
  { v: 'year',  label: 'This Year' },
];

export default function ReportsPage() {
  const [period, setPeriod] = useState('day');
  const [customMargin, setCustomMargin] = useState('');
  const [editingMargin, setEditingMargin] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['report-summary', period],
    queryFn: () => api.get(`/reports/summary?period=${period}`).then((r) => r.data.data),
  });

  const { data: breakdown } = useQuery({
    queryKey: ['report-breakdown', period],
    queryFn: () => {
      if (!data) return [];
      return api.get(`/reports/sales-breakdown?from=${data.from}&to=${data.to}`).then((r) => r.data.data);
    },
    enabled: !!data,
  });

  const downloadFile = async (type) => {
    const url = `/api/reports/export/${type}?period=${period}`;
    const resp = await fetch(url);
    const blob = await resp.blob();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `tres-bagitos-report.${type === 'excel' ? 'xlsx' : 'pdf'}`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const displayMargin = editingMargin
    ? customMargin
    : customMargin
    ? parseFloat(customMargin).toFixed(2)
    : data
    ? data.marginPct.toFixed(2)
    : '0.00';

  const cards = data
    ? [
        { label: 'Net Sales',           value: formatCurrency(data.netSales),    icon: ShoppingBag,  color: 'text-brand-600', bg: 'bg-brand-50 border-brand-100' },
        { label: 'Cost of Goods Sold',  value: formatCurrency(data.cogs),        icon: DollarSign,   color: 'text-gray-600',  bg: 'bg-gray-50 border-gray-100' },
        { label: 'Gross Margin',        value: formatCurrency(data.grossMargin), icon: TrendingUp,   color: 'text-green-600', bg: 'bg-green-50 border-green-100' },
        { label: 'Expenses',            value: formatCurrency(data.expenses),    icon: PieChart,     color: 'text-red-500',   bg: 'bg-red-50 border-red-100' },
        { label: 'Net Profit',          value: formatCurrency(data.netProfit),   icon: TrendingUp,   color: data.netProfit >= 0 ? 'text-green-700' : 'text-red-600', bg: data.netProfit >= 0 ? 'bg-green-50 border-green-100' : 'bg-red-50 border-red-100' },
        { label: 'Total Transactions',  value: data.saleCount,                   icon: Calendar,     color: 'text-brand-600', bg: 'bg-brand-50 border-brand-100' },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Period Filter */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-2">
          {PERIODS.map(({ v, label }) => (
            <button
              key={v}
              onClick={() => setPeriod(v)}
              className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all ${period === v ? 'bg-brand-600 text-white shadow-sm' : 'bg-white border border-brand-200 text-brand-600 hover:bg-brand-50'}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => downloadFile('excel')}
            className="btn-outline flex items-center gap-2 py-2"
          >
            <FileSpreadsheet size={15} /> Export Excel
          </button>
          <button
            onClick={() => downloadFile('pdf')}
            className="btn-primary flex items-center gap-2 py-2"
          >
            <FileText size={15} /> Export PDF
          </button>
        </div>
      </div>

      {/* Margin Editor */}
      <div className="card flex items-center justify-between">
        <div>
          <p className="font-heading font-bold text-brand-800">Sales Margin</p>
          <p className="text-xs text-gray-400 mt-0.5">You can override the margin % for this report view</p>
        </div>
        <div className="flex items-center gap-2">
          {editingMargin ? (
            <>
              <input
                className="input w-24 text-right"
                type="number"
                step="0.1"
                value={customMargin}
                onChange={(e) => setCustomMargin(e.target.value)}
                autoFocus
              />
              <span className="text-brand-600 font-semibold">%</span>
              <button className="btn-primary py-1.5 px-3 text-xs" onClick={() => setEditingMargin(false)}>Set</button>
            </>
          ) : (
            <>
              <span className="font-heading font-bold text-2xl text-brand-700">{displayMargin}%</span>
              <button className="btn-outline py-1.5 px-3 text-xs" onClick={() => { setCustomMargin(displayMargin); setEditingMargin(true); }}>
                Edit Margin
              </button>
            </>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card animate-pulse h-24 bg-gray-100" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className={`rounded-2xl border p-5 ${bg}`}>
              <div className="flex items-center gap-2 mb-2">
                <Icon size={16} className={color} />
                <p className="text-xs font-medium text-gray-500">{label}</p>
              </div>
              <p className={`font-heading font-bold text-2xl ${color}`}>{value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Breakdown Table */}
      {breakdown && breakdown.length > 0 && (
        <div className="card p-0 overflow-hidden">
          <div className="px-5 py-4 border-b border-brand-100">
            <h2 className="font-heading font-bold text-brand-800">Sales by Product</h2>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-brand-50 border-b border-brand-100">
                <th className="text-left px-4 py-3 font-heading text-brand-700 font-semibold">Product</th>
                <th className="text-right px-4 py-3 font-heading text-brand-700 font-semibold">Qty Sold</th>
                <th className="text-right px-4 py-3 font-heading text-brand-700 font-semibold">Total Sales</th>
                <th className="text-right px-4 py-3 font-heading text-brand-700 font-semibold">Total Cost</th>
                <th className="text-right px-4 py-3 font-heading text-brand-700 font-semibold">Gross Margin</th>
              </tr>
            </thead>
            <tbody>
              {breakdown.map((b) => (
                <tr key={b.productId} className="border-b border-gray-50 hover:bg-brand-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-brand-800">{b.productName}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{b.totalQty}</td>
                  <td className="px-4 py-3 text-right font-semibold text-brand-700">{formatCurrency(b.totalSales)}</td>
                  <td className="px-4 py-3 text-right text-gray-500">{formatCurrency(b.totalCost)}</td>
                  <td className={`px-4 py-3 text-right font-semibold ${b.grossMargin >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                    {formatCurrency(b.grossMargin)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data && breakdown?.length === 0 && (
        <div className="card text-center py-12 text-gray-400">
          <TrendingUp size={40} className="mx-auto mb-2 text-brand-200" />
          <p className="font-heading font-semibold">No sales recorded for this period</p>
          <p className="text-sm mt-1">Complete a sale in the Point of Sale to see your report here.</p>
        </div>
      )}
    </div>
  );
}
