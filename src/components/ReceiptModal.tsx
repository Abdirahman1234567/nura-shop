import React from 'react';
import { Order, StoreSettings } from '../types';
import { X, Store, CheckCircle2, Printer } from 'lucide-react';

interface ReceiptModalProps {
  order: Order | null;
  onClose: () => void;
  storeSettings?: StoreSettings;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ order, onClose, storeSettings }) => {
  if (!order) return null;

  const handlePrint = () => {
    window.print();
  };

  const storeName = storeSettings?.storeName || 'Nura Shop';
  const tagline = storeSettings?.tagline || 'Retail Shop & POS';
  const address = storeSettings?.address || 'Mogadishu, Somalia';
  const phone = storeSettings?.phone || '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Digital Sales Receipt</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Receipt Paper Simulation Body */}
        <div className="p-6 bg-slate-950 space-y-6 font-mono text-xs text-slate-300">
          
          {/* Store Brand Header */}
          <div className="text-center space-y-1">
            <div className="inline-flex p-2 rounded-xl bg-emerald-500/10 text-emerald-400 mb-1">
              <Store className="w-6 h-6" />
            </div>
            <h2 className="text-base font-bold text-white tracking-wide uppercase">{storeName}</h2>
            <p className="text-[10px] text-slate-400">{tagline}</p>
            <p className="text-[10px] text-slate-500">{address} {phone ? `• Tel: ${phone}` : ''}</p>
            <p className="text-[10px] text-emerald-400 font-semibold pt-1">Official Payment Confirmation</p>
          </div>

          <div className="border-b border-dashed border-slate-800" />

          {/* Transaction Metadata */}
          <div className="space-y-1 text-[11px]">
            <div className="flex justify-between">
              <span className="text-slate-500">Order Number:</span>
              <span className="font-bold text-slate-200">{order.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Date & Time:</span>
              <span className="text-slate-300">{new Date(order.timestamp).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Customer:</span>
              <span className="text-slate-300">{order.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Payment:</span>
              <span className="text-slate-300 font-bold">{order.paymentMethod}</span>
            </div>
          </div>

          <div className="border-b border-dashed border-slate-800" />

          {/* Line Items */}
          <div className="space-y-2">
            <div className="flex justify-between text-[10px] text-slate-500 uppercase font-bold">
              <span>Item description</span>
              <span>Total</span>
            </div>

            {order.items.map((item, idx) => (
              <div key={idx} className="flex justify-between gap-4">
                <div>
                  <div className="font-bold text-slate-200">{item.productName}</div>
                  <div className="text-[10px] text-slate-500">{item.quantity} x ${item.unitPrice.toFixed(2)}</div>
                </div>
                <div className="font-bold text-slate-200">${item.totalPrice.toFixed(2)}</div>
              </div>
            ))}
          </div>

          <div className="border-b border-dashed border-slate-800" />

          {/* Bill Totals */}
          <div className="space-y-1 text-right text-[11px]">
            <div className="flex justify-between text-slate-400">
              <span>Subtotal:</span>
              <span>${order.subtotal.toFixed(2)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-400">
                <span>Discount Saved:</span>
                <span>-${order.discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-400">
              <span>Sales Tax ({storeSettings?.taxRate ? `${storeSettings.taxRate}%` : 'No Tax 0%'}):</span>
              <span>${order.tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-white pt-2 border-t border-slate-800">
              <span>Total Paid:</span>
              <span className="text-emerald-400">${order.totalAmount.toFixed(2)}</span>
            </div>
          </div>

          {/* Barcode Simulation */}
          <div className="pt-4 text-center space-y-2 border-t border-dashed border-slate-800">
            <div className="h-10 bg-slate-900 border border-slate-800 rounded flex items-center justify-center gap-1 p-2 overflow-hidden opacity-75">
              {Array.from({ length: 32 }).map((_, i) => (
                <div 
                  key={i} 
                  className={`h-full ${i % 3 === 0 ? 'w-1 bg-slate-400' : i % 2 === 0 ? 'w-0.5 bg-slate-300' : 'w-1.5 bg-slate-500'}`} 
                />
              ))}
            </div>
            <p className="text-[10px] text-slate-500 tracking-widest">{order.orderNumber}</p>
            <p className="text-[10px] text-slate-400 font-sans">Thank you for shopping with us!</p>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-900 flex items-center justify-between gap-2">
          <button
            onClick={handlePrint}
            className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition-colors flex items-center justify-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5 text-emerald-400" />
            <span>Print Receipt</span>
          </button>
          
          <button
            onClick={onClose}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg shadow-md transition-colors"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
