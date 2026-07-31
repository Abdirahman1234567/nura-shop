import React, { useState } from 'react';
import { ProductItem } from '../types';
import { 
  X, 
  ShoppingCart, 
  Star, 
  Package, 
  Sparkles, 
  TrendingUp, 
  Tag, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle,
  Barcode,
  Building2,
  DollarSign
} from 'lucide-react';

interface ProductDetailModalProps {
  product: ProductItem | null;
  onClose: () => void;
  onAddToCart: (product: ProductItem) => void;
  inCartCount: number;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
  inCartCount
}) => {
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const [isLoadingAdvice, setIsLoadingAdvice] = useState<boolean>(false);

  if (!product) return null;

  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= product.minStockAlert;
  const profitMarginPct = (((product.price - product.costPrice) / product.price) * 100).toFixed(1);
  const unitProfit = product.price - product.costPrice;

  const handleFetchAiAdvice = async () => {
    setIsLoadingAdvice(true);
    try {
      const response = await fetch('/api/generate-product-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: product.name,
          category: product.category,
          promptType: 'inventory_advice',
          context: `Stock count: ${product.stock}, Price: $${product.price}, Cost: $${product.costPrice}, Sales: ${product.salesCount}`
        })
      });
      const data = await response.json();
      setAiAdvice(data.result || data.fallback);
    } catch (e) {
      setAiAdvice(`Stock Strategy for ${product.name}:\n• Keep min safety stock at ${product.minStockAlert} units.\n• Offer bundle discount to boost volume.`);
    } finally {
      setIsLoadingAdvice(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl my-8">
        
        {/* Header Image & Info Banner */}
        <div className="relative h-40 sm:h-48 bg-slate-950 overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover object-center opacity-85 group-hover:scale-105 transition-transform"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/50 to-slate-950/30" />
          
          <button
            onClick={onClose}
            className="absolute top-3 right-3 p-1.5 text-slate-300 hover:text-white bg-slate-950/70 hover:bg-slate-950 rounded-full backdrop-blur-md transition-colors border border-slate-700/50"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-4">
            <div>
              <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 backdrop-blur-md">
                {product.category}
              </span>
              <h2 className="text-base sm:text-lg font-extrabold text-white mt-1 line-clamp-1">
                {product.name}
              </h2>
            </div>

            <div className="text-right shrink-0">
              <div className="text-lg sm:text-xl font-extrabold text-white">${product.price.toFixed(2)}</div>
              <div className="text-[10px] text-emerald-400 font-semibold">{profitMarginPct}% Profit Margin</div>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto text-xs text-slate-300">
          
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Stock Level</span>
              <div className={`text-sm font-bold mt-1 ${
                isOutOfStock ? 'text-rose-400' : isLowStock ? 'text-amber-400' : 'text-emerald-400'
              }`}>
                {product.stock} units
              </div>
              <span className="text-[10px] text-slate-500">Min Alert: {product.minStockAlert}</span>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Cost Price</span>
              <div className="text-sm font-bold text-white mt-1">${product.costPrice.toFixed(2)}</div>
              <span className="text-[10px] text-emerald-400">+${unitProfit.toFixed(2)} profit</span>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Total Revenue</span>
              <div className="text-sm font-bold text-white mt-1">${product.revenue.toLocaleString()}</div>
              <span className="text-[10px] text-slate-500">{product.salesCount} total sales</span>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Rating & Reviews</span>
              <div className="text-sm font-bold text-amber-400 mt-1 flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-400" />
                <span>{product.rating}</span>
              </div>
              <span className="text-[10px] text-slate-500">{product.reviewsCount} customer reviews</span>
            </div>

          </div>

          {/* Product Description */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-100 text-sm">Product Overview</h4>
            <p className="leading-relaxed text-slate-300">{product.description}</p>
          </div>

          {/* Spec Features */}
          {product.features && product.features.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-bold text-slate-100 text-sm">Features & Specifications</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {product.features.map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2 p-2 bg-slate-950 rounded-lg border border-slate-800">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                    <span className="text-slate-300">{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Supplier & Barcode metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-800 text-[11px]">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-slate-500" />
              <span className="text-slate-400">Supplier:</span>
              <span className="font-semibold text-slate-200">{product.supplier || 'N/A'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Barcode className="w-4 h-4 text-slate-500" />
              <span className="text-slate-400">Barcode / EAN:</span>
              <span className="font-mono text-slate-200">{product.barcode || 'N/A'}</span>
            </div>
          </div>

          {/* AI Inventory Advisor Section */}
          <div className="bg-slate-950 border border-emerald-500/30 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <h4 className="font-bold text-white text-xs">AI Inventory & Pricing Assistant</h4>
              </div>
              <button
                onClick={handleFetchAiAdvice}
                disabled={isLoadingAdvice}
                className="px-3 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-lg border border-emerald-500/30 transition-colors"
              >
                {isLoadingAdvice ? 'Analyzing...' : 'Generate AI Advice'}
              </button>
            </div>

            {aiAdvice && (
              <div className="text-xs text-slate-300 whitespace-pre-line leading-relaxed bg-slate-900 p-3 rounded-lg border border-slate-800">
                {aiAdvice}
              </div>
            )}
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between gap-4">
          <div className="text-xs text-slate-400">
            SKU: <strong className="font-mono text-slate-200">{product.sku}</strong>
          </div>

          <button
            onClick={() => {
              onAddToCart(product);
              onClose();
            }}
            disabled={isOutOfStock}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs shadow-lg transition-all ${
              isOutOfStock
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30'
            }`}
          >
            <ShoppingCart className="w-4 h-4" />
            <span>{inCartCount > 0 ? `Add Another (${inCartCount} in POS)` : 'Add to POS Cashier'}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
