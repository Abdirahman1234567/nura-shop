import React from 'react';
import { ProductItem, Order, ActivityLog, ViewTab } from '../types';
import { 
  BarChart3, 
  TrendingUp, 
  DollarSign, 
  ShoppingBag, 
  Package, 
  AlertTriangle, 
  CheckCircle2, 
  Plus, 
  Store,
  ArrowUpRight,
  PieChart as PieIcon,
  Activity,
  Layers,
  Sparkles
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  BarChart, 
  Bar, 
  Cell, 
  PieChart, 
  Pie 
} from 'recharts';

interface DashboardViewProps {
  products: ProductItem[];
  orders: Order[];
  activities: ActivityLog[];
  onOpenCreateModal: () => void;
  onSelectTab: (tab: ViewTab) => void;
}

// Chart Data Generators
const REVENUE_TIMELINE = [
  { day: 'Mon', revenue: 2450, orders: 12 },
  { day: 'Tue', revenue: 3120, orders: 18 },
  { day: 'Wed', revenue: 1980, orders: 9 },
  { day: 'Thu', revenue: 4200, orders: 24 },
  { day: 'Fri', revenue: 5600, orders: 32 },
  { day: 'Sat', revenue: 6890, orders: 41 },
  { day: 'Sun', revenue: 4850, orders: 28 },
];

