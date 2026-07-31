import React, { useState } from 'react';
import { CartItem, PaymentMethod, StoreSettings } from '../types';
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  CreditCard, 
  DollarSign, 
  Smartphone, 
  ShoppingBag, 
  Tag, 
  Check, 
  Sparkles,
  Printer,
  Building2,
  PhoneCall,
  QrCode,
  ShieldCheck,
  Lock,
  KeyRound,
  AlertCircle
} from 'lucide-react';

interface POSCartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onClearCart: () => void;
  onCheckout: (
    customerName: string, 
    customerEmail: string, 
    paymentMethod: PaymentMethod,
    discountAmount: number
  ) => void;
  storeSettings?: StoreSettings;
}

export const POSCartDrawer: React.FC<POSCartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  onClearCart,
  onCheckout,
  storeSettings
}) => {
  const [customerName, setCustomerName] = useState<string>('Guest Customer');
  const [customerEmail, setCustomerEmail] = useState<string>('guest@store.com');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('EVC Plus');
  const [couponCode, setCouponCode] = useState<string>('');
  const [appliedDiscountPct, setAppliedDiscountPct] = useState<number>(0);
  const [couponMessage, setCouponMessage] = useState<string>('');

  // Cashier PIN confirmation state
  const [showPinModal, setShowPinModal] = useState<boolean>(false);
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string | null>(null);

  if (!isOpen) return null;

  const taxRate = storeSettings?.taxRate ?? 0;
  const subtotal = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  const discountAmount = (subtotal * appliedDiscountPct) / 100;
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const tax = taxableAmount * (taxRate / 100);
  const totalAmount = taxableAmount + tax;

  const handleApplyCoupon = () => {
    const code = couponCode.trim().toUpperCase();
    if (code === 'SAVE10') {
      setAppliedDiscountPct(10);
      setCouponMessage('10% VIP Discount Applied!');
    } else if (code === 'SUMMER20') {
      setAppliedDiscountPct(20);
      setCouponMessage('20% Seasonal Promo Applied!');
    } else {
      setCouponMessage('Invalid coupon code. Try SAVE10');
    }
  };

  const handleCompleteTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    // Check if Cashier PIN lock is required
    if (storeSettings?.requirePinForAdmin) {
      setShowPinModal(true);
      setPinInput('');
      setPinError(null);
    } else {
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
      onCheckout(customerName, customerEmail, paymentMethod, discountAmount);
    } else {
      setPinError('PIN-ka Cashier-ka waa magaldarro! Fadlan dib u tijaabi.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-slate-900 border-l border-slate-800 h-full flex flex-col justify-between shadow-2xl">
        
        {/* Drawer Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-bold text-white">POS Cashier Checkout</h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/20">
              {cart.reduce((a, b) => a + b.quantity, 0)} items
            </span>
          </div>

          <div className="flex items-center gap-2">
            {cart.length > 0 && (
              <button
                onClick={onClearCart}
                className="text-xs text-rose-400 hover:text-rose-300 font-medium px-2 py-1 bg-rose-950/30 rounded border border-rose-900/40 transition-colors"
              >
                Clear Cart
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 divide-y divide-slate-800/60">
          {cart.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <ShoppingBag className="w-12 h-12 text-slate-700 mx-auto" />
              <p className="text-sm font-semibold text-slate-400">POS Cart is Empty</p>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Select items from the Shop Catalog to add them to this checkout session.
              </p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.product.id} className="pt-3 first:pt-0 flex items-center justify-between gap-3">
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="w-12 h-12 rounded-lg object-cover bg-slate-950 border border-slate-800 flex-shrink-0"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80';
                  }}
                />

                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-100 line-clamp-1">{item.product.name}</h4>
                  <div className="text-[10px] text-slate-400 font-mono">${item.product.price.toFixed(2)} each</div>
                  <div className="text-[10px] text-slate-500">Stock left: {item.product.stock}</div>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 p-1 rounded-lg">
                  <button
                    onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                    className="p-1 text-slate-400 hover:text-white transition-colors"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-xs font-bold text-slate-100 px-1.5">{item.quantity}</span>
                  <button
                    onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                    disabled={item.quantity >= item.product.stock}
                    className="p-1 text-slate-400 hover:text-white transition-colors disabled:opacity-30"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

                <div className="text-right font-bold text-xs text-slate-100 min-w-[50px]">
                  ${(item.product.price * item.quantity).toFixed(2)}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Order Billing & Checkout Details */}
        {cart.length > 0 && (
          <form onSubmit={handleCompleteTransaction} className="p-4 border-t border-slate-800 bg-slate-950/80 space-y-4">
            
            {/* Customer Details */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-slate-400 font-semibold block mb-1">Customer Name</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 font-semibold block mb-1">Email Receipt To</label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>
            </div>

            {/* Discount Code */}
            <div className="space-y-1">
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  placeholder="Promo Code (e.g. SAVE10)"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-200 uppercase"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded font-medium border border-slate-700"
                >
                  Apply
                </button>
              </div>
              {couponMessage && (
                <p className={`text-[10px] font-medium ${appliedDiscountPct > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {couponMessage}
                </p>
              )}
            </div>

            {/* Payment Method Selector */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[10px] text-slate-300 font-semibold flex items-center gap-1">
                  <Smartphone className="w-3 h-3 text-emerald-400" />
                  <span>Offline & Local Payment Methods</span>
                </label>
                <span className="text-[9px] text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                  Offline Direct
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'EVC Plus', icon: PhoneCall, label: 'EVC Plus' },
                  { id: 'ZAAD Service', icon: Smartphone, label: 'ZAAD' },
                  { id: 'e-Dahab', icon: QrCode, label: 'e-Dahab' },
                  { id: 'Bank Transfer', icon: Building2, label: 'Bank' },
                  { id: 'Cash', icon: DollarSign, label: 'Cash' },
                  { id: 'Credit Card', icon: CreditCard, label: 'Card' }
                ].map((m) => {
                  const IconComponent = m.icon;
                  const isSelected = paymentMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaymentMethod(m.id as PaymentMethod)}
                      className={`flex items-center justify-center gap-1 py-1.5 px-1 rounded-lg text-[11px] font-bold border transition-all ${
                        isSelected
                          ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/60 ring-1 ring-emerald-500/30'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200'
                      }`}
                    >
                      <IconComponent className="w-3 h-3 shrink-0" />
                      <span className="truncate">{m.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Offline Payment Helper Card */}
              <div className="mt-2.5 p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-[11px] space-y-2">
                {paymentMethod === 'EVC Plus' && (
                  <div className="space-y-2">
                    <p className="font-bold text-emerald-400 flex items-center gap-1 text-xs">
                      <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
                      <span>EVC Plus Number: <strong className="text-white font-mono font-extrabold">{storeSettings?.evcNumber || '613354157'}</strong></span>
                    </p>
                    <div className="p-2 bg-slate-900 rounded-xl font-mono text-emerald-400 font-extrabold text-center select-all border border-emerald-500/30 text-xs shadow-inner">
                      *712*{storeSettings?.evcNumber || '613354157'}*{totalAmount.toFixed(2)}#
                    </div>

                    {/* Direct Touch Call Button */}
                    <a
                      href={`tel:*712*${storeSettings?.evcNumber || '613354157'}*${totalAmount.toFixed(2)}%23`}
                      className="w-full py-2.5 px-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all border border-emerald-400/30 active:scale-95 text-center"
                    >
                      <PhoneCall className="w-4 h-4 text-white animate-bounce shrink-0" />
                      <span>📞 TOUCH TO CALL DIRECT & ENTER PIN</span>
                    </a>

                    <div className="p-2 bg-amber-500/10 border border-amber-500/30 rounded-lg text-[10px] text-amber-300 font-medium">
                      ⏳ Marka aad lacagta bixiso, dalabka wuxuu noqonayaa <strong>PENDING</strong> si uu Maamulaha (Admin) u oggolaado (Approve).
                    </div>
                  </div>
                )}

                {paymentMethod === 'ZAAD Service' && (
                  <div className="space-y-2">
                    <p className="font-bold text-amber-400 flex items-center gap-1 text-xs">
                      <Smartphone className="w-3.5 h-3.5 text-amber-400" />
                      <span>ZAAD Service Code (*880*)</span>
                    </p>
                    <div className="p-2 bg-slate-900 rounded-xl font-mono text-amber-400 font-extrabold text-center select-all border border-amber-500/30 text-xs">
                      *880*{storeSettings?.zaadNumber || '4000000'}*{totalAmount.toFixed(2)}#
                    </div>
                    <a
                      href={`tel:*880*${storeSettings?.zaadNumber || '4000000'}*${totalAmount.toFixed(2)}%23`}
                      className="w-full py-2 px-3 bg-amber-600 hover:bg-amber-500 text-slate-950 font-extrabold rounded-xl text-xs flex items-center justify-center gap-2 transition-all text-center"
                    >
                      <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                      <span>📞 Touch Call Direct (ZAAD PIN)</span>
                    </a>
                  </div>
                )}

                {paymentMethod === 'e-Dahab' && (
                  <div className="space-y-2">
                    <p className="font-bold text-orange-400 flex items-center gap-1 text-xs">
                      <QrCode className="w-3.5 h-3.5 text-orange-400" />
                      <span>e-Dahab Code (*789*)</span>
                    </p>
                    <div className="p-2 bg-slate-900 rounded-xl font-mono text-orange-400 font-extrabold text-center select-all border border-orange-500/30 text-xs">
                      *789*{storeSettings?.edahabNumber || '3000000'}*{totalAmount.toFixed(2)}#
                    </div>
                    <a
                      href={`tel:*789*${storeSettings?.edahabNumber || '3000000'}*${totalAmount.toFixed(2)}%23`}
                      className="w-full py-2 px-3 bg-orange-600 hover:bg-orange-500 text-white font-extrabold rounded-xl text-xs flex items-center justify-center gap-2 transition-all text-center"
                    >
                      <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                      <span>📞 Touch Call Direct (e-Dahab PIN)</span>
                    </a>
                  </div>
                )}

                {paymentMethod === 'Bank Transfer' && (
                  <div className="space-y-1">
                    <p className="font-bold text-emerald-400 flex items-center gap-1">
                      <Building2 className="w-3 h-3" />
                      <span>Direct Bank Transfer</span>
                    </p>
                    <div className="p-1.5 bg-slate-900 rounded font-mono text-slate-200 text-center border border-slate-800">
                      {storeSettings?.bankAccount || 'Premier Bank Acc: 102938475'}
                    </div>
                    <p className="text-[9px] text-slate-400">Transfer funds to store Premier Bank / Dahabshiil Account</p>
                  </div>
                )}

                {paymentMethod === 'Cash' && (
                  <div className="flex items-center gap-2 text-slate-300">
                    <DollarSign className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div>
                      <p className="font-bold text-slate-200">Physical Cash (Kaash)</p>
                      <p className="text-[9px] text-slate-400">Collect kaash in register drawer from customer.</p>
                    </div>
                  </div>
                )}

                {paymentMethod === 'Credit Card' && (
                  <p className="text-[10px] text-slate-400">Swipe or tap customer Visa/Mastercard credit card at POS reader.</p>
                )}
              </div>
            </div>

            {/* Bill Calculations */}
            <div className="space-y-1.5 pt-2 border-t border-slate-800 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              {appliedDiscountPct > 0 && (
                <div className="flex justify-between text-emerald-400 font-semibold">
                  <span>Discount ({appliedDiscountPct}%)</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-400">
                <span>Sales Tax ({taxRate > 0 ? `${taxRate}%` : 'No Tax 0%'})</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-white pt-1.5 border-t border-slate-800">
                <span>Total Due</span>
                <span className="text-emerald-400">${totalAmount.toFixed(2)}</span>
              </div>
            </div>

            {/* Cashier PIN Lock Indicator */}
            {storeSettings?.requirePinForAdmin && (
              <div className="flex items-center justify-between p-2 bg-amber-500/10 border border-amber-500/30 rounded-lg text-[11px] text-amber-300">
                <span className="flex items-center gap-1.5 font-semibold">
                  <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Cashier Pay Protection: Active</span>
                </span>
                <span className="text-[10px] text-amber-400 font-mono font-bold">PIN Protected</span>
              </div>
            )}

            {/* Checkout Submit */}
            <button
              type="submit"
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-2"
            >
              {storeSettings?.requirePinForAdmin ? (
                <>
                  <Lock className="w-4 h-4 text-amber-300 animate-pulse" />
                  <span>PAY & AUTHORIZE CASHIER PIN (${totalAmount.toFixed(2)})</span>
                </>
              ) : (
                <>
                  <Printer className="w-4 h-4" />
                  <span>Complete Sale & Print Receipt (${totalAmount.toFixed(2)})</span>
                </>
              )}
            </button>

          </form>
        )}

      </div>

      {/* Cashier PIN Verification Modal Overlay */}
      {showPinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 animate-fade-in">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl text-center space-y-4 relative">
            
            <button
              onClick={() => setShowPinModal(false)}
              className="absolute top-3 right-3 p-1 text-slate-400 hover:text-white rounded-lg bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-center mx-auto text-amber-400">
              <KeyRound className="w-6 h-6 animate-bounce" />
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-bold text-white">Cashier PIN Required</h3>
              <p className="text-xs text-slate-400">
                Fadlan geli PIN-ka Cashier-ka si aad u fasaxdo bixinta lacagta <strong>(${totalAmount.toFixed(2)})</strong>.
              </p>
            </div>

            {pinError && (
              <div className="p-2.5 bg-rose-500/10 border border-rose-500/30 rounded-lg text-xs text-rose-400 flex items-center justify-center gap-1.5 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{pinError}</span>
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

            <p className="text-[10px] text-slate-500 font-mono">
              Secured by Nura POS Cashier Protection
            </p>
          </div>
        </div>
      )}

    </div>
  );
};
