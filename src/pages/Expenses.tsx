import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useApi } from '../hooks/useApi';
import { Expense } from '../types';
import { Plus, Wallet, X, Calendar, DollarSign } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Expenses: React.FC = () => {
  const { t } = useApp();
  const { request } = useApi();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchData = async () => {
    const data = await request('/api/expenses');
    setExpenses(data);
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="p-4 space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold dark:text-white">{t('expenses')}</h2>
        <button onClick={() => setIsModalOpen(true)} className="bg-slate-900 dark:bg-white dark:text-slate-900 text-white p-2 rounded-xl flex items-center gap-2 text-sm px-4">
          <Plus size={18} /> {t('add')}
        </button>
      </div>

      <div className="space-y-3">
        <AnimatePresence>
          {expenses.map((e, i) => (
            <motion.div 
              key={e.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 flex justify-between items-center shadow-sm"
            >
              <div className="flex gap-4 items-center">
                <div className="w-10 h-10 bg-amber-50 dark:bg-amber-900/30 rounded-xl flex items-center justify-center text-amber-600">
                  <Wallet size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white">{e.category}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{e.description}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-rose-600">৳{e.amount.toLocaleString()}</p>
                <p className="text-[10px] text-slate-400">{e.date}</p>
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
                <h3 className="text-xl font-bold dark:text-white">{t('add')} {t('expenses')}</h3>
                <button onClick={() => setIsModalOpen(false)} className="p-2 bg-slate-100 dark:bg-slate-800 rounded-full dark:text-white"><X size={20} /></button>
              </div>
              <form onSubmit={async (e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const data = Object.fromEntries(formData.entries());
                await request('/api/expenses', { method: 'POST', body: JSON.stringify({ ...data, amount: parseFloat(data.amount as string) }) });
                setIsModalOpen(false);
                fetchData();
              }} className="space-y-4">
                <Input name="category" label={t('category')} required />
                <Input name="amount" label={t('amount')} type="number" required />
                <Input name="description" label={t('description')} />
                <Input name="date" label={t('date')} type="date" defaultValue={new Date().toISOString().split('T')[0]} />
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
