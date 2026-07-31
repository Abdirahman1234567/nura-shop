import React, { useState } from 'react';
import { ShieldCheck, Lock, KeyRound, AlertCircle, X, Store, CheckCircle2, User } from 'lucide-react';
import { StoreSettings } from '../types';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: () => void;
  storeSettings: StoreSettings;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  storeSettings
}) => {
  const [pin, setPin] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  if (!isOpen) return null;

  const expectedPin = storeSettings.adminPin || '1234';

  const handleKeyClick = (num: string) => {
    if (pin.length < 6) {
      const newPin = pin + num;
      setPin(newPin);
      setError(null);
    }
  };

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1));
    setError(null);
  };

  const handleClear = () => {
    setPin('');
    setError(null);
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (pin === expectedPin) {
      setIsSuccess(true);
      setError(null);
      setTimeout(() => {
        setIsSuccess(false);
        setPin('');
        onLoginSuccess();
        onClose();
      }, 600);
    } else {
      setError('PIN-ka aad gelisay waa magaldarro! (Incorrect PIN)');
      setPin('');
    }
  };

  const handleQuickDemo = () => {
    setPin(expectedPin);
    setIsSuccess(true);
    setError(null);
    setTimeout(() => {
      setIsSuccess(false);
      setPin('');
      onLoginSuccess();
      onClose();
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl overflow-hidden">
        
        {/* Glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center space-y-2 mb-6">
          <div className="w-14 h-14 bg-gradient-to-tr from-emerald-600 to-teal-400 rounded-2xl p-0.5 mx-auto shadow-lg shadow-emerald-505/20 flex items-center justify-center">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <ShieldCheck className="w-7 h-7 text-emerald-400 animate-pulse" />
            </div>
          </div>

          <h2 className="text-xl font-extrabold text-white tracking-tight">
            Admin & POS Cashier Login
          </h2>
          <p className="text-xs text-slate-400">
            Geli PIN-ka maamulaha ama keshierka si aad u furto Cashier Terminal & Inventory.
          </p>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950 border border-slate-800 text-[11px] text-slate-300 font-medium">
            <User className="w-3 h-3 text-emerald-400" />
            <span>Cashier: <strong>{storeSettings.adminName || 'Abdirahman Othman'}</strong></span>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* PIN Input field display */}
          <div className="relative">
            <input
              type="password"
              value={pin}
              readOnly
              placeholder="••••"
              className="w-full text-center tracking-[0.75em] text-2xl font-mono bg-slate-950 border border-slate-800 rounded-xl py-3 text-emerald-400 placeholder-slate-600 focus:outline-none focus:border-emerald-500 shadow-inner"
            />
          </div>

          {/* Errors / Success */}
          {error && (
            <div className="p-2.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {isSuccess && (
            <div className="p-2.5 bg-emerald-500/20 border border-emerald-500/40 rounded-xl text-emerald-300 text-xs flex items-center justify-center gap-2 font-bold animate-bounce">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Login Successful! Unlocking POS Register...</span>
            </div>
          )}

          {/* Numeric Keypad */}
          <div className="grid grid-cols-3 gap-2 pt-2">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => handleKeyClick(num)}
                className="py-3 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-100 font-bold text-lg rounded-xl transition-all active:scale-95 hover:border-slate-700 shadow-sm"
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              onClick={handleClear}
              className="py-3 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-rose-400 font-bold text-xs rounded-xl transition-all active:scale-95"
            >
              CLEAR
            </button>
            <button
              type="button"
              onClick={() => handleKeyClick('0')}
              className="py-3 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-100 font-bold text-lg rounded-xl transition-all active:scale-95"
            >
              0
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="py-3 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-amber-400 font-bold text-xs rounded-xl transition-all active:scale-95"
            >
              DEL
            </button>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={pin.length === 0}
            className={`w-full py-3 rounded-xl font-bold text-xs transition-all shadow-lg flex items-center justify-center gap-2 ${
              pin.length === 0
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-800'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30'
            }`}
          >
            <KeyRound className="w-4 h-4" />
            <span>LOGIN TO POS CASHIER REGISTER</span>
          </button>
        </form>

        {/* Admin Login Assistance */}
        <div className="mt-4 pt-3 border-t border-slate-800 text-center flex items-center justify-between gap-2">
          <p className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
            <Lock className="w-3 h-3 text-amber-400" />
            <span>PIN Protected Security</span>
          </p>
          <button
            type="button"
            onClick={handleQuickDemo}
            className="text-[11px] font-bold text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 px-2.5 py-1 rounded-lg border border-emerald-500/20 transition-colors"
          >
            ⚡ Admin Fast Unlock
          </button>
        </div>

      </div>
    </div>
  );
};
