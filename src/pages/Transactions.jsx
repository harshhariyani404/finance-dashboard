import React, { useState, useMemo } from 'react';
import { useFinanceStore } from '../store/useFinanceStore';
import { format, parseISO } from 'date-fns';
import { Plus, Search, Filter, Pencil, Trash2, X, Download, Inbox } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Transactions = () => {
  const { transactions, role, addTransaction, editTransaction, deleteTransaction } = useFinanceStore();
  
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  
  // Form State
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    category: '',
    type: 'expense',
    date: new Date().toISOString().split('T')[0]
  });

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const matchSearch = t.description.toLowerCase().includes(search.toLowerCase()) || 
                          t.category.toLowerCase().includes(search.toLowerCase());
      const matchFilter = filterType === 'all' || t.type === filterType;
      return matchSearch && matchFilter;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, search, filterType]);

  const handleOpenModal = (tx = null) => {
    if (tx) {
      setEditingTx(tx);
      setFormData({
        description: tx.description,
        amount: tx.amount,
        category: tx.category,
        type: tx.type,
        date: tx.date.split('T')[0]
      });
    } else {
      setEditingTx(null);
      setFormData({
        description: '', amount: '', category: '', type: 'expense', date: new Date().toISOString().split('T')[0]
      });
    }
    setIsModalOpen(true);
  };

  const handleExport = () => {
    const headers = ['ID', 'Date', 'Description', 'Category', 'Type', 'Amount'];
    const rows = filteredTransactions.map(t => 
      `${t.id},${format(parseISO(t.date), 'yyyy-MM-dd')},"${t.description}",${t.category},${t.type},${t.amount}`
    );
    const csvContent = "data:text/csv;charset=utf-8," + headers.join(',') + '\n' + rows.join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "transactions_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      amount: parseFloat(formData.amount),
      date: new Date(formData.date).toISOString()
    };
    
    if (editingTx) {
      editTransaction({ ...editingTx, ...payload });
    } else {
      addTransaction(payload);
    }
    setIsModalOpen(false);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
  };

  const rowVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      variants={containerVariants} initial="hidden" animate="visible"
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold tracking-tight text-[var(--text)]">Transactions</h2>
        <div className="flex items-center gap-3">
          <button onClick={handleExport} className="btn bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] px-4 py-2 flex items-center gap-2 hover:bg-[var(--background)] transition-colors">
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
          {role === 'ADMIN' && (
            <button onClick={() => handleOpenModal()} className="btn btn-primary px-4 py-2 flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Add Transaction
            </button>
          )}
        </div>
      </div>

      <div className="glass-panel p-4 md:p-6 flex flex-col gap-4">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between border-b border-[var(--border)] pb-6">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <input 
              type="text" 
              placeholder="Search description or category..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-[var(--text)]"
            />
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-[var(--text-muted)]" />
            <select 
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none text-[var(--text)] w-full sm:w-auto hover:bg-[var(--surface)] transition-colors cursor-pointer"
            >
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>
        </div>

        {/* Desktop Table View */}
        <div className="overflow-x-auto hidden md:block rounded-lg">
          <table className="w-full text-left text-sm text-[var(--text)]">
            <thead className="text-[var(--text-muted)] border-b border-[var(--border)]">
              <tr>
                <th className="pb-3 pt-2 font-medium">Date</th>
                <th className="pb-3 pt-2 font-medium">Description</th>
                <th className="pb-3 pt-2 font-medium">Category</th>
                <th className="pb-3 pt-2 font-medium">Type</th>
                <th className="pb-3 pt-2 font-medium text-right">Amount</th>
                {role === 'ADMIN' && <th className="pb-3 pt-2 font-medium text-right">Actions</th>}
              </tr>
            </thead>
            <motion.tbody variants={containerVariants} initial="hidden" animate="visible">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12">
                    <div className="flex flex-col items-center justify-center text-[var(--text-muted)] space-y-3">
                      <div className="w-16 h-16 bg-[var(--background)] rounded-full flex items-center justify-center">
                        <Inbox className="w-8 h-8 text-[var(--border)]" />
                      </div>
                      <p className="font-medium text-lg">No transactions found</p>
                      <p className="text-sm">Try adjusting your search or filters.</p>
                      {(search || filterType !== 'all') && (
                        <button onClick={() => { setSearch(''); setFilterType('all'); }} className="text-primary hover:underline mt-2 text-sm">
                          Clear filters
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((tx) => (
                  <motion.tr variants={rowVariants} key={tx.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--background)] transition-colors group">
                    <td className="py-4 whitespace-nowrap">{format(parseISO(tx.date), 'MMM dd, yyyy')}</td>
                    <td className="py-4 font-semibold text-[var(--text)]">{tx.description}</td>
                    <td className="py-4 text-[var(--text-muted)]">{tx.category}</td>
                    <td className="py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${tx.type === 'income' ? 'bg-success/15 text-success' : 'bg-danger/10 text-danger'}`}>
                        {tx.type.charAt(0).toUpperCase() + tx.type.slice(1)}
                      </span>
                    </td>
                    <td className="py-4 text-right font-bold">
                      {tx.type === 'income' ? '+' : '-'}${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    {role === 'ADMIN' && (
                      <td className="py-4 text-right">
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleOpenModal(tx)} className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10 text-[var(--text-muted)] hover:text-primary transition-colors">
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button onClick={() => deleteTransaction(tx.id)} className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10 text-[var(--text-muted)] hover:text-danger transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </motion.tr>
                ))
              )}
            </motion.tbody>
          </table>
        </div>

        {/* Mobile List View */}
        <div className="md:hidden flex flex-col gap-4">
          {filteredTransactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-[var(--text-muted)] py-12 space-y-3">
              <div className="w-16 h-16 bg-[var(--background)] rounded-full flex items-center justify-center">
                <Inbox className="w-8 h-8 text-[var(--border)]" />
              </div>
              <p className="font-medium text-lg">No transactions found</p>
            </div>
          ) : (
            filteredTransactions.map(tx => (
              <motion.div variants={rowVariants} key={tx.id} className="border border-[var(--border)] rounded-xl p-4 bg-[var(--surface)] hover:bg-[var(--background)] transition-colors flex flex-col gap-3 shadow-sm">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-bold text-[var(--text)]">{tx.description}</p>
                    <p className="text-xs text-[var(--text-muted)] mt-1">{format(parseISO(tx.date), 'MMM dd, yyyy')} • {tx.category}</p>
                  </div>
                  <p className={`font-bold text-lg ${tx.type === 'income' ? 'text-success' : 'text-[var(--text)]'}`}>
                    {tx.type === 'income' ? '+' : '-'}${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </p>
                </div>
                {role === 'ADMIN' && (
                  <div className="flex justify-end gap-3 pt-3 border-t border-[var(--border)] mt-1">
                    <button onClick={() => handleOpenModal(tx)} className="text-sm font-medium text-primary flex items-center gap-1.5"><Pencil className="w-3.5 h-3.5"/> Edit</button>
                    <button onClick={() => deleteTransaction(tx.id)} className="text-sm font-medium text-danger flex items-center gap-1.5"><Trash2 className="w-3.5 h-3.5"/> Delete</button>
                  </div>
                )}
              </motion.div>
            ))
          )}
        </div>
      </div>

      {/* Modal Overlay */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[var(--surface)] text-[var(--text)] rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-[var(--border)]"
            >
              <div className="flex items-center justify-between p-5 border-b border-[var(--border)] bg-[var(--background)]/50">
                <h3 className="font-bold text-xl">{editingTx ? 'Edit Transaction' : 'New Transaction'}</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-[var(--text-muted)] hover:text-danger transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-5 space-y-5">
                <div className="grid grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-[var(--text-muted)]">Type</label>
                    <select 
                      value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}
                      className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-primary/50 text-[var(--text)] transition-shadow"
                    >
                      <option value="expense">Expense</option>
                      <option value="income">Income</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-[var(--text-muted)]">Date</label>
                    <input 
                      type="date" required value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})}
                      className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-primary/50 text-[var(--text)] transition-shadow"
                    />
                  </div>
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-[var(--text-muted)]">Amount</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-[var(--text-muted)]">$</span>
                    </div>
                    <input 
                      type="number" step="0.01" required placeholder="0.00" min="0"
                      value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})}
                      className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg pl-7 pr-3 py-2.5 text-sm focus:ring-2 focus:ring-primary/50 text-[var(--text)] transition-shadow"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-[var(--text-muted)]">Category</label>
                  <input 
                    type="text" required placeholder="e.g. Groceries"
                    value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}
                    className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-primary/50 text-[var(--text)] transition-shadow"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-[var(--text-muted)]">Description</label>
                  <input 
                    type="text" required placeholder="Description..."
                    value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                    className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-primary/50 text-[var(--text)] transition-shadow"
                  />
                </div>

                <div className="pt-4 flex justify-end gap-3 border-t border-[var(--border)] mt-6">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-lg text-sm font-medium text-[var(--text-muted)] hover:bg-[var(--background)] transition-colors">
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary px-5 py-2.5 text-sm w-full sm:w-auto shadow-lg shadow-primary/20">
                    {editingTx ? 'Save Changes' : 'Add Transaction'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Transactions;
