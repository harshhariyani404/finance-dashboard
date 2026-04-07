import React, { useMemo } from 'react';
import { useFinanceStore } from '../store/useFinanceStore';
import { TrendingUp, AlertCircle, Lightbulb, PiggyBank, Target } from 'lucide-react';
import { motion } from 'framer-motion';

const Insights = () => {
  const { transactions } = useFinanceStore();

  const insights = useMemo(() => {
    const expenses = transactions.filter(t => t.type === 'expense');
    const income = transactions.filter(t => t.type === 'income');
    
    // Group by category
    const categoryTotals = expenses.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
      return acc;
    }, {});
    
    // Find highest spending category
    let maxCat = { name: 'None', amount: 0 };
    for (const [name, amount] of Object.entries(categoryTotals)) {
      if (amount > maxCat.amount) maxCat = { name, amount };
    }

    const totalExp = expenses.reduce((sum, t) => sum + t.amount, 0);
    const totalInc = income.reduce((sum, t) => sum + t.amount, 0);
    
    const savingsRate = totalInc > 0 ? ((totalInc - totalExp) / totalInc) * 100 : 0;
    
    return {
      maxCategory: maxCat,
      totalExp,
      totalInc,
      savingsRate: savingsRate.toFixed(1)
    };
  }, [transactions]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold tracking-tight text-[var(--text)]">Financial Insights</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Insight Item 1: High Spending */}
        <motion.div variants={itemVariants} className="glass-panel p-6 border-l-4 border-l-danger hover:-translate-y-1 transition-transform">
          <div className="flex gap-4">
            <div className="bg-danger/10 p-3 rounded-xl h-fit flex-shrink-0">
              <AlertCircle className="w-6 h-6 text-danger" />
            </div>
            <div className="w-full">
              <h3 className="font-semibold text-lg text-[var(--text)]">Highest Expenditure</h3>
              <p className="text-[var(--text-muted)] mt-1 mb-4 text-sm leading-relaxed">
                Your highest spending category is <strong className="text-[var(--text)]">{insights.maxCategory.name}</strong>, making up <strong className="text-[var(--text)]">${insights.maxCategory.amount.toLocaleString()}</strong> of total expenses.
              </p>
              {insights.totalExp > 0 && (
                <div className="w-full bg-[var(--background)] rounded-full h-2.5 overflow-hidden border border-[var(--border)]">
                  <motion.div 
                    initial={{ width: 0 }} 
                    animate={{ width: `${(insights.maxCategory.amount / insights.totalExp) * 100}%` }} 
                    transition={{ duration: 1, delay: 0.2 }}
                    className="bg-danger h-2.5 rounded-full"
                  ></motion.div>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Insight Item 2: Savings Rate */}
        <motion.div variants={itemVariants} className="glass-panel p-6 border-l-4 border-l-success hover:-translate-y-1 transition-transform">
          <div className="flex gap-4">
            <div className="bg-success/10 p-3 rounded-xl h-fit flex-shrink-0">
              <PiggyBank className="w-6 h-6 text-success" />
            </div>
            <div className="w-full">
              <h3 className="font-semibold text-lg text-[var(--text)]">Savings Rate</h3>
              <p className="text-[var(--text-muted)] mt-1 mb-4 text-sm leading-relaxed">
                You are currently saving <strong className="text-[var(--text)]">{insights.savingsRate}%</strong> of your income. 
                {parseFloat(insights.savingsRate) > 20 ? " Great job, you're above the recommended 20% mark!" : " Consider reviewing your highest expenses to boost your savings."}
              </p>
              <div className="w-full bg-[var(--background)] rounded-full h-2.5 overflow-hidden border border-[var(--border)]">
                <motion.div 
                  initial={{ width: 0 }} 
                  animate={{ width: `${Math.min(Math.max(insights.savingsRate, 0), 100)}%` }} 
                  transition={{ duration: 1, delay: 0.3 }}
                  className="bg-success h-2.5 rounded-full"
                ></motion.div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Insight Item 3: Overall Observation */}
        <motion.div variants={itemVariants} className="glass-panel p-6 border-l-4 border-l-primary md:col-span-2 hover:-translate-y-1 transition-transform">
          <div className="flex gap-4">
            <div className="bg-primary/10 p-3 rounded-xl h-fit flex-shrink-0">
              <Target className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-lg text-[var(--text)]">Financial Health Summary</h3>
              <p className="text-[var(--text-muted)] mt-2 leading-relaxed">
                Based on your current trajectory of <strong className="text-[var(--text)] px-1">${insights.totalExp.toLocaleString()}</strong> in expenses against <strong className="text-[var(--text)] px-1">${insights.totalInc.toLocaleString()}</strong> in income, 
                {parseFloat(insights.savingsRate) > 0 
                  ? " maintaining this ratio will lead to positive long term financial health."
                  : " you are currently operating at a deficit. It is highly recommended to reduce discretionary spending."}
              </p>
            </div>
          </div>
        </motion.div>

      </div>
    </motion.div>
  );
};

export default Insights;
