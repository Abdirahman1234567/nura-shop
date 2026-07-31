import React, { useState, useEffect, useRef } from 'react';
import { ProductItem, ProductCategory, ProductStatus } from '../types';
import { generateSKU } from '../utils/storage';
import { X, Sparkles, Plus, Trash2, Package, AlertCircle, Upload, Image as ImageIcon, Link as LinkIcon, Check, FileImage } from 'lucide-react';

interface ProductFormModalProps {
  product: ProductItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (productData: Partial<ProductItem>) => void;
}

const CATEGORIES: ProductCategory[] = [
  'Electronics',
  'Apparel & Fashion',
  'Home & Living',
  'Books & Stationery',
  'Beauty & Health',
  'Sports & Outdoors',
  'Food & Beverage'
];

const SAMPLE_PRESETS = [
  { name: 'Headphones', url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80' },
  { name: 'Smartwatch', url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80' },
  { name: 'Sneakers', url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80' },
  { name: 'Backpack', url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80' },
  { name: 'Coffee Cup', url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80' },
  { name: 'Camera', url: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80' }
];

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  product,
  isOpen,
  onClose,
  onSave
}) => {
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Electronics');
  const [price, setPrice] = useState<string | number>('49.99');
  const [costPrice, setCostPrice] = useState<string | number>('20.00');
  const [stock, setStock] = useState<string | number>('25');
  const [minStockAlert, setMinStockAlert] = useState<string | number>('10');
  const [description, setDescription] = useState('');
  const [supplier, setSupplier] = useState('');
  const [barcode, setBarcode] = useState('');
  const [image, setImage] = useState('');
  const [imageMode, setImageMode] = useState<'upload' | 'url' | 'presets'>('upload');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [features, setFeatures] = useState<string[]>(['High grade quality', 'Warranty included']);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleProcessFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Fadlan soo dooro fayl sawir ah (JPG, PNG, WEBP, GIF)');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage('Faylka sawirka waa inuu ka yar yahay 5MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64Url = e.target?.result as string;
      if (base64Url) {
        setImage(base64Url);
        setErrorMessage('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleProcessFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleProcessFile(file);
    }
  };

  useEffect(() => {
    setErrorMessage('');
    if (product) {
      setName(product.name);
      setSku(product.sku);
      setCategory(product.category);
      setPrice(product.price);
      setCostPrice(product.costPrice);
      setStock(product.stock);
      setMinStockAlert(product.minStockAlert);
      setDescription(product.description);
      setSupplier(product.supplier || '');
      setBarcode(product.barcode || '');
      setImage(product.image);
      setImageMode(product.image.startsWith('data:') ? 'upload' : 'upload');
      setFeatures(product.features || []);
    } else {
      setName('');
      setSku(generateSKU('Electronics'));
      setCategory('Electronics');
      setPrice('49.99');
      setCostPrice('20.00');
      setStock('25');
      setMinStockAlert('10');
      setDescription('');
      setSupplier('');
      setBarcode(Math.floor(100000000000 + Math.random() * 900000000000).toString());
      setImage('');
      setImageMode('upload');
      setFeatures(['High durability', '1-year warranty']);
    }
  }, [product, isOpen]);

  if (!isOpen) return null;

  const handleCategoryChange = (newCat: ProductCategory) => {
    setCategory(newCat);
    if (!product) {
      setSku(generateSKU(newCat));
    }
  };

  const handleAiAutoFill = async () => {
    if (!name.trim()) {
      setErrorMessage('Fadlan geli magaca alaabta marka hore / Please enter a Product Name first!');
      return;
    }

    setIsGeneratingAi(true);
    setErrorMessage('');
    try {
      const response = await fetch('/api/generate-product-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: name,
          category: category,
          promptType: 'description'
        })
      });
      const data = await response.json();
      if (data.result) {
        setDescription(data.result);
      } else if (data.fallback) {
        setDescription(data.fallback);
      } else {
        setDescription(`Premium ${name} designed for superior performance in ${category}. Built with durable materials.`);
      }
    } catch (e) {
      setDescription(`Premium ${name} designed for superior performance in ${category}. Built with durable materials.`);
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!name.trim()) {
      setErrorMessage('Magaca alaabta waa qasab (Product Name is required).');
      return;
    }

    const numPrice = parseFloat(String(price));
    if (isNaN(numPrice) || numPrice < 0) {
      setErrorMessage('Fadlan geli qiimaha saxda ah (Please enter a valid selling price $0.00 or higher).');
      return;
    }

    const numCost = parseFloat(String(costPrice));
    if (isNaN(numCost) || numCost < 0) {
      setErrorMessage('Fadlan geli qiimaha inta ay ku joogto (Please enter a valid cost price).');
      return;
    }

    const numStock = parseInt(String(stock), 10);
    if (isNaN(numStock) || numStock < 0) {
      setErrorMessage('Fadlan geli tirada alaabta saxda ah (Please enter a valid stock quantity).');
      return;
    }

    const numMinStock = parseInt(String(minStockAlert), 10);
    if (isNaN(numMinStock) || numMinStock < 0) {
      setErrorMessage('Fadlan geli xadka alaabtu markay hoos u dhacdo (Please enter a valid minimum stock alert level).');
      return;
    }

    const status: ProductStatus = numStock <= 0 ? 'Out of Stock' : numStock <= numMinStock ? 'Low Stock' : 'In Stock';

    onSave({
      id: product ? product.id : `prod-${Date.now()}`,
      sku: sku.trim() || generateSKU(category),
      name: name.trim(),
      category,
      price: numPrice,
      costPrice: numCost,
      stock: numStock,
      minStockAlert: numMinStock,
      description: description.trim() || `${name.trim()} (${category})`,
      supplier: supplier.trim(),
      barcode: barcode.trim(),
      image: image.trim() || 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80',
      features,
      rating: product ? product.rating : 4.8,
      reviewsCount: product ? product.reviewsCount : 12,
      salesCount: product ? product.salesCount : 0,
      revenue: product ? product.revenue : 0,
      tags: [category, 'Retail'],
      dateAdded: product ? product.dateAdded : new Date().toISOString().split('T')[0],
      status,
      isFeatured: product ? product.isFeatured : false
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl my-8">
        
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">
              {product ? 'Edit Catalog Product' : 'Add New Retail Product'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Validation Error Alert */}
        {errorMessage && (
          <div className="mx-6 mt-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-lg flex items-start gap-2 text-rose-300 text-xs font-medium">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-slate-400 font-semibold block mb-1">Product Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errorMessage) setErrorMessage('');
                }}
                placeholder="e.g. Ergonomic Mechanical Keyboard"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                required
              />
            </div>

            <div>
              <label className="text-slate-400 font-semibold block mb-1">Product Category</label>
              <select
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value as ProductCategory)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-100 focus:outline-none focus:border-emerald-500"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-slate-400 font-semibold block mb-1">Selling Price ($) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => {
                  setPrice(e.target.value);
                  if (errorMessage) setErrorMessage('');
                }}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-100 focus:outline-none focus:border-emerald-500 font-mono"
                required
              />
            </div>

            <div>
              <label className="text-slate-400 font-semibold block mb-1">Cost Price ($) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={costPrice}
                onChange={(e) => {
                  setCostPrice(e.target.value);
                  if (errorMessage) setErrorMessage('');
                }}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-100 focus:outline-none focus:border-emerald-500 font-mono"
                required
              />
            </div>

            <div>
              <label className="text-slate-400 font-semibold block mb-1">Stock Count *</label>
              <input
                type="number"
                min="0"
                value={stock}
                onChange={(e) => {
                  setStock(e.target.value);
                  if (errorMessage) setErrorMessage('');
                }}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-100 focus:outline-none focus:border-emerald-500 font-mono"
                required
              />
            </div>

            <div>
              <label className="text-slate-400 font-semibold block mb-1">Min Alert *</label>
              <input
                type="number"
                min="0"
                value={minStockAlert}
                onChange={(e) => {
                  setMinStockAlert(e.target.value);
                  if (errorMessage) setErrorMessage('');
                }}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-100 focus:outline-none focus:border-emerald-500 font-mono"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-slate-400 font-semibold block mb-1">SKU Number</label>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-100 font-mono"
              />
            </div>

            <div>
              <label className="text-slate-400 font-semibold block mb-1">Supplier / Vendor</label>
              <input
                type="text"
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                placeholder="e.g. Apex Hardware Supply"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-100"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-slate-400 font-semibold">Description & Copy</label>
              <button
                type="button"
                onClick={handleAiAutoFill}
                disabled={isGeneratingAi}
                className="inline-flex items-center gap-1 text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isGeneratingAi ? 'AI Generating...' : 'Auto-Generate with Gemini AI'}</span>
              </button>
            </div>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter product overview and sales copy..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Product Image Manager */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-slate-300 font-semibold flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-emerald-400" />
                <span>Product Image (Sawirka Alaabta)</span>
              </label>
              
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-[11px]">
                <button
                  type="button"
                  onClick={() => setImageMode('upload')}
                  className={`px-2 py-0.5 rounded font-medium flex items-center gap-1 transition-colors ${
                    imageMode === 'upload' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Upload className="w-3 h-3" />
                  <span>Upload File</span>
                </button>
                <button
                  type="button"
                  onClick={() => setImageMode('presets')}
                  className={`px-2 py-0.5 rounded font-medium flex items-center gap-1 transition-colors ${
                    imageMode === 'presets' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <FileImage className="w-3 h-3" />
                  <span>Presets</span>
                </button>
                <button
                  type="button"
                  onClick={() => setImageMode('url')}
                  className={`px-2 py-0.5 rounded font-medium flex items-center gap-1 transition-colors ${
                    imageMode === 'url' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <LinkIcon className="w-3.5 h-3.5" />
                  <span>Link URL</span>
                </button>
              </div>
            </div>

            {/* Hidden native file input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />

            {/* Mode 1: File Upload Dropzone */}
            {imageMode === 'upload' && (
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
                  isDragging
                    ? 'border-emerald-500 bg-emerald-500/10'
                    : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-950'
                }`}
              >
                <div className="flex flex-col items-center justify-center gap-2">
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-full text-emerald-400">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-200">
                      Soo dooro sawir (Click to Browse) ama soo jiid (Drag & Drop)
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Supports JPG, PNG, WEBP, GIF (Max 5MB)
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Mode 2: Preset Selector */}
            {imageMode === 'presets' && (
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                {SAMPLE_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => setImage(preset.url)}
                    className={`relative group rounded-lg overflow-hidden border transition-all aspect-square ${
                      image === preset.url ? 'border-emerald-500 ring-2 ring-emerald-500/30' : 'border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <span className="text-[9px] font-bold text-white px-1 text-center">{preset.name}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Mode 3: Image URL input */}
            {imageMode === 'url' && (
              <input
                type="text"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="Geli link-ga sawirka (https://images.unsplash.com/...)"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500"
              />
            )}

            {/* Live Image Preview Thumbnail */}
            {image && (
              <div className="mt-2.5 p-2 bg-slate-950/80 border border-slate-800 rounded-lg flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 overflow-hidden">
                  <img
                    src={image}
                    alt="Preview"
                    className="w-10 h-10 rounded-md object-cover border border-slate-700 shrink-0"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80';
                    }}
                  />
                  <div className="overflow-hidden">
                    <p className="text-[11px] font-semibold text-emerald-400 truncate">Sawirka la doortay (Active Image)</p>
                    <p className="text-[9px] text-slate-500 truncate">{image.startsWith('data:') ? 'Local file uploaded (Base64)' : image}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setImage('')}
                  className="p-1 text-slate-400 hover:text-rose-400 transition-colors"
                  title="Remove image"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Buttons */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
            
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg shadow-md shadow-emerald-600/20 transition-all cursor-pointer active:scale-95"
            >
              {product ? 'Save Changes' : 'Publish Product'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

