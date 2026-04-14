/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  onAuthStateChanged, 
  User 
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc, 
  collection, 
  addDoc, 
  query, 
  where, 
  onSnapshot, 
  updateDoc, 
  serverTimestamp,
  orderBy,
  limit,
  Timestamp
} from 'firebase/firestore';
import { 
  Clock, 
  Search, 
  FileText, 
  Settings, 
  Plus, 
  LogOut, 
  Car, 
  Bike, 
  Languages, 
  Download,
  CheckCircle2,
  AlertCircle,
  Loader2,
  LayoutDashboard,
  History
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import * as XLSX from 'xlsx';
import { format } from 'date-fns';

import { auth, db, signInWithGoogle, logout } from './lib/firebase';
import { cn, formatBST } from './lib/utils';
import './i18n';

// --- Types ---

interface GarageProfile {
  name: string;
  address: string;
  ownerEmail: string;
  language: 'bn' | 'en';
  createdAt: any;
}

interface ParkingEntry {
  id: string;
  tokenNumber: string;
  vehicleCategory: 'Motorcycle' | 'Cycle' | 'Private Car';
  vehicleModel: string;
  customerName: string;
  customerPhone: string;
  entryTime: any;
  exitTime: any;
  status: 'active' | 'released';
  garageId: string;
}

interface Customer {
  phone: string;
  name: string;
  lastVehicleModel: string;
  lastVehicleCategory: string;
}

// --- Components ---

const LoadingScreen = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-50">
    <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
  </div>
);

const AuthScreen = () => {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-700 p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 rounded-3xl shadow-2xl max-w-md w-full text-center"
      >
        <div className="w-20 h-20 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Car className="w-10 h-10 text-blue-600" />
        </div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">{t('appName')}</h1>
        <p className="text-slate-500 mb-8">{t('welcome')}</p>
        <button
          onClick={signInWithGoogle}
          className="w-full flex items-center justify-center gap-3 bg-white border-2 border-slate-200 py-3 rounded-xl font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/layout/google.svg" alt="Google" className="w-5 h-5" />
          {t('loginWithGoogle')}
        </button>
      </motion.div>
    </div>
  );
};

