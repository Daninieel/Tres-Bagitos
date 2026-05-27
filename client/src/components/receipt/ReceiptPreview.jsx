import { forwardRef } from 'react';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDateTime } from '../../utils/formatDate';

const Divider = ({ dashed = true }) => (
  <div className={`my-2 border-t ${dashed ? 'border-dashed' : 'border-solid'} border-gray-400`} />
);

const Row = ({ label, value, bold = false }) => (
  <div className={`flex justify-between text-xs ${bold ? 'font-bold' : ''}`}>
    <span>{label}</span>
    <span>{value}</span>
  </div>
);

const ReceiptPreview = forwardRef(function ReceiptPreview({ sale }, ref) {
  if (!sale) return null;

  const itemCount = sale.items?.reduce((sum, i) => sum + i.quantity, 0) ?? 0;

  return (
    <div
      ref={ref}
      style={{ fontFamily: "'Courier New', Courier, monospace", width: '300px' }}
      className="bg-white text-gray-900 text-xs p-4 mx-auto"
    >
      {/* Header */}
      <div className="text-center mb-1">
        <p className="font-bold text-base tracking-widest uppercase">Tres Bagitos</p>
        <p className="text-xs tracking-wide">Family Store</p>
        <p className="text-xs text-gray-500 mt-1">{formatDateTime(sale.createdAt)}</p>
      </div>

      <Divider />

      {/* Receipt number */}
      <div className="flex justify-between text-xs mb-1">
        <span className="text-gray-500">Receipt No.</span>
        <span className="font-bold">{sale.receiptNumber}</span>
      </div>

      <Divider />

      {/* Column headers */}
      <div className="flex text-xs text-gray-500 mb-1">
        <span className="flex-1">ITEM</span>
        <span className="w-8 text-center">QTY</span>
        <span className="w-16 text-right">PRICE</span>
        <span className="w-16 text-right">TOTAL</span>
      </div>

      <Divider dashed={false} />

      {/* Items */}
      <div className="space-y-1.5 mb-1">
        {sale.items?.map((item) => (
          <div key={item.id}>
            <p className="font-medium truncate">{item.productName}</p>
            <div className="flex">
              <span className="flex-1 text-gray-400 text-xs pl-2">@ {formatCurrency(item.unitPrice)}</span>
              <span className="w-8 text-center">{item.quantity}</span>
              <span className="w-16 text-right">{formatCurrency(item.unitPrice)}</span>
              <span className="w-16 text-right font-medium">{formatCurrency(item.subtotal)}</span>
            </div>
          </div>
        ))}
      </div>

      <Divider dashed={false} />

      {/* Totals */}
      <div className="space-y-0.5">
        <Row label={`${itemCount} item${itemCount !== 1 ? 's' : ''}`} value="" />
        <div className="flex justify-between font-bold text-sm mt-1">
          <span>TOTAL</span>
          <span>{formatCurrency(sale.totalAmount)}</span>
        </div>
      </div>

      <Divider />

      {/* Payment */}
      <div className="space-y-0.5">
        <Row label="Cash Tendered" value={formatCurrency(sale.amountTendered)} />
        <Row label="Change" value={formatCurrency(sale.change)} bold />
      </div>

      <Divider />

      {/* Footer */}
      <div className="text-center space-y-0.5 mt-1">
        <p className="text-xs">Thank you for your purchase!</p>
        <p className="text-xs text-gray-500">We appreciate your support.</p>
        <p className="text-xs text-gray-400 mt-2">--------------------------------</p>
        <p className="text-xs text-gray-500 font-medium">Tres Bagitos Family Store</p>
        <p className="text-xs text-gray-400">--------------------------------</p>
      </div>
    </div>
  );
});

export default ReceiptPreview;
