import React, { useMemo } from 'react';
import { useFinanceStore } from '../store/useFinanceStore';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as LineTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Tooltip as PieTooltip, Legend
} from 'recharts';
import { ArrowUpRight, ArrowDownRight, DollarSign } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { motion } from 'framer-motion';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#ec4899'];

const Dashboard = () => {
  const { transactions } = useFinanceStore();

  const { totalIncome, totalExpense, balance } = useMemo(() => {
    return transactions.reduce(
      (acc, curr) => {
        if (curr.type === 'income') acc.totalIncome += curr.amount;
        if (curr.type === 'expense') acc.totalExpense += curr.amount;
        acc.balance = acc.totalIncome - acc.totalExpense;
        return acc;
      },
      { totalIncome: 0, totalExpense: 0, balance: 0 }
    );
  }, [transactions]);

  // Aggregate Data for Category Pie Chart (Expenses only)
  const categoryData = useMemo(() => {
    const expenses = transactions.filter(t => t.type === 'expense');
    const grouped = expenses.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
      return acc;
    }, {});
    return Object.entries(grouped).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  // Transform Data for Balance Trend (by Date)
  const trendData = useMemo(() => {
    // Sort transactions by date (ascending)
    const sorted = [...transactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    let currentBalance = 0;
    
    // Group by day to make the trend smoother
    const groupedByDay = {};
    
    sorted.forEach(t => {
      currentBalance += t.type === 'income' ? t.amount : -t.amount;
      const day = format(parseISO(t.date), 'MMM dd');
      groupedByDay[day] = currentBalance;
    });

    return Object.entries(groupedByDay).map(([date, balance]) => ({
      date,
      balance
    }));
  }, [transactions]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: 'spring', stiffness: 300, damping: 24 }
    }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <motion.h2 variants={itemVariants} className="text-2xl font-bold tracking-tight text-[var(--text)]">Dashboard Overview</motion.h2>
      
      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {/* Balance Card */}
        <motion.div variants={itemVariants} className="glass-panel p-6 group transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[var(--text-muted)]">Total Balance</p>
              <p className="text-3xl font-bold mt-2 text-[var(--text)]">${balance.toLocaleString()}</p>
            </div>
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center transition-transform group-hover:scale-110 group-hover:bg-primary/20">
              <DollarSign className="w-6 h-6 text-primary" />
            </div>
          </div>
        </motion.div>

        {/* Income Card */}
        <motion.div variants={itemVariants} className="glass-panel p-6 group transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-success/10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[var(--text-muted)]">Total Income</p>
              <p className="text-3xl font-bold mt-2 text-[var(--text)]">${totalIncome.toLocaleString()}</p>
            </div>
            <div className="w-12 h-12 bg-success/10 rounded-full flex items-center justify-center transition-transform group-hover:scale-110 group-hover:bg-success/20">
              <ArrowUpRight className="w-6 h-6 text-success" />
            </div>
          </div>
        </motion.div>

        {/* Expense Card */}
        <motion.div variants={itemVariants} className="glass-panel p-6 group transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-danger/10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[var(--text-muted)]">Total Expenses</p>
              <p className="text-3xl font-bold mt-2 text-[var(--text)]">${totalExpense.toLocaleString()}</p>
            </div>
            <div className="w-12 h-12 bg-danger/10 rounded-full flex items-center justify-center transition-transform group-hover:scale-110 group-hover:bg-danger/20">
              <ArrowDownRight className="w-6 h-6 text-danger" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Trend Chart */}
        <motion.div variants={itemVariants} className="glass-panel p-6">
          <h3 className="text-lg font-semibold mb-6 text-[var(--text)]">Net Balance Trend</h3>
          <div className="h-[300px] w-full">
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                  <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                  <LineTooltip 
                    contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ color: 'var(--text)' }}
                    formatter={(value) => [`$${value.toLocaleString()}`, 'Balance']}
                  />
                  <Area type="monotone" dataKey="balance" stroke="var(--primary)" fillOpacity={1} fill="url(#colorBalance)" strokeWidth={3} activeDot={{ r: 6, stroke: 'var(--surface)', strokeWidth: 2 }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
                <div className="text-[var(--text-muted)] flex items-center justify-center h-full">
                  No data to display
                </div>
            )}
          </div>
        </motion.div>

        {/* Breakdown Chart */}
        <motion.div variants={itemVariants} className="glass-panel p-6">
          <h3 className="text-lg font-semibold mb-6 text-[var(--text)]">Expense Breakdown</h3>
          <div className="h-[300px] w-full flex items-center justify-center">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={110}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} className="hover:opacity-80 transition-opacity" />
                    ))}
                  </Pie>
                  <PieTooltip
                    contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ color: 'var(--text)' }}
                    formatter={(value) => `$${value.toLocaleString()}`}
                  />
                  <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '13px', color: 'var(--text-muted)' }} iconType="circle"/>
                </PieChart>
              </ResponsiveContainer>
            ) : (
                <div className="text-[var(--text-muted)] flex items-center justify-center h-full">
                  No expenses to display
                </div>
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Dashboard;