const OnboardingScreen = ({ user, onComplete }: { user: User, onComplete: () => void }) => {
  const { t, i18n } = useTranslation();
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name) return;
    setLoading(true);
    try {
      await setDoc(doc(db, 'garages', user.uid), {
        name,
        address,
        ownerEmail: user.email,
        language: i18n.language,
        createdAt: serverTimestamp()
      });
      onComplete();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white p-8 rounded-3xl shadow-xl max-w-lg w-full"
      >
        <h2 className="text-2xl font-bold text-slate-900 mb-6">{t('setupGarage')}</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t('garageName')}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="e.g. Rahim Garage"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t('garageAddress')}</label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
              rows={3}
              placeholder="e.g. Mirpur, Dhaka"
            />
          </div>
          <div className="flex gap-4 mb-6">
            <button
              onClick={() => i18n.changeLanguage('bn')}
              className={cn(
                "flex-1 py-2 rounded-lg border-2 transition-all",
                i18n.language === 'bn' ? "border-blue-600 bg-blue-50 text-blue-600" : "border-slate-200 text-slate-500"
              )}
            >
              বাংলা
            </button>
            <button
              onClick={() => i18n.changeLanguage('en')}
              className={cn(
                "flex-1 py-2 rounded-lg border-2 transition-all",
                i18n.language === 'en' ? "border-blue-600 bg-blue-50 text-blue-600" : "border-slate-200 text-slate-500"
              )}
            >
              English
            </button>
          </div>
          <button
            onClick={handleSave}
            disabled={loading || !name}
            className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-5 h-5 animate-spin" />}
            {t('saveProfile')}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default function App() {
  const { t, i18n } = useTranslation();
  const [user, setUser] = useState<User | null>(null);
  const [garage, setGarage] = useState<GarageProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'entry' | 'search' | 'reports' | 'settings'>('dashboard');
  const [currentTime, setCurrentTime] = useState(new Date());

  // Real-time clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const docRef = doc(db, 'garages', u.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data() as GarageProfile;
          setGarage(data);
          i18n.changeLanguage(data.language);
        }
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [i18n]);

  if (loading) return <LoadingScreen />;
  if (!user) return <AuthScreen />;
  if (!garage) return <OnboardingScreen user={user} onComplete={() => window.location.reload()} />;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-[240px] bg-sidebar-bg text-white flex flex-col p-6 border-r border-border-theme">
        <div className="mb-10">
          <div className="flex items-center gap-2">
            <div className="text-xl font-extrabold tracking-tight">
              SMART<span className="text-accent">PARK</span> BD
            </div>
          </div>
          <p className="text-[10px] text-white/40 uppercase tracking-widest mt-1">{garage.name}</p>
        </div>

        <nav className="flex-1 space-y-2">
          <NavItem 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
            icon={<LayoutDashboard className="w-4 h-4" />} 
            label={t('dashboard')} 
          />
          <NavItem 
            active={activeTab === 'entry'} 
            onClick={() => setActiveTab('entry')} 
            icon={<Plus className="w-4 h-4" />} 
            label={t('parkingEntry')} 
          />
          <NavItem 
            active={activeTab === 'search'} 
            onClick={() => setActiveTab('search')} 
            icon={<Search className="w-4 h-4" />} 
            label={t('search')} 
          />
          <NavItem 
            active={activeTab === 'reports'} 
            onClick={() => setActiveTab('reports')} 
            icon={<FileText className="w-4 h-4" />} 
            label={t('reports')} 
          />
          <NavItem 
            active={activeTab === 'settings'} 
            onClick={() => setActiveTab('settings')} 
            icon={<Settings className="w-4 h-4" />} 
            label={t('settings')} 
          />
        </nav>

        <div className="mt-auto pt-6 border-t border-white/10">
          <div className="flex justify-between text-[10px] font-bold text-white/40 mb-4">
            <span className={cn("cursor-pointer hover:text-accent transition-colors", i18n.language === 'en' && "text-accent")} onClick={() => i18n.changeLanguage('en')}>EN</span>
            <span>|</span>
            <span className={cn("cursor-pointer hover:text-accent transition-colors", i18n.language === 'bn' && "text-accent")} onClick={() => i18n.changeLanguage('bn')}>বাংলা</span>
          </div>
          <button 
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-red-400 hover:bg-red-400/10 transition-colors text-sm font-medium"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-[72px] bg-white border-b border-border-theme px-8 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-4 font-mono text-xs text-text-muted">
              <div className="hidden sm:block">BST Time / বাংলাদেশ সময়:</div>
              <div className="text-lg font-bold text-accent">{formatBST(currentTime).split(',')[1]}</div>
              <div className="opacity-30">|</div>
              <div>{format(currentTime, 'dd MMM, yyyy')}</div>
            </div>
          </div>
          <div className="relative w-64 hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
            <input 
              type="text" 
              placeholder={t('searchPlaceholder')}
              className="w-full pl-10 pr-4 py-2 rounded-full border border-border-theme text-xs focus:ring-1 focus:ring-accent outline-none"
              onClick={() => setActiveTab('search')}
            />
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 bg-bg-primary">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && <DashboardView key="dashboard" garageId={user.uid} setActiveTab={setActiveTab} />}
            {activeTab === 'entry' && <ParkingEntryForm key="entry" garageId={user.uid} onComplete={() => setActiveTab('dashboard')} />}
            {activeTab === 'search' && <SearchView key="search" garageId={user.uid} />}
            {activeTab === 'reports' && <ReportsView key="reports" garageId={user.uid} />}
            {activeTab === 'settings' && <SettingsView key="settings" garage={garage} user={user} />}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function NavItem({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all text-sm font-medium",
        active 
          ? "bg-accent text-white shadow-sm" 
          : "text-white/60 hover:bg-white/5 hover:text-white"
      )}
    >
      {icon}
      {label}
    </button>
  );
}