const CATEGORY_COLORS = [
  '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#06b6d4', '#84cc16'
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  products,
  orders,
  activities,
  onOpenCreateModal,
  onSelectTab
}) => {
  // Key KPIs calculations
  const totalRevenue = orders.reduce((acc, o) => acc + o.totalAmount, 0) + products.reduce((acc, p) => acc + p.revenue, 0);
  const totalOrdersCount = orders.length + products.reduce((acc, p) => acc + p.salesCount, 0);
  const avgOrderValue = totalOrdersCount > 0 ? totalRevenue / totalOrdersCount : 0;
  
  const totalCost = products.reduce((acc, p) => acc + (p.costPrice * p.salesCount), 0);
  const grossProfit = totalRevenue - totalCost;
  const grossMarginPct = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;

  const lowStockCount = products.filter(p => p.stock > 0 && p.stock <= p.minStockAlert).length;
  const outOfStockCount = products.filter(p => p.stock <= 0).length;

  // Category breakdown data
  const categoryData = React.useMemo(() => {
    const map: Record<string, number> = {};
    products.forEach(p => {
      map[p.category] = (map[p.category] || 0) + p.revenue;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [products]);

  // Top selling products
  const topProducts = React.useMemo(() => {
    return [...products].sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  }, [products]);

  return (
    <div className="space-y-6">
      
      {/* Dashboard Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">
              Executive Store Analytics & Performance
            </h1>
            <span className="px-2.5 py-0.5 text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-full flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Live Telemetry
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time store revenue velocity, sales margins, stock health alerts, and product leadership.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onSelectTab('shop')}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-md transition-all"
          >
            <Store className="w-4 h-4" />
            <span>Open POS Cashier</span>
          </button>
          
          <button
            onClick={onOpenCreateModal}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold transition-colors"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            <span>New Product</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Sales Revenue */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Sales Revenue</span>
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white">
            ${totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-semibold">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>+18.4% vs last period</span>
          </div>
        </div>

        {/* Total Orders & AOV */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Orders Volume</span>
            <div className="p-2 bg-blue-500/10 text-blue-400 rounded-lg">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white">
            {totalOrdersCount.toLocaleString()} <span className="text-xs font-normal text-slate-400">orders</span>
          </div>
          <div className="text-[11px] text-slate-400">
            Average Order Value: <strong className="text-slate-200">${avgOrderValue.toFixed(2)}</strong>
          </div>
        </div>

        {/* Gross Profit & Margin */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Gross Profit Margin</span>
            <div className="p-2 bg-purple-500/10 text-purple-400 rounded-lg">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-purple-400">
            {grossMarginPct.toFixed(1)}%
          </div>
          <div className="text-[11px] text-slate-400">
            Gross Profit: <strong className="text-slate-200">${grossProfit.toLocaleString('en-US', { maximumFractionDigits: 0 })}</strong>
          </div>
        </div>

        {/* Inventory Stock Health */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Stock Health Status</span>
            <div className="p-2 bg-amber-500/10 text-amber-400 rounded-lg">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-extrabold text-white">{products.length}</span>
            <span className="text-xs text-slate-400">Active SKUs</span>
          </div>
          <div className="flex items-center gap-2 text-[11px]">
            <span className="text-amber-400 font-semibold">{lowStockCount} Low</span>
            <span className="text-slate-600">•</span>
            <span className="text-rose-400 font-semibold">{outOfStockCount} Out</span>
          </div>
        </div>

      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Weekly Revenue Trend Area Chart */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-emerald-400" />
                <span>Sales Revenue Trend (Weekly)</span>
              </h3>
              <p className="text-[11px] text-slate-400">Daily gross revenue across POS and online checkouts</p>
            </div>
            <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
              Peak: Sunday ($6.8k)
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_TIMELINE} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} tickFormatter={(v) => `$${v}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#020617', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                  formatter={(value: any) => [`$${value}`, 'Revenue']}
                />
                <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#revenueGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue by Category Pie Chart */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-purple-400" />
              <span>Revenue by Category</span>
            </h3>
            <p className="text-[11px] text-slate-400">Share of total sales volume</p>
          </div>

          <div className="h-48 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#020617', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                  formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Revenue']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-800">
            {categoryData.slice(0, 4).map((cat, idx) => (
              <div key={cat.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[idx % CATEGORY_COLORS.length] }} />
                  <span className="text-slate-300">{cat.name}</span>
                </div>
                <span className="font-semibold text-slate-200">${cat.value.toLocaleString('en-US', { maximumFractionDigits: 0 })}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Leaderboard & Activity Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Top Products Leaderboard */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>Top Best-Selling Products</span>
            </h3>
            <button
              onClick={() => onSelectTab('inventory')}
              className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              View Inventory →
            </button>
          </div>

          <div className="space-y-3">
            {topProducts.map((p, idx) => (
              <div key={p.id} className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800/80">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-slate-800 text-slate-300 text-xs font-bold flex items-center justify-center">
                    #{idx + 1}
                  </span>
                  <img src={p.image} alt={p.name} className="w-9 h-9 rounded-lg object-cover bg-slate-900" />
                  <div>
                    <div className="font-bold text-slate-100 text-xs line-clamp-1">{p.name}</div>
                    <div className="text-[10px] text-slate-400">{p.salesCount} sold • SKU: {p.sku}</div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-extrabold text-emerald-400 text-xs">${p.revenue.toLocaleString('en-US', { maximumFractionDigits: 0 })}</div>
                  <div className="text-[10px] text-slate-500">${p.price} each</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Store Activity Stream */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-400" />
              <span>Live Audit & Store Activity Log</span>
            </h3>
            <span className="text-[10px] text-slate-500">Auto-updating</span>
          </div>

          <div className="space-y-3">
            {activities.slice(0, 5).map(act => (
              <div key={act.id} className="flex items-start gap-3 p-3 bg-slate-950 rounded-xl border border-slate-800/80">
                <div className={`p-2 rounded-lg mt-0.5 ${
                  act.type === 'sale' ? 'bg-emerald-500/10 text-emerald-400' :
                  act.type === 'inventory_alert' ? 'bg-amber-500/10 text-amber-400' :
                  act.type === 'restock' ? 'bg-blue-500/10 text-blue-400' : 'bg-purple-500/10 text-purple-400'
                }`}>
                  <Activity className="w-3.5 h-3.5" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200">{act.title}</span>
                    <span className="text-[10px] text-slate-500">{act.timestamp}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{act.detail}</p>
                </div>

                {act.amount && (
                  <span className="text-xs font-bold text-emerald-400 whitespace-nowrap">
                    +${act.amount.toFixed(2)}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
