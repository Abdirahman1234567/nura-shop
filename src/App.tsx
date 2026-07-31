import React, { useState, useEffect } from 'react';
import { ProductItem, Order, ActivityLog, CartItem, ViewTab, StoreSettings, PaymentMethod } from './types';
import { INITIAL_PRODUCTS, INITIAL_ORDERS, INITIAL_ACTIVITIES } from './data/initialData';
import { 
  getStoredProducts, 
  saveStoredProducts, 
  getStoredOrders, 
  saveStoredOrders,
  addOrder, 
  getStoredActivities, 
  saveStoredActivities,
  addActivity, 
  getStoredCart, 
  saveStoredCart,
  getStoredStoreSettings,
  saveStoredStoreSettings,
  generateOrderNumber
} from './utils/storage';

import { Navbar } from './components/Navbar';
import { ShopView } from './components/ShopView';
import { InventoryView } from './components/InventoryView';
import { OrdersView } from './components/OrdersView';
import { DashboardView } from './components/DashboardView';
import { POSCartDrawer } from './components/POSCartDrawer';
import { ReceiptModal } from './components/ReceiptModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ProductFormModal } from './components/ProductFormModal';
import { StoreSettingsModal } from './components/StoreSettingsModal';
import { AdminLoginModal } from './components/AdminLoginModal';