const DashboardView = ({ garageId, setActiveTab }: { garageId: string, setActiveTab: (tab: string) => void, key?: string }) => {
  const { t } = useTranslation();
  const [entries, setEntries] = useState<ParkingEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'parking_entries'),
      where('garageId', '==', garageId),
      where('status', '==', 'active'),
      orderBy('entryTime', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ParkingEntry));
      setEntries(docs);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [garageId]);

  const stats = useMemo(() => {
    const motorcycle = entries.filter(e => e.vehicleCategory === 'Motorcycle').length;
    const cycle = entries.filter(e => e.vehicleCategory === 'Cycle').length;
    const car = entries.filter(e => e.vehicleCategory === 'Private Car').length;
    return { motorcycle, cycle, car, total: entries.length };
  }, [entries]);

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-accent" /></div>;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8"
    >
      {/* Left Column: Active List */}
      <div className="space-y-8">
        <div className="bg-white rounded-[12px] shadow-sm border border-border-theme overflow-hidden">
          <div className="p-6 border-b border-border-theme flex justify-between items-center">
            <h3 className="font-bold text-base text-text-main flex items-center gap-3 border-l-4 border-accent pl-3">
              {t('active')}
            </h3>
            <span className="bg-blue-50 text-accent px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
              {entries.length} {t('active')}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-bg-primary text-text-muted text-[10px] uppercase tracking-widest">
                <tr>
                  <th className="px-6 py-4 font-bold">{t('tokenNumber')}</th>
                  <th className="px-6 py-4 font-bold">{t('customerName')}</th>
                  <th className="px-6 py-4 font-bold">{t('vehicleCategory')}</th>
                  <th className="px-6 py-4 font-bold">{t('entry')}</th>
                  <th className="px-6 py-4 font-bold"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-theme">
                {entries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-bg-primary/50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="bg-bg-primary text-text-main px-2 py-1 rounded border border-border-theme font-mono font-bold text-xs">
                        #{entry.tokenNumber}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-sm text-text-main">{entry.customerName}</div>
                      <div className="text-[10px] text-text-muted">{entry.customerPhone}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-text-main">
                        {entry.vehicleCategory === 'Private Car' ? <Car className="w-3.5 h-3.5" /> : <Bike className="w-3.5 h-3.5" />}
                        <span>{t(entry.vehicleCategory.toLowerCase().replace(' ', ''))}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-text-muted">
                      {entry.entryTime?.toDate ? format(entry.entryTime.toDate(), 'hh:mm a') : '...'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleRelease(entry.id)}
                        className="text-accent hover:underline font-bold text-xs"
                      >
                        {t('release')}
                      </button>
                    </td>
                  </tr>
                ))}
                {entries.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-text-muted text-sm">
                      {t('noResults')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Right Column: Stats */}
      <div className="space-y-6">
        <div className="bg-white rounded-[12px] shadow-sm border border-border-theme p-6">
          <h3 className="font-bold text-base text-text-main mb-6 border-l-4 border-amber-500 pl-3">
            Daily Analytics
          </h3>
          <div className="space-y-4">
            <StatCard label={t('totalEntries')} value={stats.total} color="blue" />
            <StatCard label={t('motorcycle')} value={stats.motorcycle} color="indigo" />
            <StatCard label={t('cycle')} value={stats.cycle} color="emerald" />
            <StatCard label={t('privateCar')} value={stats.car} color="amber" />
          </div>
          <button 
            onClick={() => setActiveTab('reports')}
            className="w-full mt-6 py-2.5 border border-border-theme rounded-lg text-xs font-bold text-text-muted hover:bg-bg-primary transition-colors"
          >
            {t('downloadExcel')}
          </button>
        </div>

        <div className="bg-sidebar-bg rounded-[12px] p-6 text-white">
          <div className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-4">System Status</div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-success-theme animate-pulse"></div>
            <span className="text-xs font-medium">Secure Server Connected</span>
          </div>
          <p className="text-[10px] text-white/30">Last backup: 2 mins ago</p>
        </div>
      </div>
    </motion.div>
  );
};

const handleRelease = async (id: string) => {
  try {
    await updateDoc(doc(db, 'parking_entries', id), {
      status: 'released',
      exitTime: serverTimestamp()
    });
  } catch (error) {
    console.error(error);
  }
};

