import React from 'react';
import { ViewTab } from '../types';
import { 
  Store, 
  Package, 
  Receipt, 
  BarChart3, 
  Search, 
  ShoppingCart, 
  Plus, 
  Settings,
  Lock,
  Unlock,
  ShieldCheck,
  UserCheck,
  LogOut
} from 'lucide-react';

interface NavbarProps {
  currentTab: ViewTab;
  onSelectTab: (tab: ViewTab) => void;
  cartCount: number;
  cartTotal: number;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenCart: () => void;
  onOpenAddProduct: () => void;
  lowStockCount: number;
  storeName: string;
  onOpenSettings: () => void;
  isAdminLoggedIn: boolean;
  onOpenAdminLogin: () => void;
  onLogoutAdmin: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  cartCount,
  cartTotal,
  searchQuery,
  onSearchChange,
  onOpenCart,
  onOpenAddProduct,
  lowStockCount,
  storeName,
  onOpenSettings,
  isAdminLoggedIn,
  onOpenAdminLogin,
  onLogoutAdmin
}) => {
  return (
    <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-slate-100 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => {
                if (isAdminLoggedIn) onOpenSettings();
                else onOpenAdminLogin();
              }}
              className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-cyan-400 p-0.5 shadow-lg shadow-emerald-500/20 hover:scale-105 transition-transform text-left cursor-pointer shrink-0"
              title={isAdminLoggedIn ? "Store Settings" : "Admin / Cashier Login"}
            >
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Store className="w-5 h-5 text-emerald-400" />
              </div>
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                  {storeName || 'Nura Shop'}
                </span>
                {isAdminLoggedIn ? (
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    POS Cashier Active
                  </span>
                ) : (
                  <span className="px-2 py-0.5 text-[10px] font-medium bg-slate-800 text-slate-300 border border-slate-700 rounded-full">
                    Online Customer Store
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                {isAdminLoggedIn ? 'POS Register & Inventory Management' : 'Direct Mobile Money Checkout (EVC / ZAAD / e-Dahab)'}
              </p>
            </div>
          </div>

          {/* Navigation Tabs (Only visible when logged in as Admin / Cashier) */}
          {isAdminLoggedIn ? (
            <nav className="hidden md:flex items-center gap-1 bg-slate-950/80 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => onSelectTab('shop')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  currentTab === 'shop'
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30 font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <Store className="w-4 h-4" />
                <span>POS Cashier</span>
              </button>

              <button
                onClick={() => onSelectTab('inventory')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all relative ${
                  currentTab === 'inventory'
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30 font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <Package className="w-4 h-4" />
                <span>Inventory</span>
                {lowStockCount > 0 && (
                  <span className="w-4 h-4 text-[10px] font-bold bg-amber-500 text-slate-950 rounded-full flex items-center justify-center animate-pulse">
                    {lowStockCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => onSelectTab('orders')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  currentTab === 'orders'
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30 font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <Receipt className="w-4 h-4" />
                <span>Orders</span>
              </button>

              <button
                onClick={() => onSelectTab('dashboard')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  currentTab === 'dashboard'
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30 font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>Analytics</span>
              </button>
            </nav>
          ) : (
            <div className="hidden md:flex items-center gap-2 text-xs text-slate-400">
              <span className="px-2.5 py-1 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 font-medium">
                🛍️ Online Shopper View
              </span>
            </div>
          )}

          {/* Search & Actions */}
          <div className="flex items-center gap-2">
            
            {/* Search Input */}
            <div className="relative hidden lg:block w-44 xl:w-56">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>

            {/* Admin Buttons (Settings & Add Product) if logged in */}
            {isAdminLoggedIn && (
              <>
                <button
                  onClick={onOpenSettings}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-medium transition-all shadow-sm"
                  title="Store Settings & Name"
                >
                  <Settings className="w-4 h-4 text-emerald-400" />
                  <span className="hidden xl:inline">Settings</span>
                </button>

                <button
                  onClick={onOpenAddProduct}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 rounded-lg text-xs font-medium transition-all shadow-sm"
                  title="Add New Product"
                >
                  <Plus className="w-4 h-4 text-emerald-400" />
                  <span className="hidden xl:inline">Add Product</span>
                </button>
              </>
            )}

            {/* Shopping Cart Drawer Button */}
            <button
              onClick={onOpenCart}
              className="relative flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 text-emerald-400 rounded-lg text-xs font-medium transition-all shadow-sm"
              title="View Cart & Pay"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="font-bold">${cartTotal.toFixed(2)}</span>
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-emerald-500 text-slate-950 text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center shadow-md">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Admin Login / Logout Switcher */}
            {isAdminLoggedIn ? (
              <button
                onClick={onLogoutAdmin}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 rounded-lg text-xs font-bold transition-all"
                title="Logout from Admin POS Cashier mode"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout Cashier</span>
              </button>
            ) : (
              <button
                onClick={onOpenAdminLogin}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-md shadow-emerald-600/30 border border-emerald-400/30 transition-all"
                title="Cashier / Admin Login"
              >
                <Lock className="w-3.5 h-3.5 text-emerald-200" />
                <span>Cashier Login</span>
              </button>
            )}

          </div>

        </div>

        {/* Mobile Navigation Row (Only when logged in as Admin) */}
        {isAdminLoggedIn && (
          <div className="flex md:hidden items-center justify-around py-2 border-t border-slate-800 text-xs">
            <button
              onClick={() => onSelectTab('shop')}
              className={`flex flex-col items-center gap-1 p-1 ${currentTab === 'shop' ? 'text-emerald-400 font-semibold' : 'text-slate-400'}`}
            >
              <Store className="w-4 h-4" />
              <span>POS Cashier</span>
            </button>
            <button
              onClick={() => onSelectTab('inventory')}
              className={`flex flex-col items-center gap-1 p-1 ${currentTab === 'inventory' ? 'text-emerald-400 font-semibold' : 'text-slate-400'}`}
            >
              <Package className="w-4 h-4" />
              <span>Inventory</span>
            </button>
            <button
              onClick={() => onSelectTab('orders')}
              className={`flex flex-col items-center gap-1 p-1 ${currentTab === 'orders' ? 'text-emerald-400 font-semibold' : 'text-slate-400'}`}
            >
              <Receipt className="w-4 h-4" />
              <span>Orders</span>
            </button>
            <button
              onClick={() => onSelectTab('dashboard')}
              className={`flex flex-col items-center gap-1 p-1 ${currentTab === 'dashboard' ? 'text-emerald-400 font-semibold' : 'text-slate-400'}`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Analytics</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
