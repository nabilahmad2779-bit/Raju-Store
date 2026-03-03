import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useApi } from '../hooks/useApi';
import { Supplier } from '../types';
import { Plus, Truck, X, Phone, MapPin, Mail } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Suppliers: React.FC = () => {
  const { t } = useApp();
  const { request } = useApi();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchData = async () => {
    const data = await request('/api/suppliers');
    setSuppliers(data);
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="p-4 space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold dark:text-white">{t('suppliers')}</h2>
        <button onClick={() => setIsModalOpen(true)} className="bg-slate-900 dark:bg-white dark:text-slate-900 text-white p-2 rounded-xl flex items-center gap-2 text-sm px-4">
          <Plus size={18} /> {t('add')}
        </button>
      </div>

      <div className="space-y-3">
        <AnimatePresence>
          {suppliers.map((s, i) => (
            <motion.div 
              key={s.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm"
            >
              <div className="flex gap-4 items-center">
                <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/30 rounded-xl flex items-center justify-center text-blue-600">
                  <Truck size={24} />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-slate-900 dark:text-white">{s.name}</h4>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1">
                    {s.phone && <p className="text-[10px] text-slate-500 flex items-center gap-1"><Phone size={10} /> {s.phone}</p>}
                    {s.email && <p className="text-[10px] text-slate-500 flex items-center gap-1"><Mail size={10} /> {s.email}</p>}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/20 backdrop-blur-sm">
            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} className="bg-white dark:bg-slate-900 w-full max-w-md rounded-t-[32px] p-8 space-y-6 shadow-2xl">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold dark:text-white">{t('add')} {t('suppliers')}</h3>
                <button onClick={() => setIsModalOpen(false)} className="p-2 bg-slate-100 dark:bg-slate-800 rounded-full dark:text-white"><X size={20} /></button>
              </div>
              <form onSubmit={async (e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const data = Object.fromEntries(formData.entries());
                await request('/api/suppliers', { method: 'POST', body: JSON.stringify(data) });
                setIsModalOpen(false);
                fetchData();
              }} className="space-y-4">
                <Input name="name" label={t('name')} required />
                <Input name="phone" label={t('phone')} />
                <Input name="email" label={t('email')} type="email" />
                <Input name="address" label={t('address')} />
                <button className="w-full py-4 bg-slate-900 dark:bg-white dark:text-slate-900 text-white rounded-2xl font-bold shadow-lg">{t('save')}</button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Input = ({ label, ...props }: any) => (
  <div className="space-y-1.5">
    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">{label}</label>
    <input {...props} className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-slate-200 transition-all text-slate-900 dark:text-white placeholder:text-slate-300" />
  </div>
);
