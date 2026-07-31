import React, { useState, useMemo } from 'react';
import { ProductItem, ProductCategory, CartItem, PaymentMethod, StoreSettings } from '../types';
import { 
  Search, 
  Filter, 
  Star, 
  Plus, 
  Minus,
  Trash2,
  Check, 
  ShoppingCart, 
  Package, 
  AlertTriangle,
  Info,
  Sparkles,
  ArrowUpDown,
  Scan,
  Camera,
  PhoneCall,
  Smartphone,
  QrCode,
  Building2,
  DollarSign,
  CreditCard,
  Receipt,
  User,
  LayoutGrid,
  MonitorCheck,
  Lock,
  ShieldCheck,
  ShoppingBag
} from 'lucide-react';

interface ShopViewProps {
  products: ProductItem[];
  searchQuery: string;
  onSelectProduct: (product: ProductItem) => void;
  onAddToCart: (product: ProductItem) => void;
  cart: CartItem[];
  onUpdateQuantity?: (productId: string, delta: number) => void;
  onClearCart?: () => void;
  onCheckout?: (
    customerName: string, 
    customerEmail: string, 
    paymentMethod: PaymentMethod,
    discountAmount: number
  ) => void;
  storeSettings?: StoreSettings;
  isAdminLoggedIn?: boolean;
  onOpenAdminLogin?: () => void;
}

const CATEGORIES: (ProductCategory | 'All')[] = [
  'All',
  'Electronics',
  'Apparel & Fashion',
  'Home & Living',
  'Books & Stationery',
  'Beauty & Health',
  'Sports & Outdoors',
  'Food & Beverage'
];

