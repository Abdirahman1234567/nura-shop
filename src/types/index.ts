export type ProductCategory = 
  | 'Electronics'
  | 'Apparel & Fashion'
  | 'Home & Living'
  | 'Books & Stationery'
  | 'Beauty & Health'
  | 'Sports & Outdoors'
  | 'Food & Beverage';

export type ProductStatus = 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Discontinued';

export interface ProductItem {
  id: string;
  sku: string;
  name: string;
  description: string;
  category: ProductCategory;
  price: number;
  costPrice: number;
  stock: number;
  minStockAlert: number;
  rating: number;
  reviewsCount: number;
  salesCount: number;
  revenue: number;
  image: string;
  tags: string[];
  features: string[];
  dateAdded: string;
  status: ProductStatus;
  isFeatured: boolean;
  supplier?: string;
  barcode?: string;
}

export interface CartItem {
  product: ProductItem;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  image?: string;
}

export type PaymentMethod = 
  | 'EVC Plus'
  | 'ZAAD Service'
  | 'e-Dahab'
  | 'Bank Transfer'
  | 'Cash'
  | 'Credit Card'
  | 'Apple Pay'
  | 'Store Credit';

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  discount: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  status: 'Completed' | 'Processing' | 'Pending' | 'Refunded';
  timestamp: string;
}

export interface ActivityLog {
  id: string;
  type: 'sale' | 'restock' | 'product_added' | 'price_change' | 'refund' | 'inventory_alert' | 'stock_change' | 'system_reset';
  title: string;
  timestamp: string;
  detail: string;
  amount?: number;
}

export interface FilterState {
  search: string;
  category: string;
  status: string;
  sortBy: 'featured' | 'sales' | 'rating' | 'price-asc' | 'price-desc' | 'stock-low';
}

export type ViewTab = 'shop' | 'dashboard' | 'inventory' | 'orders';

export interface StoreSettings {
  storeName: string;
  tagline: string;
  phone: string;
  address: string;
  taxRate: number;
  currencySymbol: string;
  receiptNote: string;
  adminPin: string;
  requirePinForAdmin: boolean;
  adminName: string;
  adminEmail: string;
  evcNumber?: string;
  zaadNumber?: string;
  edahabNumber?: string;
  bankAccount?: string;
}
