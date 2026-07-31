import React, { useState, useMemo } from 'react';
import { Order } from '../types';
import { 
  Receipt, 
  Search, 
  CreditCard, 
  DollarSign, 
  Smartphone, 
  Calendar, 
  Eye, 
  CheckCircle2, 
  Clock, 
  RefreshCcw,
  User,
  ShoppingBag,
  PhoneCall,
  Building2,
  QrCode
} from 'lucide-react';

interface OrdersViewProps {
  orders: Order[];
  onViewReceipt: (order: Order) => void;
  onUpdateOrderStatus?: (orderId: string, newStatus: Order['status']) => void;
}

export const OrdersView: React.FC<OrdersViewProps> = ({ orders, onViewReceipt, onUpdateOrderStatus }) => {
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  // Compute stats
  const totalRevenue = orders.reduce((acc, o) => acc + (o.status === 'Completed' ? o.totalAmount : 0), 0);
  const completedOrders = orders.filter(o => o.status === 'Completed').length;
  const pendingOrdersCount = orders.filter(o => o.status === 'Pending').length;
  const avgOrderValue = orders.length > 0 ? orders.reduce((a, b) => a + b.totalAmount, 0) / orders.length : 0;

  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          o.orderNumber.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerEmail.toLowerCase().includes(q) ||
          o.items.some(i => i.productName.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [orders, statusFilter, search]);

  const getPaymentIcon = (method: Order['paymentMethod']) => {
    switch (method) {
      case 'EVC Plus': return <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />;
      case 'ZAAD Service': return <Smartphone className="w-3.5 h-3.5 text-amber-400" />;
      case 'e-Dahab': return <QrCode className="w-3.5 h-3.5 text-orange-400" />;
      case 'Bank Transfer': return <Building2 className="w-3.5 h-3.5 text-blue-400" />;
      case 'Cash': return <DollarSign className="w-3.5 h-3.5 text-emerald-400" />;
      case 'Credit Card': return <CreditCard className="w-3.5 h-3.5 text-indigo-400" />;
      case 'Apple Pay': return <Smartphone className="w-3.5 h-3.5 text-slate-200" />;
      default: return <Receipt className="w-3.5 h-3.5 text-purple-400" />;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Pending Orders Alert Banner */}
      {pendingOrdersCount > 0 && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3 text-amber-300">
          <div className="flex items-center gap-3 text-xs font-semibold">
            <Clock className="w-5 h-5 text-amber-400 shrink-0 animate-pulse" />
            <div>
              <p className="font-bold text-white text-sm">Waxaa jira {pendingOrdersCount} dalab oo sugaya oggolaanshaha Maamulaha (Pending Approval)</p>
              <p className="text-amber-400/80">Kallaba EVC Plus (613354157) ama Mobile Money ka dib marka aad xaqiijiso taabo "Approve Order".</p>
            </div>
          </div>
          <button
            onClick={() => setStatusFilter('Pending')}
            className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs rounded-lg transition-all shrink-0 shadow-md"
          >
            Eeg Pending Orders ({pendingOrdersCount})
          </button>
        </div>
      )}

      {/* Top Header & Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Sales Volume</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-white">
            ${totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">{orders.length} orders recorded</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Completed Orders</span>
            <CheckCircle2 className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-white">
            {completedOrders}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">100% fulfill rate</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Average Order Value (AOV)</span>
            <ShoppingBag className="w-4 h-4 text-purple-400" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-white">
            ${avgOrderValue.toFixed(2)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Per transaction average</div>
        </div>

      </div>

      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-4 rounded-xl">
        <div className="relative flex-1 w-full sm:max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search order #, customer, or product..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
          >
            <option value="All">All Order Statuses</option>
            <option value="Pending">⏳ Pending Approval</option>
            <option value="Completed">✅ Completed</option>
            <option value="Processing">Processing</option>
            <option value="Refunded">Refunded</option>
          </select>
        </div>
      </div>

      {/* Orders List Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-slate-400 text-[11px] font-semibold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Order ID & Date</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Line Items</th>
                <th className="py-3.5 px-4">Total Amount</th>
                <th className="py-3.5 px-4">Payment Method</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No sales orders matched your search criteria.
                  </td>
                </tr>
              ) : (
                filteredOrders.map(order => (
                  <tr key={order.id} className="hover:bg-slate-850/50 transition-colors">
                    
                    {/* Order ID & Date */}
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-bold text-slate-100">{order.orderNumber}</div>
                      <div className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3 h-3 text-slate-500" />
                        <span>{new Date(order.timestamp).toLocaleString()}</span>
                      </div>
                    </td>

                    {/* Customer */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-200">{order.customerName}</div>
                      <div className="text-[10px] text-slate-400">{order.customerEmail}</div>
                    </td>

                    {/* Line Items */}
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="line-clamp-1 font-medium text-slate-300">
                        {order.items.map(i => `${i.quantity}x ${i.productName}`).join(', ')}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {order.items.reduce((acc, i) => acc + i.quantity, 0)} total items
                      </div>
                    </td>

                    {/* Total Amount */}
                    <td className="py-3.5 px-4">
                      <div className="font-extrabold text-slate-100 text-sm">
                        ${order.totalAmount.toFixed(2)}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Tax: ${order.tax.toFixed(2)}
                      </div>
                    </td>

                    {/* Payment Method */}
                    <td className="py-3.5 px-4">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-950 border border-slate-800 text-slate-300 text-[11px]">
                        {getPaymentIcon(order.paymentMethod)}
                        <span>{order.paymentMethod}</span>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                        order.status === 'Completed'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : order.status === 'Pending'
                          ? 'bg-amber-500/10 text-amber-300 border-amber-500/40 animate-pulse'
                          : order.status === 'Processing'
                          ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                      }`}>
                        {order.status === 'Pending' && <Clock className="w-3 h-3 text-amber-400" />}
                        {order.status}
                      </span>
                    </td>

                    {/* Actions: Approve Order + View Receipt */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        {order.status === 'Pending' && onUpdateOrderStatus && (
                          <button
                            onClick={() => onUpdateOrderStatus(order.id, 'Completed')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold rounded-lg text-xs shadow-md shadow-emerald-600/30 border border-emerald-400/30 transition-all active:scale-95"
                            title="Approve Order & Confirm Payment"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                            <span>Approve Order</span>
                          </button>
                        )}
                        <button
                          onClick={() => onViewReceipt(order)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Receipt</span>
                        </button>
                      </div>
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