export const ShopView: React.FC<ShopViewProps> = ({
  products,
  searchQuery,
  onSelectProduct,
  onAddToCart,
  cart,
  onUpdateQuantity,
  onClearCart,
  onCheckout,
  storeSettings,
  isAdminLoggedIn = false,
  onOpenAdminLogin
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'sales' | 'rating' | 'price-asc' | 'price-desc'>('featured');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'terminal' | 'grid'>('terminal');

  // Barcode / SKU quick scan state & camera scanner
  const [barcodeInput, setBarcodeInput] = useState<string>('');
  const [scanMessage, setScanMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [showCameraScanner, setShowCameraScanner] = useState<boolean>(false);

  // Live Register State (embedded POS)
  const [customerName, setCustomerName] = useState<string>('Guest Customer');
  const [customerEmail, setCustomerEmail] = useState<string>('guest@store.com');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('EVC Plus');
  const [discountPct, setDiscountPct] = useState<number>(0);
  const [cashTendered, setCashTendered] = useState<string>('');

  // Cashier PIN modal state for ShopView register
  const [showPinModal, setShowPinModal] = useState<boolean>(false);
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string | null>(null);

  // Helper to get cart quantity for a product
  const getCartQuantity = (productId: string) => {
    const item = cart.find(c => c.product.id === productId);
    return item ? item.quantity : 0;
  };

  // Calculations for live register terminal
  const taxRate = storeSettings?.taxRate ?? 0;
  const subtotal = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  const discountAmount = (subtotal * discountPct) / 100;
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const tax = taxableAmount * (taxRate / 100);
  const totalAmount = taxableAmount + tax;
  const cartItemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  // Cash change due calculation
  const numTendered = parseFloat(cashTendered) || 0;
  const changeDue = Math.max(0, numTendered - totalAmount);

  // Barcode Scan submit handler (supports keyboard scan, input form, and camera scanner)
  const handleBarcodeSubmit = (e?: React.FormEvent, customScanCode?: string) => {
    if (e) e.preventDefault();
    const rawQuery = (customScanCode || barcodeInput).trim();
    if (!rawQuery) return;
    const query = rawQuery.toLowerCase();

    // Search by exact barcode, SKU, ID, or partial name/sku match
    const foundProduct = products.find(p => 
      (p.barcode && p.barcode.toLowerCase() === query) ||
      (p.sku && p.sku.toLowerCase() === query) ||
      (p.id && p.id.toLowerCase() === query) ||
      (p.barcode && p.barcode.toLowerCase().includes(query)) ||
      (p.sku && p.sku.toLowerCase().includes(query)) ||
      (p.name && p.name.toLowerCase() === query) ||
      (p.name && p.name.toLowerCase().includes(query))
    );

    if (foundProduct) {
      if (foundProduct.stock <= 0) {
        setScanMessage({ text: `⚠️ "${foundProduct.name}" is OUT OF STOCK!`, type: 'error' });
      } else {
        onAddToCart(foundProduct);
        setScanMessage({ text: `✅ Scanned & Added: "${foundProduct.name}" ($${foundProduct.price.toFixed(2)})`, type: 'success' });
      }
      setBarcodeInput('');
    } else {
      setScanMessage({ text: `❌ No product found matching SKU/Barcode: "${rawQuery}"`, type: 'error' });
    }

    setTimeout(() => setScanMessage(null), 4000);
  };

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    return products
      .filter(p => {
        if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
        if (inStockOnly && p.stock <= 0) return false;

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = p.name.toLowerCase().includes(q);
          const matchSKU = p.sku.toLowerCase().includes(q);
          const matchCategory = p.category.toLowerCase().includes(q);
          const matchTag = p.tags.some(t => t.toLowerCase().includes(q));
          return matchName || matchSKU || matchCategory || matchTag;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'sales') return b.salesCount - a.salesCount;
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
        return new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime();
      });
  }, [products, selectedCategory, searchQuery, sortBy, inStockOnly]);

  const handleCheckoutClick = () => {
    if (cart.length === 0) return;
    if (storeSettings?.requirePinForAdmin) {
      setShowPinModal(true);
      setPinInput('');
      setPinError(null);
    } else if (onCheckout) {
      onCheckout(customerName, customerEmail, paymentMethod, discountAmount);
    }
  };

  const handleConfirmPinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const expectedPin = storeSettings?.adminPin || '1234';
    if (pinInput === expectedPin) {
      setShowPinModal(false);
      setPinInput('');
      setPinError(null);
      if (onCheckout) {
        onCheckout(customerName, customerEmail, paymentMethod, discountAmount);
      }
    } else {
      setPinError('PIN-ka Cashier-ka waa magaldarro! Fadlan dib u tijaabi.');
    }
  };

  const isTerminalLayout = isAdminLoggedIn && viewMode === 'terminal';

  return (
    <div className="space-y-6">
      
      {/* Conditional Header Banner (Customer Online Store vs POS Cashier Terminal) */}
      {isAdminLoggedIn ? (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-emerald-950/40 to-slate-900 border border-slate-800 p-5 sm:p-6 shadow-xl">
          <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[11px] font-bold">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  POS CASHIER REGISTER ACTIVE
                </span>
                <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">
                  Shift #104 ({storeSettings?.adminName || 'Abdirahman Othman'})
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
                <span>{storeSettings?.storeName || 'Nura Shop'} POS Register</span>
              </h1>
            </div>

            {/* Quick Layout Mode Switcher */}
            <div className="flex items-center gap-2 self-start md:self-auto bg-slate-950/80 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => setViewMode('terminal')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  viewMode === 'terminal'
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <MonitorCheck className="w-4 h-4" />
                <span>POS Split Register</span>
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  viewMode === 'grid'
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
                <span>Full Catalog Grid</span>
              </button>
            </div>
          </div>

          {/* Barcode & SKU Fast Scanner Bar */}
          <div className="mt-4 pt-4 border-t border-slate-800/80">
            <form onSubmit={handleBarcodeSubmit} className="flex flex-col sm:flex-row items-stretch gap-2">
              <div className="relative flex-1">
                <Scan className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400" />
                <input
                  type="text"
                  value={barcodeInput}
                  onChange={(e) => setBarcodeInput(e.target.value)}
                  placeholder="⚡ Scan Barcode or type SKU (e.g. 884930129401 / EL-AUD-01) & press Enter..."
                  className="w-full bg-slate-950 border border-slate-700/70 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-400 font-mono focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all shadow-inner"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-600/20 flex items-center justify-center gap-1.5 shrink-0 active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Scan / Add SKU</span>
              </button>

              <button
                type="button"
                onClick={() => setShowCameraScanner(true)}
                className="px-3.5 py-2 bg-slate-950 hover:bg-slate-800 border border-slate-700 hover:border-emerald-500/50 text-emerald-400 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 shrink-0 shadow-sm"
                title="Open Live Camera Barcode Scanner"
              >
                <Camera className="w-4 h-4 text-emerald-400 animate-pulse" />
                <span>📷 Camera Scan</span>
              </button>
            </form>

            {/* Toast / Notice for Scan */}
            {scanMessage && (
              <div className={`mt-2.5 p-2 rounded-lg text-xs font-semibold flex items-center justify-between animate-fade-in ${
                scanMessage.type === 'success'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
              }`}>
                <span>{scanMessage.text}</span>
                <button onClick={() => setScanMessage(null)} className="text-slate-400 hover:text-white">✕</button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Customer Online Store Banner */
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950/30 border border-slate-800 p-6 shadow-xl">
          <div className="absolute right-0 top-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[11px] font-bold flex items-center gap-1.5">
                  <ShoppingBag className="w-3.5 h-3.5" />
                  ONLINE CUSTOMER STORE
                </span>
                <span className="text-[11px] text-slate-400">Direct Mobile Checkout</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                {storeSettings?.storeName || 'Nura Shop'} Online
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
                {storeSettings?.tagline || 'Ka dukaamayso alaabadayada ugu fiican. Ku bixi EVC Plus, ZAAD, e-Dahab, ama Bank Transfer!'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
              {onOpenAdminLogin && (
                <button
                  onClick={onOpenAdminLogin}
                  className="px-4 py-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-700 hover:border-emerald-500/50 text-slate-200 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  <Lock className="w-4 h-4 text-emerald-400" />
                  <span>Cashier / Admin Login</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Workspace Layout */}
      <div className={isTerminalLayout ? 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-start' : 'space-y-6'}>
        
        {/* Left Side: Product Touch Grid */}
        <div className={isTerminalLayout ? 'lg:col-span-7 xl:col-span-8 space-y-4' : 'space-y-6'}>
          
          {/* Category Bar & Filters */}
          <div className="flex flex-col gap-3 bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl shadow-md">
            
            {/* Category Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                    selectedCategory === cat
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30 font-semibold'
                      : 'bg-slate-950 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* In-Stock & Sorting */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
              <div className="flex items-center gap-4 text-xs text-slate-400">
                <span>Total: <strong className="text-slate-100">{filteredProducts.length}</strong> products</span>
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="rounded border-slate-700 bg-slate-950 text-emerald-500 focus:ring-emerald-500 focus:ring-offset-slate-900"
                  />
                  <span className="text-slate-300">In Stock Only</span>
                </label>
              </div>

              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-xs text-slate-400">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                >
                  <option value="featured">Featured First</option>
                  <option value="sales">Top Selling</option>
                  <option value="rating">Highest Rated</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Product Cards Grid */}
          {filteredProducts.length === 0 ? (
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-12 text-center space-y-3">
              <Package className="w-12 h-12 text-slate-600 mx-auto" />
              <h3 className="text-base font-semibold text-slate-300">No products found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Try resetting search parameters or selecting a different category filter.
              </p>
            </div>
          ) : (
            <div className={`grid gap-4 ${
              viewMode === 'terminal' 
                ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3' 
                : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
            }`}>
              {filteredProducts.map(product => {
                const inCartQty = getCartQuantity(product.id);
                const isOutOfStock = product.stock <= 0;
                const isLowStock = product.stock > 0 && product.stock <= product.minStockAlert;

                return (
                  <div
                    key={product.id}
                    className="group bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-200 flex flex-col justify-between"
                  >
                    {/* Image Header */}
                    <div 
                      className="relative h-32 sm:h-36 bg-slate-950 overflow-hidden cursor-pointer"
                      onClick={() => onSelectProduct(product)}
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80';
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                      
                      {/* Stock Pill */}
                      <span className={`absolute top-2 right-2 px-2 py-0.5 rounded-md text-[10px] font-bold backdrop-blur-md ${
                        isOutOfStock 
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' 
                          : isLowStock 
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 animate-pulse'
                          : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                      }`}>
                        {isOutOfStock ? 'Out of Stock' : isLowStock ? `${product.stock} left` : 'In Stock'}
                      </span>

                      {/* SKU */}
                      <span className="absolute bottom-2 left-2 text-[10px] font-mono text-slate-400 bg-slate-950/90 px-1.5 py-0.5 rounded border border-slate-800">
                        {product.sku}
                      </span>
                    </div>

                    {/* Product Specs & Add Button */}
                    <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                          <span className="text-emerald-400 font-medium">{product.category}</span>
                          <span className="text-slate-500 font-mono">${product.price.toFixed(2)}</span>
                        </div>

                        <h3 
                          onClick={() => onSelectProduct(product)}
                          className="text-xs sm:text-sm font-bold text-slate-100 hover:text-emerald-400 cursor-pointer line-clamp-1 transition-colors"
                          title={product.name}
                        >
                          {product.name}
                        </h3>
                      </div>

                      {/* Touch Add Button */}
                      <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                        <div>
                          <div className="text-sm font-extrabold text-white">${product.price.toFixed(2)}</div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => onSelectProduct(product)}
                            className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
                            title="Product details"
                          >
                            <Info className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => onAddToCart(product)}
                            disabled={isOutOfStock}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm ${
                              isOutOfStock
                                ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-800'
                                : inCartQty > 0
                                ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                            }`}
                          >
                            <ShoppingCart className="w-3.5 h-3.5" />
                            <span>{inCartQty > 0 ? `In Ticket (${inCartQty})` : '+ Add'}</span>
                          </button>
                        </div>
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side: Live POS Register Terminal (Sticky on Desktop) */}
        {isTerminalLayout && (
          <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-20 space-y-4">
            
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-2xl space-y-4">
              
              {/* Terminal Title Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-emerald-400" />
                  <h2 className="text-sm font-bold text-white">POS Register Ticket</h2>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    {cartItemCount} items
                  </span>
                </div>

                {cart.length > 0 && onClearCart && (
                  <button
                    onClick={onClearCart}
                    className="text-[11px] text-rose-400 hover:text-rose-300 flex items-center gap-1 font-semibold transition-colors"
                    title="Clear register cart"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Clear</span>
                  </button>
                )}
              </div>

              {/* Cart Ticket Items List */}
              <div className="max-h-56 overflow-y-auto space-y-2 pr-1 scrollbar-thin scrollbar-thumb-slate-800">
                {cart.length === 0 ? (
                  <div className="py-8 text-center space-y-2 border border-dashed border-slate-800 rounded-xl bg-slate-950/40">
                    <ShoppingCart className="w-8 h-8 text-slate-600 mx-auto opacity-70" />
                    <p className="text-xs text-slate-400 font-medium">Ticket is empty</p>
                    <p className="text-[10px] text-slate-500">Tap products or scan barcode to add</p>
                  </div>
                ) : (
                  cart.map((item) => (
                    <div 
                      key={item.product.id} 
                      className="p-2.5 bg-slate-950 border border-slate-800/80 rounded-xl flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2 overflow-hidden">
                        <img 
                          src={item.product.image} 
                          alt={item.product.name}
                          className="w-8 h-8 rounded-lg object-cover bg-slate-900 border border-slate-800 shrink-0"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80';
                          }}
                        />
                        <div className="truncate">
                          <p className="font-bold text-slate-200 truncate">{item.product.name}</p>
                          <p className="text-[10px] text-slate-400 font-mono">${item.product.price.toFixed(2)} each</p>
                        </div>
                      </div>

                      {/* Quantity Buttons */}
                      <div className="flex items-center gap-1 shrink-0">
                        {onUpdateQuantity && (
                          <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-lg p-0.5">
                            <button
                              onClick={() => onUpdateQuantity(item.product.id, -1)}
                              className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-5 text-center font-bold text-white text-xs">{item.quantity}</span>
                            <button
                              onClick={() => onUpdateQuantity(item.product.id, 1)}
                              className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                        <span className="font-extrabold text-white font-mono w-14 text-right">
                          ${(item.product.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Customer Info */}
              <div className="space-y-1.5 pt-2 border-t border-slate-800">
                <label className="text-[10px] text-slate-400 font-semibold block">Customer Name / Reference</label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Guest Customer"
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setCustomerName('Walk-in Customer')}
                    className="px-2 py-1 bg-slate-950 border border-slate-800 rounded-lg text-[10px] text-slate-300 hover:bg-slate-800"
                  >
                    Walk-in
                  </button>
                </div>
              </div>

              {/* Discount Presets */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-400 font-semibold block">Discount Preset</label>
                <div className="grid grid-cols-4 gap-1">
                  {[0, 5, 10, 15].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setDiscountPct(pct)}
                      className={`py-1 rounded text-[11px] font-bold border transition-all ${
                        discountPct === pct
                          ? 'bg-emerald-600/30 text-emerald-400 border-emerald-500/60'
                          : 'bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-800'
                      }`}
                    >
                      {pct === 0 ? 'No Disc' : `${pct}% Off`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Offline Payment Methods Selector */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] text-slate-300 font-semibold flex items-center gap-1">
                    <Smartphone className="w-3 h-3 text-emerald-400" />
                    <span>Select Payment Method</span>
                  </label>
                  <span className="text-[9px] text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                    Local Offline
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1">
                  {[
                    { id: 'EVC Plus', icon: PhoneCall, label: 'EVC Plus' },
                    { id: 'ZAAD Service', icon: Smartphone, label: 'ZAAD' },
                    { id: 'e-Dahab', icon: QrCode, label: 'e-Dahab' },
                    { id: 'Bank Transfer', icon: Building2, label: 'Bank' },
                    { id: 'Cash', icon: DollarSign, label: 'Cash' },
                    { id: 'Credit Card', icon: CreditCard, label: 'Card' }
                  ].map((m) => {
                    const IconComp = m.icon;
                    const isSelected = paymentMethod === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMethod(m.id as PaymentMethod)}
                        className={`flex items-center justify-center gap-1 py-1.5 px-1 rounded-lg text-[10px] font-bold border transition-all ${
                          isSelected
                            ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/60 ring-1 ring-emerald-500/30'
                            : 'bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-800'
                        }`}
                      >
                        <IconComp className="w-3 h-3 shrink-0" />
                        <span className="truncate">{m.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Direct Dialing / Cash helper box */}
                <div className="p-2 bg-slate-950 border border-slate-800 rounded-lg text-[10px] text-slate-300 space-y-1.5">
                  {paymentMethod === 'EVC Plus' && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-emerald-400">EVC Plus No:</span>
                        <span className="font-mono text-white font-extrabold">{storeSettings?.evcNumber || '613354157'}</span>
                      </div>
                      <div className="p-1.5 bg-slate-900 rounded font-mono text-emerald-400 font-extrabold text-center select-all border border-emerald-500/30 text-[11px]">
                        *712*{storeSettings?.evcNumber || '613354157'}*{totalAmount.toFixed(2)}#
                      </div>
                      <a
                        href={`tel:*712*${storeSettings?.evcNumber || '613354157'}*${totalAmount.toFixed(2)}%23`}
                        className="w-full py-1.5 px-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-lg text-[11px] flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/30 transition-all text-center"
                      >
                        <PhoneCall className="w-3.5 h-3.5 shrink-0 animate-bounce" />
                        <span>📞 Touch to Call Direct & Enter PIN</span>
                      </a>
                    </div>
                  )}

                  {paymentMethod === 'ZAAD Service' && (
                    <div className="space-y-1">
                      <div className="font-mono text-amber-400 text-center select-all font-bold">*880*{storeSettings?.zaadNumber || '4000000'}*{totalAmount.toFixed(2)}#</div>
                      <a
                        href={`tel:*880*${storeSettings?.zaadNumber || '4000000'}*${totalAmount.toFixed(2)}%23`}
                        className="w-full py-1.5 px-2 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold rounded-lg text-[10px] flex items-center justify-center gap-1 text-center"
                      >
                        <PhoneCall className="w-3 h-3 shrink-0" />
                        <span>📞 Touch Call Direct (ZAAD PIN)</span>
                      </a>
                    </div>
                  )}

                  {paymentMethod === 'e-Dahab' && (
                    <div className="space-y-1">
                      <div className="font-mono text-orange-400 text-center select-all font-bold">*789*{storeSettings?.edahabNumber || '3000000'}*{totalAmount.toFixed(2)}#</div>
                      <a
                        href={`tel:*789*${storeSettings?.edahabNumber || '3000000'}*${totalAmount.toFixed(2)}%23`}
                        className="w-full py-1.5 px-2 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-lg text-[10px] flex items-center justify-center gap-1 text-center"
                      >
                        <PhoneCall className="w-3 h-3 shrink-0" />
                        <span>📞 Touch Call Direct (e-Dahab PIN)</span>
                      </a>
                    </div>
                  )}

                  {paymentMethod === 'Bank Transfer' && (
                    <div>
                      <span className="font-bold text-emerald-400">Bank Acc: </span>
                      <span className="font-mono text-white">{storeSettings?.bankAccount || 'Premier Bank: 102938475'}</span>
                    </div>
                  )}

                  {paymentMethod === 'Cash' && (
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-emerald-400">Cash Tendered ($):</span>
                        {numTendered > 0 && (
                          <span className="font-extrabold text-emerald-400 font-mono text-xs">
                            Change: ${changeDue.toFixed(2)}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          placeholder="Amount given"
                          value={cashTendered}
                          onChange={(e) => setCashTendered(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => setCashTendered(totalAmount.toFixed(2))}
                          className="px-2 py-1 bg-emerald-600/30 text-emerald-400 border border-emerald-500/40 rounded text-[10px] font-bold shrink-0"
                        >
                          Exact
                        </button>
                      </div>
                      <div className="flex items-center gap-1 pt-1">
                        {[10, 20, 50, 100].map((val) => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setCashTendered(val.toString())}
                            className="flex-1 py-0.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded text-[10px] text-slate-300 font-mono"
                          >
                            ${val}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'Credit Card' && (
                    <div className="text-[10px] text-slate-400">
                      Swipe / insert card into card reader terminal.
                    </div>
                  )}
                </div>
              </div>

              {/* Total Summary */}
              <div className="space-y-1 pt-2 border-t border-slate-800 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal</span>
                  <span className="font-mono text-slate-200">${subtotal.toFixed(2)}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount ({discountPct}%)</span>
                    <span className="font-mono">-${discountAmount.toFixed(2)}</span>
                  </div>
                )}

                <div className="flex justify-between text-slate-400">
                  <span>Sales Tax ({taxRate > 0 ? `${taxRate}%` : 'No Tax 0%'})</span>
                  <span className="font-mono text-slate-200">${tax.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-sm font-extrabold text-white pt-2 border-t border-slate-800">
                  <span>Total Amount</span>
                  <span className="text-emerald-400 font-mono">${totalAmount.toFixed(2)}</span>
                </div>
              </div>

              {/* Complete Sale Action Button */}
              <button
                onClick={handleCheckoutClick}
                disabled={cart.length === 0}
                className={`w-full py-3 rounded-xl text-xs font-bold transition-all shadow-lg flex items-center justify-center gap-2 ${
                  cart.length === 0
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-800'
                    : storeSettings?.requirePinForAdmin
                    ? 'bg-amber-600 hover:bg-amber-500 text-slate-950 font-extrabold shadow-amber-600/30'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30 ring-1 ring-emerald-400/40'
                }`}
              >
                {storeSettings?.requirePinForAdmin ? (
                  <>
                    <Lock className="w-4 h-4 shrink-0" />
                    <span>PAY & ENTER CASHIER PIN (${totalAmount.toFixed(2)})</span>
                  </>
                ) : (
                  <>
                    <Receipt className="w-4 h-4" />
                    <span>COMPLETE SALE (${totalAmount.toFixed(2)})</span>
                  </>
                )}
              </button>

            </div>
          </div>
        )}

      </div>

      {/* Cashier PIN Modal Overlay for ShopView */}
      {showPinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 animate-fade-in">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl text-center space-y-4 relative">
            <button
              onClick={() => setShowPinModal(false)}
              className="absolute top-3 right-3 p-1 text-slate-400 hover:text-white rounded-lg bg-slate-800 transition-colors"
            >
              <Lock className="w-4 h-4 text-amber-400" />
            </button>

            <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-center mx-auto text-amber-400">
              <Lock className="w-6 h-6 animate-pulse" />
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-bold text-white">Cashier PIN Authorization</h3>
              <p className="text-xs text-slate-400">
                Fadlan geli PIN-ka Cashier-ka si aad u fasaxdo bixinta lacagta <strong>(${totalAmount.toFixed(2)})</strong>.
              </p>
            </div>

            {pinError && (
              <div className="p-2.5 bg-rose-500/10 border border-rose-500/30 rounded-lg text-xs text-rose-400 font-medium">
                {pinError}
              </div>
            )}

            <form onSubmit={handleConfirmPinSubmit} className="space-y-4">
              <div>
                <input
                  type="password"
                  maxLength={6}
                  placeholder="••••••"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  autoFocus
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-700 rounded-xl text-center font-mono text-xl text-white tracking-widest focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setShowPinModal(false)}
                  className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition-colors"
                >
                  Kansal
                </button>
                <button
                  type="submit"
                  className="py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold rounded-xl transition-all shadow-lg shadow-amber-500/20"
                >
                  Fasax Bixinta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Live Camera Barcode Scanner Modal */}
      {showCameraScanner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 animate-fade-in">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl relative space-y-4">
            
            <button
              onClick={() => setShowCameraScanner(false)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-white rounded-lg bg-slate-800 transition-colors"
            >
              ✕
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Camera className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Live Camera Barcode Scanner</h3>
                <p className="text-xs text-slate-400">Scan product barcodes or tap any sample barcode below</p>
              </div>
            </div>

            {/* Simulated Live Viewfinder Frame */}
            <div className="relative aspect-video bg-slate-950 rounded-xl overflow-hidden border-2 border-emerald-500/40 flex items-center justify-center group shadow-inner">
              <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/5 via-transparent to-emerald-500/5 pointer-events-none" />
              
              {/* Laser beam */}
              <div className="absolute left-0 right-0 h-0.5 bg-emerald-400 shadow-[0_0_15px_#10b981] animate-pulse top-1/2 -translate-y-1/2" />
              
              {/* Corner brackets */}
              <div className="absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 border-emerald-400" />
              <div className="absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 border-emerald-400" />
              <div className="absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 border-emerald-400" />
              <div className="absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2 border-emerald-400" />

              <div className="text-center space-y-1 relative z-10 px-4">
                <Scan className="w-8 h-8 text-emerald-400 mx-auto animate-bounce" />
                <p className="text-xs font-mono text-emerald-300 font-semibold">Align Barcode within viewfinder...</p>
                <p className="text-[10px] text-slate-400">Ready for high-speed scanning</p>
              </div>
            </div>

            {/* Quick One-Tap Sample Barcodes for Catalog Items */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Tap to Scan Catalog Barcodes:</span>
              </span>
              <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1 scrollbar-thin">
                {products.slice(0, 8).map(prod => (
                  <button
                    key={prod.id}
                    onClick={() => {
                      handleBarcodeSubmit(undefined, prod.barcode || prod.sku);
                      setShowCameraScanner(false);
                    }}
                    className="w-full flex items-center justify-between p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/50 rounded-xl text-left transition-all text-xs group"
                  >
                    <div className="flex items-center gap-2 overflow-hidden">
                      <img src={prod.image} alt={prod.name} className="w-8 h-8 rounded-lg object-cover shrink-0" />
                      <div className="truncate">
                        <p className="font-semibold text-slate-200 truncate group-hover:text-emerald-300">{prod.name}</p>
                        <p className="text-[10px] text-slate-400 font-mono">Barcode: {prod.barcode || prod.sku}</p>
                      </div>
                    </div>
                    <span className="px-2 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-mono font-bold rounded-lg border border-emerald-500/20 shrink-0 group-hover:bg-emerald-500 group-hover:text-slate-950 transition-colors">
                      ⚡ Scan Now
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setShowCameraScanner(false)}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition-colors"
            >
              Waad Xirtay (Close Scanner)
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
