import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { mockTransactions } from '../data/mockTransactions';
import { toast } from 'sonner';

export const useFinanceStore = create(
  persist(
    (set, get) => ({
      transactions: mockTransactions,
      role: 'VIEWER', // Can be 'VIEWER' or 'ADMIN'
      darkMode: false,

      // Actions
      addTransaction: (transaction) => {
        if (get().role !== 'ADMIN') {
          toast.error('Permission denied');
          return;
        }
        set((state) => ({ 
          transactions: [{ ...transaction, id: crypto.randomUUID() }, ...state.transactions] 
        }));
        toast.success(`Added ${transaction.description}`);
      },
      editTransaction: (updatedTx) => {
        if (get().role !== 'ADMIN') {
          toast.error('Permission denied');
          return;
        }
        set((state) => ({
          transactions: state.transactions.map((tx) => (tx.id === updatedTx.id ? updatedTx : tx)),
        }));
        toast.success(`Updated ${updatedTx.description}`);
      },
      deleteTransaction: (id) => {
        if (get().role !== 'ADMIN') {
          toast.error('Permission denied');
          return;
        }
        const txToDelete = get().transactions.find((tx) => tx.id === id);
        set((state) => ({
          transactions: state.transactions.filter((tx) => tx.id !== id),
        }));
        toast.error('Transaction deleted', {
          description: txToDelete ? `${txToDelete.description} was removed.` : ''
        });
      },
      setRole: (role) => {
        set({ role });
        toast.info(`Switched to ${role === 'ADMIN' ? 'Admin' : 'Viewer'} Mode`, {
          description: role === 'ADMIN' ? 'You can now add and edit transactions.' : 'You have read-only access.'
        });
      },
      toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
    }),
    {
      name: 'finance-dashboard-storage', 
    }
  )
);
