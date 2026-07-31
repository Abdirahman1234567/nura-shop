import React, { useState, useMemo } from 'react';
import { ProductItem, ProductStatus } from '../types';
import { 
  Package, 
  AlertTriangle, 
  DollarSign, 
  TrendingUp, 
  Plus, 
  Edit3, 
  Trash2, 
  RotateCcw, 
  Search, 
  Filter,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Sparkles,
  ArrowUpDown
} from 'lucide-react';

interface InventoryViewProps {
  products: ProductItem[];
  onOpenCreateModal: () => void;
  onEditProduct: (product: ProductItem) => void;
  onDeleteProduct: (productId: string) => void;
  onQuickRestock: (productId: string, amount: number) => void;
  onSelectProduct: (product: ProductItem) => void;
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  products,
  onOpenCreateModal,
  onEditProduct,
  onDeleteProduct,
  onQuickRestock,
  onSelectProduct
}) => {
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'stock-asc' | 'stock-desc' | 'name' | 'revenue'>('stock-asc');

  // Compute inventory metrics
  const totalItemsCount = products.reduce((acc, p) => acc + p.stock, 0);
  const totalInventoryValue = products.reduce((acc, p) => acc + (p.stock * p.costPrice), 0);
  const totalRetailValue = products.reduce((acc, p) => acc + (p.stock * p.price), 0);
  const lowStockCount = products.filter(p => p.stock > 0 && p.stock <= p.minStockAlert).length;
  const outOfStockCount = products.filter(p => p.stock <= 0).length;

  // Filtered product inventory
  const filteredProducts = useMemo(() => {
    return products
      .filter(p => {
        if (statusFilter === 'Low Stock' && (p.stock > p.minStockAlert || p.stock <= 0)) return false;
        if (statusFilter === 'Out of Stock' && p.stock > 0) return false;
        if (statusFilter === 'In Stock' && (p.stock <= 0 || p.stock <= p.minStockAlert)) return false;

        if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;

        if (search.trim()) {
          const q = search.toLowerCase();
          return (
            p.name.toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            (p.supplier && p.supplier.toLowerCase().includes(q))
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'stock-asc') return a.stock - b.stock;
        if (sortBy === 'stock-desc') return b.stock - a.stock;
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'revenue') return b.revenue - a.revenue;
        return 0;
      });
  }, [products, statusFilter, categoryFilter, search, sortBy]);

  return (
    <div className="space-y-6">
      
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Stock Items */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Total Stock Quantity</span>
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-extrabold text-white">{totalItemsCount.toLocaleString()} <span className="text-xs font-normal text-slate-400">units</span></div>
          <p className="text-[11px] text-slate-400 mt-1">{products.length} distinct SKUs cataloged</p>
        </div>

        {/* Inventory Value (At Cost) */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Inventory Asset Value</span>
            <div className="p-2 bg-blue-500/10 text-blue-400 rounded-lg">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-extrabold text-white">${totalInventoryValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          <p className="text-[11px] text-slate-400 mt-1">Retail Value: ${totalRetailValue.toLocaleString('en-US', { maximumFractionDigits: 0 })}</p>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Low Stock Warnings</span>
            <div className="p-2 bg-amber-500/10 text-amber-400 rounded-lg">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-extrabold text-amber-400">{lowStockCount} <span className="text-xs font-normal text-slate-400">items</span></div>
          <p className="text-[11px] text-slate-400 mt-1">Below minimum reorder threshold</p>
        </div>

        {/* Out of Stock Items */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Out of Stock</span>
            <div className="p-2 bg-rose-500/10 text-rose-400 rounded-lg">
              <XCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-extrabold text-rose-400">{outOfStockCount} <span className="text-xs font-normal text-slate-400">items</span></div>
          <p className="text-[11px] text-slate-400 mt-1">Requires immediate supplier reorder</p>
        </div>

      </div>

      {/* Control Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl">
        
        {/* Search & Status Filters */}
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search SKU, name, or supplier..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
          >
            <option value="All">All Stock Statuses</option>
            <option value="Low Stock">⚠️ Low Stock Alerts</option>
            <option value="Out of Stock">🚨 Out of Stock</option>
            <option value="In Stock">✅ In Stock</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
          >
            <option value="stock-asc">Stock: Lowest First</option>
            <option value="stock-desc">Stock: Highest First</option>
            <option value="name">Product Name (A-Z)</option>
            <option value="revenue">Total Revenue</option>
          </select>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenCreateModal}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition-all shadow-md shadow-emerald-600/20"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product</span>
          </button>
        </div>

      </div>

      {/* Inventory Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-slate-400 text-[11px] font-semibold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Item & SKU</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Unit Price</th>
                <th className="py-3.5 px-4">Cost / Margin</th>
                <th className="py-3.5 px-4">Stock Level</th>
                <th className="py-3.5 px-4">Sales / Revenue</th>
                <th className="py-3.5 px-4 text-right">Inventory Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No products matching current inventory filter criteria.
                  </td>
                </tr>
              ) : (
                filteredProducts.map(product => {
                  const isOutOfStock = product.stock <= 0;
                  const isLowStock = product.stock > 0 && product.stock <= product.minStockAlert;
                  const marginPct = (((product.price - product.costPrice) / product.price) * 100).toFixed(1);

                  return (
                    <tr key={product.id} className="hover:bg-slate-850/50 transition-colors">
                      
                      {/* Item & SKU */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-10 h-10 rounded-lg object-cover bg-slate-950 border border-slate-800 flex-shrink-0"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80';
                            }}
                          />
                          <div>
                            <div 
                              onClick={() => onSelectProduct(product)}
                              className="font-bold text-slate-100 hover:text-emerald-400 cursor-pointer transition-colors"
                            >
                              {product.name}
                            </div>
                            <div className="text-[10px] font-mono text-slate-500 flex items-center gap-2">
                              <span>SKU: {product.sku}</span>
                              {product.supplier && <span>• {product.supplier}</span>}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3 px-4">
                        <span className="px-2.5 py-1 rounded-md bg-slate-950 border border-slate-800 text-slate-300 font-medium text-[11px]">
                          {product.category}
                        </span>
                      </td>

                      {/* Unit Price */}
                      <td className="py-3 px-4 font-bold text-slate-100">
                        ${product.price.toFixed(2)}
                      </td>

                      {/* Cost & Profit Margin */}
                      <td className="py-3 px-4">
                        <div className="text-slate-300">${product.costPrice.toFixed(2)}</div>
                        <div className="text-[10px] text-emerald-400 font-semibold">{marginPct}% profit</div>
                      </td>

                      {/* Stock Level Progress */}
                      <td className="py-3 px-4">
                        <div className="space-y-1 min-w-[120px]">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className={`font-bold ${
                              isOutOfStock ? 'text-rose-400' : isLowStock ? 'text-amber-400' : 'text-slate-200'
                            }`}>
                              {product.stock} units
                            </span>
                            <span className="text-[10px] text-slate-500">Min: {product.minStockAlert}</span>
                          </div>
                          
                          {/* Stock Meter */}
                          <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-800">
                            <div
                              className={`h-full transition-all duration-300 ${
                                isOutOfStock ? 'bg-rose-500' : isLowStock ? 'bg-amber-500' : 'bg-emerald-500'
                              }`}
                              style={{ width: `${Math.min(100, (product.stock / (product.minStockAlert * 3)) * 100)}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Sales & Revenue */}
                      <td className="py-3 px-4">
                        <div className="text-slate-200 font-medium">{product.salesCount} sold</div>
                        <div className="text-[10px] text-slate-400">${product.revenue.toLocaleString('en-US', { maximumFractionDigits: 0 })}</div>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onQuickRestock(product.id, 10)}
                            className="px-2 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded text-[11px] font-medium transition-colors"
                            title="Quick restock +10 units"
                          >
                            +10 Restock
                          </button>
                          
                          <button
                            onClick={() => onEditProduct(product)}
                            className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded transition-colors"
                            title="Edit Product"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => {
                              if (confirm(`Remove "${product.name}" from catalog?`)) {
                                onDeleteProduct(product.id);
                              }
                            }}
                            className="p-1.5 text-slate-400 hover:text-rose-400 bg-slate-800 hover:bg-rose-950/40 rounded transition-colors"
                            title="Delete Product"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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
      </div>

    </div>
  );
};
