import React from 'react';
import { useApp } from '../context/AppContext';
import { Globe, Moon, Sun, Database, Shield, Info, ChevronRight } from 'lucide-react';

export const Settings: React.FC = () => {
  const { t, language, setLanguage, theme, setTheme } = useApp();

  const exportData = () => {
    // Simulated backup
    const data = {
      timestamp: new Date().toISOString(),
      store: "Raju Store",
      version: "1.0.0"
    };
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `raju_store_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  return (
    <div className="p-4 space-y-6">
      <h2 className="text-xl font-bold dark:text-white">{t('language')} & {t('theme')}</h2>
      
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 overflow-hidden shadow-sm">
        <SettingItem 
          icon={<Globe className="text-blue-500" />} 
          label={t('language')} 
          value={language === 'en' ? 'English' : 'বাংলা'} 
          onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')}
        />
        <SettingItem 
          icon={theme === 'light' ? <Moon className="text-slate-600" /> : <Sun className="text-amber-500" />} 
          label={t('theme')} 
          value={theme === 'light' ? 'Light' : 'Dark'} 
          onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        />
      </div>

      <h2 className="text-xl font-bold dark:text-white">{t('backup')} & {t('privacy')}</h2>
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 overflow-hidden shadow-sm">
        <SettingItem 
          icon={<Database className="text-emerald-500" />} 
          label={t('backup')} 
          onClick={exportData}
        />
        <SettingItem 
          icon={<Shield className="text-rose-500" />} 
          label={t('privacy')} 
          onClick={() => alert("Your data is stored locally and securely.")}
        />
        <SettingItem 
          icon={<Info className="text-slate-400" />} 
          label="App Version" 
          value="1.0.0"
        />
      </div>
    </div>
  );
};

const SettingItem = ({ icon, label, value, onClick }: any) => (
  <button 
    onClick={onClick}
    className="w-full flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors border-b border-slate-50 dark:border-slate-700 last:border-none"
  >
    <div className="flex items-center gap-4">
      <div className="w-10 h-10 bg-slate-50 dark:bg-slate-900 rounded-xl flex items-center justify-center">
        {icon}
      </div>
      <span className="font-bold text-slate-900 dark:text-white">{label}</span>
    </div>
    <div className="flex items-center gap-2">
      {value && <span className="text-sm text-slate-500 dark:text-slate-400">{value}</span>}
      <ChevronRight size={18} className="text-slate-300" />
    </div>
  </button>
);
