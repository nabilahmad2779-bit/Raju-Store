import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useApi } from '../hooks/useApi';
import { TrendingUp, TrendingDown, AlertTriangle, Package, Wallet, Users, Truck, ShoppingCart } from 'lucide-react';
import { motion } from 'motion/react';

export const Dashboard: React.FC<{ setActiveTab: (tab: string) => void }> = ({ setActiveTab }) => {
  const { t } = useApp();
  const { request } = useApi();
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('daily');
  const [stats, setStats] = useState<any>(null);
  const [invStats, setInvStats] = useState<any>(null);

  const fetchStats = async () => {
    const s = await request(`/api/stats/summary?period=${period}`);
    const i = await request('/api/stats/inventory');
    setStats(s);
    setInvStats(i);
  };

  useEffect(() => {
    fetchStats();
  }, [period]);

  if (!stats || !invStats) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="p-4 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-bold dark:text-white">{t('dashboard')}</h2>
        <select 
          value={period} 
          onChange={(e) => setPeriod(e.target.value as any)}
          className="bg-slate-100 dark:bg-slate-800 border-none rounded-lg text-sm px-3 py-1 dark:text-white"
        >
          <option value="daily">{t('daily')}</option>
          <option value="weekly">{t('weekly')}</option>
          <option value="monthly">{t('monthly')}</option>
          <option value="yearly">{t('yearly')}</option>
        </select>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label={t('revenue')} value={stats.revenue} icon={<TrendingUp className="text-emerald-500" />} />
        <StatCard label={t('outstanding')} value={stats.outstanding_credit} icon={<TrendingDown className="text-rose-500" />} />
        <StatCard label={t('expenses')} value={stats.expenses} icon={<Wallet className="text-amber-500" />} />
        <StatCard label={t('profit')} value={stats.profit} icon={<TrendingUp className="text-blue-500" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div 
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="lg:col-span-2 bg-slate-900 dark:bg-slate-800 text-white p-8 rounded-[32px] shadow-xl relative overflow-hidden flex flex-col justify-center min-h-[200px]"
        >
          <div className="relative z-10">
            <h3 className="text-lg font-semibold opacity-80">{t('stockValue')}</h3>
            <p className="text-5xl font-black mt-2 tracking-tighter">৳{invStats.stock_value?.toLocaleString()}</p>
            <div className="flex gap-6 mt-6">
              <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-xl backdrop-blur-md">
                <Package size={18} className="opacity-60" />
                <span className="text-sm font-bold">{invStats.product_count} {t('inventory')}</span>
              </div>
              <div className="flex items-center gap-2 bg-amber-400/20 px-4 py-2 rounded-xl backdrop-blur-md border border-amber-400/30">
                <AlertTriangle size={18} className="text-amber-400" />
                <span className="text-sm text-amber-400 font-black">{invStats.low_stock_count} {t('lowStock')}</span>
              </div>
            </div>
          </div>
          {/* Decorative elements for PC */}
          <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
          <div className="absolute -left-10 -top-10 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl"></div>
        </motion.div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-[32px] border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col">
          <h3 className="font-bold dark:text-white mb-4 flex items-center gap-2">
            <TrendingUp size={18} className="text-blue-500" />
            {t('topProducts')}
          </h3>
          <div className="space-y-3 flex-1">
            {stats.topProducts.map((p: any, i: number) => (
              <div key={i} className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-900/50 rounded-2xl">
                <span className="text-sm font-bold dark:text-white truncate max-w-[120px]">{p.name}</span>
                <span className="text-[10px] font-black bg-white dark:bg-slate-800 px-2 py-1 rounded-lg shadow-sm dark:text-white">
                  {p.total_sold} sold
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h3 className="font-bold dark:text-white flex items-center gap-2">
            <ShoppingCart size={18} className="text-emerald-500" />
            {t('history')}
          </h3>
          <div className="grid grid-cols-1 gap-3">
            {stats.recentSales?.map((s: any, i: number) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 flex justify-between items-center shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl ${s.status === 'credit' ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'}`}>
                    <ShoppingCart size={16} />
                  </div>
                  <div>
                    <p className="font-bold dark:text-white text-sm">{s.customer_name || 'Guest'}</p>
                    <p className="text-[10px] text-slate-500">{new Date(s.created_at).toLocaleString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-black ${s.status === 'credit' ? 'text-rose-500' : 'text-emerald-500'}`}>
                    ৳{s.total_amount}
                  </p>
                  <p className="text-[9px] uppercase tracking-widest font-bold opacity-50 dark:text-white">{s.status}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-bold dark:text-white">Quick Access</h3>
          <div className="grid grid-cols-3 gap-3">
            <ModuleButton 
              label={t('pos')} 
              icon={<ShoppingCart size={24} />} 
              color="bg-blue-500" 
              onClick={() => setActiveTab('pos')} 
            />
            <ModuleButton 
              label={t('inventory')} 
              icon={<Package size={24} />} 
              color="bg-emerald-500" 
              onClick={() => setActiveTab('inventory')} 
            />
            <ModuleButton 
              label={t('customers')} 
              icon={<Users size={24} />} 
              color="bg-purple-500" 
              onClick={() => setActiveTab('customers')} 
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, icon }: any) => (
  <motion.div 
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm"
  >
    <div className="flex justify-between items-start">
      <p className="text-slate-500 dark:text-slate-400 text-xs uppercase font-semibold tracking-wider">{label}</p>
      {icon}
    </div>
    <p className="text-xl font-bold text-slate-900 dark:text-white mt-2">৳{value?.toLocaleString()}</p>
  </motion.div>
);

const ModuleButton = ({ label, icon, color, onClick }: any) => (
  <motion.button
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
    onClick={onClick}
    className="flex flex-col items-center gap-2 p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm"
  >
    <div className={`p-3 rounded-xl text-white ${color}`}>
      {icon}
    </div>
    <span className="text-[10px] font-bold uppercase tracking-wider dark:text-white text-center">{label}</span>
  </motion.button>
);
