import React, { useState, useRef } from 'react';
import { StoreSettings } from '../types';
import { 
  X, 
  Store, 
  Check, 
  Percent, 
  Phone, 
  MapPin, 
  Tag, 
  ShieldCheck, 
  KeyRound, 
  User, 
  Mail, 
  Database, 
  Download, 
  Upload, 
  RefreshCw, 
  Trash2, 
  DollarSign, 
  FileText,
  Activity,
  Sliders,
  HardDrive
} from 'lucide-react';

interface StoreSettingsModalProps {
  settings: StoreSettings;
  isOpen: boolean;
  onClose: () => void;
  onSave: (newSettings: StoreSettings) => void;
  onResetCatalog?: () => void;
  onClearOrders?: () => void;
  onExportData?: () => void;
  onImportData?: (fileContent: string) => void;
}

type AdminTab = 'general' | 'security' | 'data' | 'system';

export const StoreSettingsModal: React.FC<StoreSettingsModalProps> = ({
  settings,
  isOpen,
  onClose,
  onSave,
  onResetCatalog,
  onClearOrders,
  onExportData,
  onImportData
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('general');
  const [storeName, setStoreName] = useState(settings.storeName || 'Nura Shop');
  const [tagline, setTagline] = useState(settings.tagline || '');
  const [phone, setPhone] = useState(settings.phone || '');
  const [address, setAddress] = useState(settings.address || '');
  const [taxRate, setTaxRate] = useState(settings.taxRate ?? 0);
  const [currencySymbol, setCurrencySymbol] = useState(settings.currencySymbol || '$');
  const [receiptNote, setReceiptNote] = useState(settings.receiptNote || 'Mahadsanid! Waad ku mahadsantahay iibsashadaada.');
  
  // Offline Payment Accounts
  const [evcNumber, setEvcNumber] = useState(settings.evcNumber || '+252 61 5000000');
  const [zaadNumber, setZaadNumber] = useState(settings.zaadNumber || '+252 63 4000000');
  const [edahabNumber, setEdahabNumber] = useState(settings.edahabNumber || '+252 65 3000000');
  const [bankAccount, setBankAccount] = useState(settings.bankAccount || 'Premier Bank: 102938475');
  
  // Security
  const [requirePinForAdmin, setRequirePinForAdmin] = useState(settings.requirePinForAdmin || false);
  const [adminPin, setAdminPin] = useState(settings.adminPin || '1234');
  const [adminName, setAdminName] = useState(settings.adminName || 'Abdirahman Othman');
  const [adminEmail, setAdminEmail] = useState(settings.adminEmail || 'admin@nurashop.so');

  const [notification, setNotification] = useState<string | null>(null);
  const importFileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const showLocalNotice = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeName.trim()) return;

    onSave({
      storeName: storeName.trim(),
      tagline: tagline.trim(),
      phone: phone.trim(),
      address: address.trim(),
      taxRate: Number(taxRate) || 0,
      currencySymbol: currencySymbol.trim() || '$',
      receiptNote: receiptNote.trim(),
      adminPin: adminPin.trim() || '1234',
      requirePinForAdmin,
      adminName: adminName.trim(),
      adminEmail: adminEmail.trim(),
      evcNumber: evcNumber.trim(),
      zaadNumber: zaadNumber.trim(),
      edahabNumber: edahabNumber.trim(),
      bankAccount: bankAccount.trim()
    });
    onClose();
  };

  const handleImportFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content && onImportData) {
        try {
          onImportData(content);
          showLocalNotice('Data backup imported successfully!');
        } catch (err) {
          showLocalNotice('Invalid backup JSON file.');
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-md shadow-emerald-500/20">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Full Admin & Control Panel</h3>
                <span className="px-2 py-0.5 text-[9px] font-extrabold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-md">
                  Master Admin
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Maamulka Guud ee Dukaanka Nura Shop, Nabadgelyada & Keydka Data-da</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center border-b border-slate-800 bg-slate-950/40 px-4 text-xs font-semibold overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('general')}
            className={`py-3 px-4 flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'general'
                ? 'border-emerald-500 text-emerald-400 bg-slate-800/40'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Store className="w-4 h-4" />
            <span>Store Identity & Branding</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('security')}
            className={`py-3 px-4 flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'security'
                ? 'border-emerald-500 text-emerald-400 bg-slate-800/40'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Security & Admin Access</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('data')}
            className={`py-3 px-4 flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'data'
                ? 'border-emerald-500 text-emerald-400 bg-slate-800/40'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>Data Operations & Backup</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('system')}
            className={`py-3 px-4 flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'system'
                ? 'border-emerald-500 text-emerald-400 bg-slate-800/40'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>System Status</span>
          </button>
        </div>

        {/* Local Notification */}
        {notification && (
          <div className="mx-6 mt-3 p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-300 text-xs font-medium flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{notification}</span>
          </div>
        )}

        {/* Tab Content Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 text-xs flex-1">
          
          {/* TAB 1: GENERAL BRANDING */}
          {activeTab === 'general' && (
            <div className="space-y-4 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1 flex items-center gap-1.5">
                    <Store className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Magaca Dukaanka (Store Name) *</span>
                  </label>
                  <input
                    type="text"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    placeholder="e.g. Nura Shop"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-bold focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Hal-dhigga / Category Tagline</span>
                  </label>
                  <input
                    type="text"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    placeholder="e.g. Retail Shop & POS Solutions"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Telefoonka (Phone)</span>
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+252 61 5000000"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1 flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Astaanta Lacagta (Currency)</span>
                  </label>
                  <select
                    value={currencySymbol}
                    onChange={(e) => setCurrencySymbol(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 font-bold"
                  >
                    <option value="$">$ (USD Dollar)</option>
                    <option value="Sh.So">Sh.So (Somali Shilling)</option>
                    <option value="€">€ (Euro)</option>
                    <option value="£">£ (Pound)</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1 flex items-center gap-1.5">
                    <Percent className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Canshuurta (Default Tax %)</span>
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    value={taxRate}
                    onChange={(e) => setTaxRate(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
              </div>

              {/* Offline Mobile Money & Bank Merchant Settings */}
              <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Phone className="w-4 h-4 text-emerald-400" />
                    <span>Offline & Local Payment Accounts (EVC / ZAAD / e-Dahab / Bank)</span>
                  </h4>
                  <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    Local Direct Payments
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-300 font-semibold block mb-1 text-[11px]">
                      EVC Plus Merchant Phone Number (*712*)
                    </label>
                    <input
                      type="text"
                      value={evcNumber}
                      onChange={(e) => setEvcNumber(e.target.value)}
                      placeholder="+252 61 5000000"
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-slate-300 font-semibold block mb-1 text-[11px]">
                      ZAAD Service Merchant Number (*880*)
                    </label>
                    <input
                      type="text"
                      value={zaadNumber}
                      onChange={(e) => setZaadNumber(e.target.value)}
                      placeholder="+252 63 4000000"
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-slate-300 font-semibold block mb-1 text-[11px]">
                      e-Dahab Merchant Number (*789*)
                    </label>
                    <input
                      type="text"
                      value={edahabNumber}
                      onChange={(e) => setEdahabNumber(e.target.value)}
                      placeholder="+252 65 3000000"
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-slate-300 font-semibold block mb-1 text-[11px]">
                      Bank Account Details (Premier / Dahabshiil / Salaam)
                    </label>
                    <input
                      type="text"
                      value={bankAccount}
                      onChange={(e) => setBankAccount(e.target.value)}
                      placeholder="Premier Bank Acc: 102938475"
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Cinwaanka (Store Address)</span>
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Mogadishu, Somalia"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Qoraalka Rasiidhka (Receipt Footnote Note)</span>
                </label>
                <textarea
                  rows={2}
                  value={receiptNote}
                  onChange={(e) => setReceiptNote(e.target.value)}
                  placeholder="e.g. Mahadsanid! Waad ku mahadsantahay iibsashadaada."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          )}

          {/* TAB 2: SECURITY & ADMIN ACCESS */}
          {activeTab === 'security' && (
            <div className="space-y-4 animate-fade-in">
              <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-emerald-400" />
                    <div>
                      <p className="font-bold text-slate-200">Require Security PIN for Checkout & Cashier Pay (Xir Cashier Pay)</p>
                      <p className="text-[10px] text-slate-400">Lock payment processing & sensitive operations behind Cashier PIN</p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={requirePinForAdmin}
                    onChange={(e) => setRequirePinForAdmin(e.target.checked)}
                    className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
                  />
                </div>

                {requirePinForAdmin && (
                  <div className="pt-3 border-t border-slate-800">
                    <label className="text-slate-300 font-semibold block mb-1">Set 4-Digit Security PIN</label>
                    <input
                      type="password"
                      maxLength={6}
                      value={adminPin}
                      onChange={(e) => setAdminPin(e.target.value)}
                      placeholder="••••"
                      className="w-full max-w-xs bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono tracking-widest text-center focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Master Admin Name</span>
                  </label>
                  <input
                    type="text"
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500 font-semibold"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Admin Email Address</span>
                  </label>
                  <input
                    type="email"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: DATA OPERATIONS & BACKUP */}
          {activeTab === 'data' && (
            <div className="space-y-4 animate-fade-in">
              <input
                type="file"
                ref={importFileInputRef}
                onChange={handleImportFileSelected}
                accept=".json"
                className="hidden"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold">
                    <Download className="w-4 h-4" />
                    <span>Export JSON Backup</span>
                  </div>
                  <p className="text-[11px] text-slate-400">Save full local database (Products, Orders, Activities & Settings) to a downloadable file.</p>
                  <button
                    type="button"
                    onClick={() => {
                      if (onExportData) onExportData();
                      showLocalNotice('Backup file downloaded successfully!');
                    }}
                    className="w-full py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 rounded-lg font-semibold transition-all flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Backup JSON</span>
                  </button>
                </div>

                <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                  <div className="flex items-center gap-2 text-cyan-400 font-bold">
                    <Upload className="w-4 h-4" />
                    <span>Import JSON Backup</span>
                  </div>
                  <p className="text-[11px] text-slate-400">Restore store state from an existing JSON backup file on your device.</p>
                  <button
                    type="button"
                    onClick={() => importFileInputRef.current?.click()}
                    className="w-full py-2 bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 border border-cyan-500/30 rounded-lg font-semibold transition-all flex items-center justify-center gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload & Restore Backup</span>
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 space-y-3">
                <h4 className="font-bold text-slate-200">System Reset Options (Kansal & Reset)</h4>
                
                <div className="p-3 bg-rose-500/5 border border-rose-500/20 rounded-xl flex items-center justify-between gap-4">
                  <div>
                    <p className="font-bold text-rose-300">Shubi Alaabtii Hore (Reset Product Catalog)</p>
                    <p className="text-[10px] text-slate-400">Restore initial sample items and stock numbers</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('Ma hubtaa inaad rabto inaad dib u soo celiso alaabtii hore? (Reset products to initial sample data)')) {
                        if (onResetCatalog) onResetCatalog();
                        showLocalNotice('Product catalog reset to factory sample data.');
                      }
                    }}
                    className="px-3 py-1.5 bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 rounded-lg font-semibold transition-all flex items-center gap-1.5 shrink-0"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Reset Products</span>
                  </button>
                </div>

                <div className="p-3 bg-rose-500/5 border border-rose-500/20 rounded-xl flex items-center justify-between gap-4">
                  <div>
                    <p className="font-bold text-rose-300">Clear Order History & Log</p>
                    <p className="text-[10px] text-slate-400">Wipe completed transactions and reset revenue counters</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('Ma hubtaa inaad rabto inaad tirtirto dhammaan dhokumentiyada amarrada iyo iibka?')) {
                        if (onClearOrders) onClearOrders();
                        showLocalNotice('Order history cleared.');
                      }
                    }}
                    className="px-3 py-1.5 bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 rounded-lg font-semibold transition-all flex items-center gap-1.5 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear Orders</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SYSTEM STATUS */}
          {activeTab === 'system' && (
            <div className="space-y-4 animate-fade-in">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl">
                  <div className="flex items-center gap-2 text-slate-400 mb-1">
                    <Database className="w-4 h-4 text-emerald-400" />
                    <span>Storage System</span>
                  </div>
                  <p className="text-base font-bold text-white">Browser LocalStorage</p>
                  <p className="text-[10px] font-mono text-emerald-400">Status: Active & Persistent</p>
                </div>

                <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl">
                  <div className="flex items-center gap-2 text-slate-400 mb-1">
                    <HardDrive className="w-4 h-4 text-emerald-400" />
                    <span>Framework Mode</span>
                  </div>
                  <p className="text-base font-bold text-white">React 19 + Vite</p>
                  <p className="text-[10px] text-slate-400">Server API: Express Proxy</p>
                </div>

                <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl col-span-2 sm:col-span-1">
                  <div className="flex items-center gap-2 text-slate-400 mb-1">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Security Engine</span>
                  </div>
                  <p className="text-base font-bold text-emerald-400">Operational</p>
                  <p className="text-[10px] text-slate-400">PIN Protection: {requirePinForAdmin ? 'ON' : 'OFF'}</p>
                </div>
              </div>
            </div>
          )}

          {/* Modal Footer Controls */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
            <span className="text-[10px] text-slate-500 font-mono">Nura Shop Admin • v2.0</span>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-lg transition-colors"
              >
                Kansal (Cancel)
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg shadow-md shadow-emerald-600/20 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
              >
                <Check className="w-4 h-4" />
                <span>Keedi Isbeddellada (Save Admin)</span>
              </button>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
};