export default function App() {
  const [currentTab, setCurrentTab] = useState<ViewTab>('shop');
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(getStoredStoreSettings());

  // Admin Auth & Mode state
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(false);
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState<boolean>(false);

  // Modals & Drawers state
  const [selectedProductDetail, setSelectedProductDetail] = useState<ProductItem | null>(null);
  const [selectedReceiptOrder, setSelectedReceiptOrder] = useState<Order | null>(null);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState<boolean>(false);
  const [isProductFormOpen, setIsProductFormOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Load state on mount
  useEffect(() => {
    setProducts(getStoredProducts());
    setOrders(getStoredOrders());
    setActivities(getStoredActivities());
    setCart(getStoredCart());
    setStoreSettings(getStoredStoreSettings());
  }, []);

  const handleSaveStoreSettings = (newSettings: StoreSettings) => {
    setStoreSettings(newSettings);
    saveStoredStoreSettings(newSettings);
    showToast(`Magaca dukaanka waxaa loo bixiyay "${newSettings.storeName}"!`);
  };

  const handleResetCatalog = () => {
    setProducts(INITIAL_PRODUCTS);
    saveStoredProducts(INITIAL_PRODUCTS);
    const log: ActivityLog = {
      id: Date.now().toString(),
      type: 'stock_change',
      title: 'Catalog Reset',
      timestamp: new Date().toISOString(),
      detail: 'Catalog reset to initial sample data'
    };
    addActivity(log);
    setActivities(getStoredActivities());
    showToast('Alaabta dukaanka waa la dib u soo celiyay (Reset catalog successful)!');
  };

  const handleClearOrders = () => {
    setOrders([]);
    saveStoredOrders([]);
    setActivities([]);
    saveStoredActivities([]);
    showToast('Dhammaan amarrada iyo iibka waa la tirtiray (Orders cleared)!');
  };

  const handleExportData = () => {
    const backupObj = {
      version: '2.0',
      timestamp: new Date().toISOString(),
      storeSettings,
      products,
      orders,
      activities
    };
    const jsonStr = JSON.stringify(backupObj, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nurashop-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Keydka Nura Shop (Backup JSON) waa la soo download gareeyay!');
  };

  const handleImportData = (fileContent: string) => {
    try {
      const parsed = JSON.parse(fileContent);
      if (parsed.products && Array.isArray(parsed.products)) {
        setProducts(parsed.products);
        saveStoredProducts(parsed.products);
      }
      if (parsed.orders && Array.isArray(parsed.orders)) {
        setOrders(parsed.orders);
        saveStoredOrders(parsed.orders);
      }
      if (parsed.activities && Array.isArray(parsed.activities)) {
        setActivities(parsed.activities);
        saveStoredActivities(parsed.activities);
      }
      if (parsed.storeSettings) {
        setStoreSettings(parsed.storeSettings);
        saveStoredStoreSettings(parsed.storeSettings);
      }
      showToast('Xogta dukaanka waa la soo celiyay (Backup restored successfully)!');
    } catch (e) {
      showToast('Faylka JSON ma ahayn kan saxda ah!');
    }
  };

  // Sync state helpers
  const updateProductsState = (newProducts: ProductItem[]) => {
    setProducts(newProducts);
    saveStoredProducts(newProducts);
  };

  const updateCartState = (newCart: CartItem[]) => {
    setCart(newCart);
    saveStoredCart(newCart);
  };

  // Cart operations
  const handleAddToCart = (product: ProductItem) => {
    if (product.stock <= 0) return;

    const existingIndex = cart.findIndex(item => item.product.id === product.id);
    let updated: CartItem[];

    if (existingIndex >= 0) {
      updated = cart.map((item, idx) => {
        if (idx === existingIndex) {
          const newQty = Math.min(product.stock, item.quantity + 1);
          return { ...item, quantity: newQty };
        }
        return item;
      });
    } else {
      updated = [...cart, { product, quantity: 1 }];
    }

    updateCartState(updated);
  };

  const handleUpdateCartQuantity = (productId: string, quantity: number) => {
    let updated: CartItem[];
    if (quantity <= 0) {
      updated = cart.filter(item => item.product.id !== productId);
    } else {
      updated = cart.map(item => {
        if (item.product.id === productId) {
          const maxStock = item.product.stock;
          return { ...item, quantity: Math.min(maxStock, quantity) };
        }
        return item;
      });
    }
    updateCartState(updated);
  };

  const handleClearCart = () => {
    updateCartState([]);
  };

  // Complete POS Checkout Transaction
  const handleCheckout = (
    customerName: string,
    customerEmail: string,
    paymentMethod: PaymentMethod,
    discountAmount: number
  ) => {
    if (cart.length === 0) return;

    const taxRate = storeSettings?.taxRate ?? 0;
    const subtotal = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
    const taxableAmount = Math.max(0, subtotal - discountAmount);
    const tax = taxableAmount * (taxRate / 100);
    const totalAmount = taxableAmount + tax;

    // Mobile Money and Online store purchases default to 'Pending' for Admin approval
    const isMobileMoney = ['EVC Plus', 'ZAAD Service', 'e-Dahab', 'Bank Transfer'].includes(paymentMethod);
    const initialStatus: Order['status'] = (!isAdminLoggedIn || isMobileMoney) ? 'Pending' : 'Completed';

    // Build Order Object
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: generateOrderNumber(),
      customerName,
      customerEmail,
      items: cart.map(i => ({
        productId: i.product.id,
        productName: i.product.name,
        quantity: i.quantity,
        unitPrice: i.product.price,
        totalPrice: i.product.price * i.quantity,
        image: i.product.image
      })),
      subtotal,
      tax,
      discount: discountAmount,
      totalAmount,
      paymentMethod,
      status: initialStatus,
      timestamp: new Date().toISOString()
    };

    // Update product stock and revenue
    const updatedProducts = products.map(p => {
      const cartMatch = cart.find(i => i.product.id === p.id);
      if (cartMatch) {
        const newStock = Math.max(0, p.stock - cartMatch.quantity);
        const newSalesCount = p.salesCount + cartMatch.quantity;
        const newRevenue = p.revenue + (p.price * cartMatch.quantity);
        const newStatus = newStock <= 0 ? 'Out of Stock' : newStock <= p.minStockAlert ? 'Low Stock' : 'In Stock';
        return {
          ...p,
          stock: newStock,
          salesCount: newSalesCount,
          revenue: newRevenue,
          status: newStatus
        };
      }
      return p;
    });

    updateProductsState(updatedProducts);

    // Save order
    const updatedOrders = addOrder(newOrder);
    setOrders(updatedOrders);

    // Log Activity
    addActivity({
      type: 'sale',
      title: initialStatus === 'Pending' ? 'Order Received (Pending Approval)' : 'POS Sale Completed',
      detail: initialStatus === 'Pending'
        ? `Order ${newOrder.orderNumber} placed via ${paymentMethod} ($${totalAmount.toFixed(2)}) - Pending Admin Approval.`
        : `Order ${newOrder.orderNumber} completed for ${customerName} ($${totalAmount.toFixed(2)}).`,
      amount: totalAmount
    });
    setActivities(getStoredActivities());

    // Reset Cart & Close Drawer
    updateCartState([]);
    setIsCartDrawerOpen(false);

    if (initialStatus === 'Pending') {
      showToast(`Dalabka ${newOrder.orderNumber} waa PENDING! Admin-ka ayaa oggolaan doona EVC Plus payment.`);
    } else {
      showToast(`Sale completed! Receipt for ${newOrder.orderNumber} generated.`);
    }

    // Open Digital Receipt Modal immediately
    setSelectedReceiptOrder(newOrder);
  };

  // Handle Admin Order Approval / Status Update
  const handleUpdateOrderStatus = (orderId: string, newStatus: Order['status']) => {
    const targetOrder = orders.find(o => o.id === orderId);
    if (!targetOrder) return;

    const updatedOrders = orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o);
    saveStoredOrders(updatedOrders);
    setOrders(updatedOrders);

    if (newStatus === 'Completed') {
      addActivity({
        type: 'sale',
        title: 'Order Approved by Admin',
        detail: `Admin approved EVC/Mobile payment for order ${targetOrder.orderNumber} (${targetOrder.customerName}, $${targetOrder.totalAmount.toFixed(2)}).`,
        amount: targetOrder.totalAmount
      });
      showToast(`Dalabka ${targetOrder.orderNumber} waa la oggolaaday (APPROVED)!`);
    } else {
      showToast(`Dalabka ${targetOrder.orderNumber} status-kiisa waxaa loo badalay: ${newStatus}`);
    }
    setActivities(getStoredActivities());
  };

  // Inventory Save (Create or Edit) Product
  const handleSaveProduct = (productData: Partial<ProductItem>) => {
    let updatedProducts: ProductItem[];

    if (editingProduct) {
      updatedProducts = products.map(p => p.id === editingProduct.id ? { ...p, ...productData } as ProductItem : p);
      addActivity({
        type: 'price_change',
        title: 'Product Updated',
        detail: `Updated details and stock parameters for "${productData.name || editingProduct.name}".`
      });
      showToast(`Alaabta "${productData.name || editingProduct.name}" waa la cusboaysiiyay!`);
    } else {
      const newProd = productData as ProductItem;
      updatedProducts = [newProd, ...products];
      addActivity({
        type: 'product_added',
        title: 'New Product Published',
        detail: `Added "${newProd.name}" to catalog under ${newProd.category}.`
      });
      showToast(`Alaabta cusub "${newProd.name}" waa la daabacay (Published)!`);
    }

    updateProductsState(updatedProducts);
    setActivities(getStoredActivities());
    setEditingProduct(null);
  };

  // Delete Product
  const handleDeleteProduct = (productId: string) => {
    const target = products.find(p => p.id === productId);
    const updated = products.filter(p => p.id !== productId);
    updateProductsState(updated);

    if (target) {
      addActivity({
        type: 'inventory_alert',
        title: 'Product Removed',
        detail: `Deleted "${target.name}" from store inventory catalog.`
      });
      setActivities(getStoredActivities());
    }
  };

  // Quick Restock Product
  const handleQuickRestock = (productId: string, amount: number) => {
    const updated = products.map(p => {
      if (p.id === productId) {
        const newStock = p.stock + amount;
        const newStatus = newStock > p.minStockAlert ? 'In Stock' : 'Low Stock';
        return { ...p, stock: newStock, status: newStatus };
      }
      return p;
    });

    updateProductsState(updated);
    const target = products.find(p => p.id === productId);
    if (target) {
      addActivity({
        type: 'restock',
        title: 'Stock Restocked',
        detail: `Restocked +${amount} units of "${target.name}".`
      });
      setActivities(getStoredActivities());
    }
  };

  // Cart total & count
  const cartCount = cart.reduce((acc, i) => acc + i.quantity, 0);
  const cartTotal = cart.reduce((acc, i) => acc + (i.product.price * i.quantity), 0);
  const lowStockCount = products.filter(p => p.stock > 0 && p.stock <= p.minStockAlert).length;

  const handleAdminLoginSuccess = () => {
    setIsAdminLoggedIn(true);
    showToast('Waad soo gashay Cashier Terminal & Inventory Mode!');
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    setCurrentTab('shop');
    showToast('Waad ka baxday Cashier Mode (Switched to Online Customer Store)');
  };

  const handleSelectTab = (tab: ViewTab) => {
    if (!isAdminLoggedIn && tab !== 'shop') {
      setIsAdminLoginOpen(true);
      return;
    }
    setCurrentTab(tab);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500 selection:text-slate-950 flex flex-col">
      
      {/* Navbar Header */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={handleSelectTab}
        cartCount={cartCount}
        cartTotal={cartTotal}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          if (currentTab !== 'shop' && currentTab !== 'inventory') {
            setCurrentTab('shop');
          }
        }}
        onOpenCart={() => setIsCartDrawerOpen(true)}
        onOpenAddProduct={() => {
          if (!isAdminLoggedIn) {
            setIsAdminLoginOpen(true);
            return;
          }
          setEditingProduct(null);
          setIsProductFormOpen(true);
        }}
        lowStockCount={lowStockCount}
        storeName={storeSettings.storeName}
        onOpenSettings={() => {
          if (!isAdminLoggedIn) {
            setIsAdminLoginOpen(true);
            return;
          }
          setIsSettingsOpen(true);
        }}
        isAdminLoggedIn={isAdminLoggedIn}
        onOpenAdminLogin={() => setIsAdminLoginOpen(true)}
        onLogoutAdmin={handleAdminLogout}
      />

      {/* Main App Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {currentTab === 'shop' && (
          <ShopView
            products={products}
            searchQuery={searchQuery}
            onSelectProduct={(product) => setSelectedProductDetail(product)}
            onAddToCart={handleAddToCart}
            cart={cart}
            onUpdateQuantity={handleUpdateCartQuantity}
            onClearCart={handleClearCart}
            onCheckout={handleCheckout}
            storeSettings={storeSettings}
            isAdminLoggedIn={isAdminLoggedIn}
            onOpenAdminLogin={() => setIsAdminLoginOpen(true)}
          />
        )}

        {currentTab === 'inventory' && isAdminLoggedIn && (
          <InventoryView
            products={products}
            onOpenCreateModal={() => {
              setEditingProduct(null);
              setIsProductFormOpen(true);
            }}
            onEditProduct={(product) => {
              setEditingProduct(product);
              setIsProductFormOpen(true);
            }}
            onDeleteProduct={handleDeleteProduct}
            onQuickRestock={handleQuickRestock}
            onSelectProduct={(product) => setSelectedProductDetail(product)}
          />
        )}

        {currentTab === 'orders' && isAdminLoggedIn && (
          <OrdersView
            orders={orders}
            onViewReceipt={(order) => setSelectedReceiptOrder(order)}
            onUpdateOrderStatus={handleUpdateOrderStatus}
          />
        )}

        {currentTab === 'dashboard' && isAdminLoggedIn && (
          <DashboardView
            products={products}
            orders={orders}
            activities={activities}
            onOpenCreateModal={() => {
              setEditingProduct(null);
              setIsProductFormOpen(true);
            }}
            onSelectTab={handleSelectTab}
          />
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/90 py-6 text-xs text-slate-500 text-center">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>© 2026 {storeSettings.storeName || 'Nura Shop'} • POS Cashier Register & Customer Online Shopping</span>
          <div className="flex items-center gap-4 text-slate-400">
            <button onClick={() => setCurrentTab('shop')} className="hover:text-emerald-400 transition-colors">Catalog & POS</button>
            {isAdminLoggedIn ? (
              <>
                <button onClick={() => handleSelectTab('inventory')} className="hover:text-emerald-400 transition-colors">Inventory</button>
                <button onClick={() => handleSelectTab('orders')} className="hover:text-emerald-400 transition-colors">Orders</button>
                <button onClick={() => handleSelectTab('dashboard')} className="hover:text-emerald-400 transition-colors">Analytics</button>
              </>
            ) : (
              <button onClick={() => setIsAdminLoginOpen(true)} className="hover:text-emerald-400 text-emerald-400 font-semibold transition-colors flex items-center gap-1">
                🔒 Cashier Login
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* MODALS & DRAWERS */}

      {/* Admin Login Modal */}
      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
        onLoginSuccess={handleAdminLoginSuccess}
        storeSettings={storeSettings}
      />

      {/* MODALS & DRAWERS */}

      {/* POS Cart Checkout Drawer */}
      <POSCartDrawer
        isOpen={isCartDrawerOpen}
        onClose={() => setIsCartDrawerOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateCartQuantity}
        onClearCart={handleClearCart}
        onCheckout={handleCheckout}
        storeSettings={storeSettings}
      />

      {/* Digital Sales Receipt Modal */}
      <ReceiptModal
        order={selectedReceiptOrder}
        onClose={() => setSelectedReceiptOrder(null)}
        storeSettings={storeSettings}
      />

      {/* Store Settings Modal */}
      <StoreSettingsModal
        settings={storeSettings}
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onSave={handleSaveStoreSettings}
        onResetCatalog={handleResetCatalog}
        onClearOrders={handleClearOrders}
        onExportData={handleExportData}
        onImportData={handleImportData}
      />

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProductDetail}
        onClose={() => setSelectedProductDetail(null)}
        onAddToCart={handleAddToCart}
        inCartCount={selectedProductDetail ? (cart.find(c => c.product.id === selectedProductDetail.id)?.quantity || 0) : 0}
      />

      {/* Product Add / Edit Modal */}
      <ProductFormModal
        product={editingProduct}
        isOpen={isProductFormOpen}
        onClose={() => {
          setIsProductFormOpen(false);
          setEditingProduct(null);
        }}
        onSave={handleSaveProduct}
      />

      {/* Floating Success Toast Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white font-semibold text-xs px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 animate-bounce">
          <span className="w-2 h-2 rounded-full bg-white"></span>
          <span>{toastMessage}</span>
        </div>
      )}

    </div>
  );
}
