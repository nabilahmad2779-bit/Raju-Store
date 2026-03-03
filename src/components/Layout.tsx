import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Users, 
  Wallet, 
  Truck, 
  Settings,
  Moon,
  Sun,
  Globe
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab }) => {
  const { t, theme, setTheme, language, setLanguage } = useApp();

  const navItems = [
    { id: 'dashboard', icon: <LayoutDashboard size={20} />, label: t('dashboard') },
    { id: 'inventory', icon: <Package size={20} />, label: t('inventory') },
    { id: 'pos', icon: <ShoppingCart size={20} />, label: t('pos') },
    { id: 'settings', icon: <Settings size={20} />, label: t('settings') },
  ];

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-200 flex`}>
      {/* Sidebar for Desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 h-screen sticky top-0 z-50">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800">
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter">RAJU STORE</h1>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Inventory & POS</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${
                activeTab === item.id 
                  ? 'bg-slate-900 text-white shadow-lg shadow-slate-200 dark:shadow-none' 
                  : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {item.icon}
              <span className="text-sm">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <button 
            onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
          >
            <Globe size={20} />
            <span className="text-sm">{language === 'en' ? 'Bengali' : 'English'}</span>
          </button>
          <button 
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
          >
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            <span className="text-sm">{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-h-screen relative">
        {/* Mobile Header */}
        <header className="lg:hidden p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center sticky top-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md z-30">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Raju Store</h1>
          <div className="flex gap-2">
            <button 
              onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-600 dark:text-slate-400"
            >
              <Globe size={20} />
            </button>
            <button 
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-600 dark:text-slate-400"
            >
              {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 pb-24 lg:pb-8 overflow-x-hidden max-w-7xl mx-auto w-full">
          {children}
        </main>

        {/* Bottom Nav (Mobile Only) */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-t border-slate-100 dark:border-slate-800 px-2 py-2 flex justify-between items-center z-40">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 flex-1 py-1 transition-colors ${
                activeTab === item.id 
                  ? 'text-slate-900 dark:text-white' 
                  : 'text-slate-400 dark:text-slate-600'
              }`}
            >
              {item.icon}
              <span className="text-[10px] font-bold uppercase tracking-wider">{item.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
};