const StatCard = ({ label, value, color }: { label: string, value: number, color: string }) => {
  const borderColors: any = {
    blue: "border-accent",
    indigo: "border-indigo-500",
    emerald: "border-success-theme",
    amber: "border-amber-500",
  };

  return (
    <div className={cn("flex justify-between items-center p-4 bg-white rounded-lg border border-border-theme border-l-4 shadow-sm", borderColors[color])}>
      <div className="stat-info">
        <h4 className="text-[10px] font-bold text-text-muted uppercase tracking-wider">{label}</h4>
        <p className="text-2xl font-extrabold text-text-main leading-tight">{value}</p>
      </div>
    </div>
  );
};

const ParkingEntryForm = ({ garageId, onComplete }: { garageId: string, onComplete: () => void, key?: string }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    tokenNumber: '',
    customerPhone: '',
    customerName: '',
    vehicleCategory: 'Motorcycle' as any,
    vehicleModel: '',
  });
  const [loading, setLoading] = useState(false);
  const [autoFillActive, setAutoFillActive] = useState(false);

  // Smart Auto-fill
  useEffect(() => {
    if (formData.customerPhone.length >= 10) {
      const q = query(
        collection(db, 'customers'),
        where('garageId', '==', garageId),
        where('phone', '==', formData.customerPhone),
        limit(1)
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        if (!snapshot.empty) {
          const data = snapshot.docs[0].data() as Customer;
          setFormData(prev => ({
            ...prev,
            customerName: data.name,
            vehicleModel: data.lastVehicleModel,
            vehicleCategory: data.lastVehicleCategory as any
          }));
          setAutoFillActive(true);
        } else {
          setAutoFillActive(false);
        }
      });
      return () => unsubscribe();
    }
  }, [formData.customerPhone, garageId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.tokenNumber || !formData.customerPhone || !formData.customerName) return;
    setLoading(true);

    try {
      // 1. Add Entry
      await addDoc(collection(db, 'parking_entries'), {
        ...formData,
        entryTime: serverTimestamp(),
        exitTime: null,
        status: 'active',
        garageId
      });

      // 2. Update/Create Customer for future auto-fill
      const customerId = `${garageId}_${formData.customerPhone}`;
      await setDoc(doc(db, 'customers', customerId), {
        phone: formData.customerPhone,
        name: formData.customerName,
        lastVehicleModel: formData.vehicleModel,
        lastVehicleCategory: formData.vehicleCategory,
        garageId
      });

      onComplete();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-2xl mx-auto"
    >
      <div className="bg-white rounded-[12px] shadow-sm border border-border-theme p-8">
        <h2 className="text-base font-bold text-text-main mb-8 flex items-center gap-3 border-l-4 border-accent pl-3">
          {t('parkingEntry')}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-text-muted uppercase tracking-wider">{t('customerPhone')}</label>
              <div className="relative">
                <input
                  type="tel"
                  required
                  value={formData.customerPhone}
                  onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-border-theme focus:border-accent outline-none text-sm"
                  placeholder="017xxxxxxxx"
                />
                {autoFillActive && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-success-theme text-[9px] font-bold uppercase">
                    <CheckCircle2 className="w-3 h-3" />
                    {t('autoFillHint')}
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-text-muted uppercase tracking-wider">{t('tokenNumber')}</label>
              <input
                type="text"
                required
                value={formData.tokenNumber}
                onChange={(e) => setFormData({ ...formData, tokenNumber: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-border-theme focus:border-accent outline-none font-mono font-bold text-sm"
                placeholder="e.g. 101"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-text-muted uppercase tracking-wider">{t('customerName')}</label>
              <input
                type="text"
                required
                value={formData.customerName}
                onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-border-theme focus:border-accent outline-none text-sm"
                placeholder="John Doe"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-text-muted uppercase tracking-wider">{t('vehicleCategory')}</label>
              <select
                value={formData.vehicleCategory}
                onChange={(e) => setFormData({ ...formData, vehicleCategory: e.target.value as any })}
                className="w-full px-4 py-2.5 rounded-lg border border-border-theme focus:border-accent outline-none bg-white text-sm"
              >
                <option value="Motorcycle">{t('motorcycle')}</option>
                <option value="Cycle">{t('cycle')}</option>
                <option value="Private Car">{t('privateCar')}</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-text-muted uppercase tracking-wider">{t('vehicleModel')}</label>
            <input
              type="text"
              value={formData.vehicleModel}
              onChange={(e) => setFormData({ ...formData, vehicleModel: e.target.value })}
              className="w-full px-4 py-2.5 rounded-lg border border-border-theme focus:border-accent outline-none text-sm"
              placeholder="e.g. Yamaha FZS / Toyota Corolla"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-accent text-white py-3.5 rounded-lg font-bold text-sm hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-sm"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
            {t('submit')}
          </button>
        </form>
      </div>
    </motion.div>
  );
};

const SearchView = ({ garageId }: { garageId: string, key?: string }) => {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<ParkingEntry[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!searchTerm) {
      setResults([]);
      return;
    }

    setLoading(true);
    // Note: Firestore doesn't support full-text search natively. 
    // For this tool, we'll fetch recent entries and filter client-side for simplicity,
    // or use multiple queries if needed. Here we fetch all active/recent entries.
    const q = query(
      collection(db, 'parking_entries'),
      where('garageId', '==', garageId),
      orderBy('entryTime', 'desc'),
      limit(100)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ParkingEntry));
      const filtered = docs.filter(e => 
        e.customerPhone.includes(searchTerm) || 
        e.tokenNumber.includes(searchTerm) || 
        e.vehicleModel.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.customerName.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setResults(filtered);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [searchTerm, garageId]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="relative max-w-2xl mx-auto">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-12 pr-4 py-3 rounded-full border border-border-theme focus:border-accent outline-none text-sm shadow-sm"
          placeholder={t('searchPlaceholder')}
        />
      </div>

      <div className="bg-white rounded-[12px] shadow-sm border border-border-theme overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-bg-primary text-text-muted text-[10px] uppercase tracking-widest">
              <tr>
                <th className="px-6 py-4 font-bold">{t('tokenNumber')}</th>
                <th className="px-6 py-4 font-bold">{t('customerName')}</th>
                <th className="px-6 py-4 font-bold">{t('vehicleCategory')}</th>
                <th className="px-6 py-4 font-bold">{t('status')}</th>
                <th className="px-6 py-4 font-bold">{t('entry')}</th>
                <th className="px-6 py-4 font-bold"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-theme">
              {results.map((entry) => (
                <tr key={entry.id} className="hover:bg-bg-primary/50 transition-colors">
                  <td className="px-6 py-4 font-mono font-bold text-text-main text-xs">#{entry.tokenNumber}</td>
                  <td className="px-6 py-4">
                    <div className="font-bold text-sm text-text-main">{entry.customerName}</div>
                    <div className="text-[10px] text-text-muted">{entry.customerPhone}</div>
                  </td>
                  <td className="px-6 py-4 text-xs text-text-main">{t(entry.vehicleCategory.toLowerCase().replace(' ', ''))}</td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider",
                      entry.status === 'active' ? "bg-blue-50 text-accent" : "bg-slate-100 text-text-muted"
                    )}>
                      {t(entry.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-[10px] text-text-muted">
                    {entry.entryTime?.toDate ? format(entry.entryTime.toDate(), 'dd MMM, hh:mm a') : '...'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {entry.status === 'active' && (
                      <button 
                        onClick={() => handleRelease(entry.id)}
                        className="text-accent hover:underline font-bold text-xs"
                      >
                        {t('release')}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {results.length === 0 && searchTerm && !loading && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-text-muted text-sm">
                    {t('noResults')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
};

const ReportsView = ({ garageId }: { garageId: string, key?: string }) => {
  const { t } = useTranslation();
  const [entries, setEntries] = useState<ParkingEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'parking_entries'),
      where('garageId', '==', garageId),
      orderBy('entryTime', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ParkingEntry));
      setEntries(docs);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [garageId]);

  const downloadExcel = () => {
    const data = entries.map(e => ({
      [t('tokenNumber')]: e.tokenNumber,
      [t('customerName')]: e.customerName,
      [t('customerPhone')]: e.customerPhone,
      [t('vehicleCategory')]: t(e.vehicleCategory.toLowerCase().replace(' ', '')),
      [t('vehicleModel')]: e.vehicleModel,
      [t('status')]: t(e.status),
      [t('entry')]: e.entryTime?.toDate ? format(e.entryTime.toDate(), 'yyyy-MM-dd HH:mm:ss') : '',
      [t('exit')]: e.exitTime?.toDate ? format(e.exitTime.toDate(), 'yyyy-MM-dd HH:mm:ss') : '',
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Parking Report");
    XLSX.writeFile(wb, `Garage_Report_${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
  };

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-blue-600" /></div>;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-text-main border-l-4 border-accent pl-3">{t('reports')}</h2>
        <button 
          onClick={downloadExcel}
          className="flex items-center gap-2 bg-success-theme text-white px-5 py-2.5 rounded-lg font-bold text-sm hover:opacity-90 transition-all shadow-sm"
        >
          <Download className="w-4 h-4" />
          {t('downloadExcel')}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-[12px] border border-border-theme shadow-sm border-l-4 border-accent">
          <div className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-1">{t('totalEntries')}</div>
          <div className="text-3xl font-extrabold text-text-main">{entries.length}</div>
        </div>
        <div className="bg-white p-6 rounded-[12px] border border-border-theme shadow-sm border-l-4 border-indigo-500">
          <div className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-1">{t('totalReleased')}</div>
          <div className="text-3xl font-extrabold text-text-main">{entries.filter(e => e.status === 'released').length}</div>
        </div>
      </div>

      <div className="bg-white rounded-[12px] shadow-sm border border-border-theme overflow-hidden">
        <div className="p-6 border-b border-border-theme font-bold text-sm text-text-main">{t('dailyReport')}</div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-bg-primary text-text-muted text-[10px] uppercase tracking-widest">
              <tr>
                <th className="px-6 py-4 font-bold">{t('date')}</th>
                <th className="px-6 py-4 font-bold">{t('totalEntries')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-theme">
              {/* Simplified daily aggregation */}
              {Array.from(new Set(entries.map(e => e.entryTime?.toDate ? format(e.entryTime.toDate(), 'dd MMM yyyy') : ''))).map(date => (
                <tr key={date} className="hover:bg-bg-primary/50">
                  <td className="px-6 py-4 font-bold text-sm text-text-main">{date}</td>
                  <td className="px-6 py-4 text-sm text-text-main">
                    {entries.filter(e => e.entryTime?.toDate && format(e.entryTime.toDate(), 'dd MMM yyyy') === date).length}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
};

const SettingsView = ({ garage, user }: { garage: GarageProfile, user: User, key?: string }) => {
  const { t, i18n } = useTranslation();

  const changeLanguage = async (lang: 'bn' | 'en') => {
    try {
      await updateDoc(doc(db, 'garages', user.uid), { language: lang });
      i18n.changeLanguage(lang);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-2xl mx-auto space-y-8"
    >
      <div className="bg-white p-8 rounded-[12px] shadow-sm border border-border-theme">
        <h2 className="text-base font-bold text-text-main mb-8 flex items-center gap-3 border-l-4 border-accent pl-3">
          {t('language')}
        </h2>
        <div className="flex gap-4">
          <button
            onClick={() => changeLanguage('bn')}
            className={cn(
              "flex-1 py-3.5 rounded-lg border border-border-theme font-bold text-sm transition-all",
              i18n.language === 'bn' ? "bg-accent text-white border-accent" : "text-text-muted hover:bg-bg-primary"
            )}
          >
            বাংলা (Bangla)
          </button>
          <button
            onClick={() => changeLanguage('en')}
            className={cn(
              "flex-1 py-3.5 rounded-lg border border-border-theme font-bold text-sm transition-all",
              i18n.language === 'en' ? "bg-accent text-white border-accent" : "text-text-muted hover:bg-bg-primary"
            )}
          >
            English
          </button>
        </div>
      </div>

      <div className="bg-white p-8 rounded-[12px] shadow-sm border border-border-theme">
        <h2 className="text-base font-bold text-text-main mb-6 border-l-4 border-indigo-500 pl-3">{t('setupGarage')}</h2>
        <div className="space-y-6">
          <div>
            <div className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1">{t('garageName')}</div>
            <div className="text-lg font-extrabold text-text-main">{garage.name}</div>
          </div>
          <div>
            <div className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1">{t('garageAddress')}</div>
            <div className="text-sm text-text-main">{garage.address || 'N/A'}</div>
          </div>
          <div>
            <div className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1">Owner Email</div>
            <div className="text-sm text-text-main">{garage.ownerEmail}</div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
