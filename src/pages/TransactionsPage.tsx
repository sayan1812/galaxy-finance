import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Plus, Download, Banknote } from 'lucide-react';
import { useTransactions } from '../context/TransactionContext';
import { FilterBar } from '../components/transactions/FilterBar';
import type { FilterState } from '../components/transactions/FilterBar';
import { TransactionList } from '../components/transactions/TransactionList';
import { RiseTitle, MagneticButton } from '../components/common/MotionPrimitives';
import { filterByTimeRange } from '../utils/dateUtils';
import { formatCurrency } from '../utils/formatters';
import { exportToCSV } from '../utils/exportUtils';
import { staggerContainer, fadeUpItem } from '../utils/motionPresets';

export const TransactionsPage: React.FC = () => {
  const { transactions, settings, setIsAddModalOpen, setIsAddCashModalOpen } = useTransactions();

  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    timeRange: 'all',
    customStartDate: '',
    customEndDate: '',
    type: 'all',
    source: 'all',
    category: 'all',
    paymentMethod: 'all',
    sortBy: 'date_desc',
  });

  // Filter & Sort Logic
  const filteredTransactions = useMemo(() => {
    let result = [...transactions];

    if (filters.searchQuery.trim()) {
      const q = filters.searchQuery.trim().toLowerCase();
      result = result.filter(
        (t) =>
          (t.merchant && t.merchant.toLowerCase().includes(q)) ||
          (t.description && t.description.toLowerCase().includes(q)) ||
          t.category.toLowerCase().includes(q) ||
          (t.transactionReference && t.transactionReference.toLowerCase().includes(q)) ||
          (t.account && t.account.toLowerCase().includes(q))
      );
    }

    if (filters.type !== 'all') {
      result = result.filter((t) => t.type === filters.type);
    }

    if (filters.source !== 'all') {
      result = result.filter((t) => t.source === filters.source);
    }

    if (filters.category !== 'all') {
      result = result.filter((t) => t.category.toLowerCase() === filters.category.toLowerCase());
    }

    if (filters.paymentMethod !== 'all') {
      result = result.filter((t) => t.paymentMethod === filters.paymentMethod);
    }

    if (filters.timeRange !== 'all') {
      result = result.filter((t) =>
        filterByTimeRange(t.date, filters.timeRange, filters.customStartDate, filters.customEndDate)
      );
    }

    result.sort((a, b) => {
      switch (filters.sortBy) {
        case 'date_asc':
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        case 'amount_desc':
          return b.amount - a.amount;
        case 'amount_asc':
          return a.amount - b.amount;
        case 'date_desc':
        default:
          return new Date(b.date).getTime() - new Date(a.date).getTime();
      }
    });

    return result;
  }, [transactions, filters]);

  // Aggregates for filtered list
  const filteredIncome = useMemo(() => {
    return filteredTransactions
      .filter((t) => t.type === 'INCOME')
      .reduce((sum, t) => sum + t.amount, 0);
  }, [filteredTransactions]);

  const filteredExpense = useMemo(() => {
    return filteredTransactions
      .filter((t) => t.type === 'EXPENSE')
      .reduce((sum, t) => sum + t.amount, 0);
  }, [filteredTransactions]);

  const filteredNet = filteredIncome - filteredExpense;

  const handleExportFilteredCSV = () => {
    const today = new Date().toISOString().split('T')[0];
    exportToCSV(filteredTransactions, settings.currency, `Filtered_Transactions_${today}.csv`);
  };

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-5 pb-12">
      {/* Top Header */}
      <motion.div variants={fadeUpItem} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <RiseTitle
            text="Transaction History"
            className="font-display text-xl sm:text-2xl font-bold text-[var(--text-headings)] tracking-tight"
          />
          <p className="text-xs text-[var(--text-secondary)]">
            Search, filter by source, payment method, category, and inspect all records
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleExportFilteredCSV}
            disabled={filteredTransactions.length === 0}
            className="btn-secondary flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold disabled:opacity-50 cursor-pointer"
            title="Export filtered records to CSV"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => setIsAddCashModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-amber-500/12 text-amber-500 dark:text-[#F0B978] border border-amber-500/30 text-xs font-bold hover:bg-amber-500/20 transition cursor-pointer"
          >
            <Banknote size={15} />
            <span>Cash</span>
          </button>

          <MagneticButton
            onClick={() => setIsAddModalOpen(true)}
            className="btn-primary flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
          >
            <Plus size={16} />
            <span>Record</span>
          </MagneticButton>
        </div>
      </motion.div>

      {/* Filter Component */}
      <FilterBar
        filters={filters}
        setFilters={setFilters}
        totalMatches={filteredTransactions.length}
      />

      {/* Filtered Summary Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 p-4 rounded-2xl fin-card text-xs">
        <div>
          <span className="text-[11px] font-semibold text-[var(--text-muted)] block">Filtered Income</span>
          <span className="text-sm sm:text-base font-bold font-mono tabular-nums text-emerald-500 dark:text-[var(--accent-primary)]">
            {formatCurrency(filteredIncome, settings.currency)}
          </span>
        </div>
        <div>
          <span className="text-[11px] font-semibold text-[var(--text-muted)] block">Filtered Expense</span>
          <span className="text-sm sm:text-base font-bold font-mono tabular-nums text-rose-500 dark:text-[var(--accent-outflow)]">
            {formatCurrency(filteredExpense, settings.currency)}
          </span>
        </div>
        <div>
          <span className="text-[11px] font-semibold text-[var(--text-muted)] block">Filtered Net</span>
          <span className={`text-sm sm:text-base font-extrabold font-mono tabular-nums ${filteredNet >= 0 ? 'text-emerald-500 dark:text-[var(--accent-primary)]' : 'text-rose-500 dark:text-[var(--accent-outflow)]'}`}>
            {formatCurrency(filteredNet, settings.currency)}
          </span>
        </div>
      </div>

      {/* Transaction List with Date Groups */}
      <TransactionList transactions={filteredTransactions} />
    </motion.div>
  );
};
