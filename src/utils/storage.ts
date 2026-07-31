import { ProductItem, Order, ActivityLog, CartItem, StoreSettings } from '../types';
import { INITIAL_PRODUCTS, INITIAL_ORDERS, INITIAL_ACTIVITIES } from '../data/initialData';

const PRODUCTS_KEY = 'shop_studio_products_v1';
const ORDERS_KEY = 'shop_studio_orders_v1';
const ACTIVITIES_KEY = 'shop_studio_activities_v1';
const CART_KEY = 'shop_studio_cart_v1';
const STORE_SETTINGS_KEY = 'shop_studio_settings_v1';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  storeName: 'Nura Shop',
  tagline: 'Retail & Inventory POS',
  phone: '613354157',
  address: 'Mogadishu, Somalia',
  taxRate: 0,
  currencySymbol: '$',
  receiptNote: 'Mahadsanid! Waad ku mahadsantahay iibsashadaada.',
  adminPin: '1234',
  requirePinForAdmin: false,
  adminName: 'Abdirahman Othman',
  adminEmail: 'admin@nurashop.so',
  evcNumber: '613354157',
  zaadNumber: '+252 63 4000000',
  edahabNumber: '+252 65 3000000',
  bankAccount: 'Premier Bank: 102938475'
};

export const getStoredStoreSettings = (): StoreSettings => {
  try {
    const raw = localStorage.getItem(STORE_SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (!parsed.evcNumber || parsed.evcNumber === '+252 61 5000000') {
        parsed.evcNumber = '613354157';
      }
      return { ...DEFAULT_STORE_SETTINGS, ...parsed };
    }
  } catch (e) {
    console.error('Failed to load store settings', e);
  }
  return DEFAULT_STORE_SETTINGS;
};

export const saveStoredStoreSettings = (settings: StoreSettings): void => {
  try {
    localStorage.setItem(STORE_SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save store settings', e);
  }
};

// Products storage
export const getStoredProducts = (): ProductItem[] => {
  try {
    const raw = localStorage.getItem(PRODUCTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load products from storage', e);
  }
  saveStoredProducts(INITIAL_PRODUCTS);
  return INITIAL_PRODUCTS;
};

export const saveStoredProducts = (products: ProductItem[]): void => {
  try {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
  } catch (e) {
    console.error('Failed to save products', e);
  }
};

// Orders storage
export const getStoredOrders = (): Order[] => {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load orders', e);
  }
  saveStoredOrders(INITIAL_ORDERS);
  return INITIAL_ORDERS;
};

export const saveStoredOrders = (orders: Order[]): void => {
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  } catch (e) {
    console.error('Failed to save orders', e);
  }
};

export const addOrder = (newOrder: Order): Order[] => {
  const existing = getStoredOrders();
  const updated = [newOrder, ...existing];
  saveStoredOrders(updated);
  return updated;
};

// Activity log storage
export const getStoredActivities = (): ActivityLog[] => {
  try {
    const raw = localStorage.getItem(ACTIVITIES_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load activities', e);
  }
  saveStoredActivities(INITIAL_ACTIVITIES);
  return INITIAL_ACTIVITIES;
};

export const saveStoredActivities = (activities: ActivityLog[]): void => {
  try {
    localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(activities));
  } catch (e) {
    console.error('Failed to save activities', e);
  }
};

export const addActivity = (log: Omit<ActivityLog, 'id' | 'timestamp'>): ActivityLog => {
  const existing = getStoredActivities();
  const newLog: ActivityLog = {
    ...log,
    id: `act-${Date.now()}`,
    timestamp: 'Just now'
  };
  const updated = [newLog, ...existing.slice(0, 49)]; // Keep max 50
  saveStoredActivities(updated);
  return newLog;
};

// Shopping Cart Storage
export const getStoredCart = (): CartItem[] => {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load cart', e);
  }
  return [];
};

export const saveStoredCart = (cart: CartItem[]): void => {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch (e) {
    console.error('Failed to save cart', e);
  }
};

// Helpers
export const generateSKU = (category: string): string => {
  const prefix = category.substring(0, 2).toUpperCase();
  const randomNum = Math.floor(100 + Math.random() * 900);
  return `${prefix}-${randomNum}`;
};

export const generateOrderNumber = (): string => {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${new Date().getFullYear()}-${num}`;
};
