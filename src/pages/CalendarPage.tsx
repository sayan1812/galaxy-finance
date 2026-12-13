import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Banknote, 
  Smartphone,
  Plus
} from 'lucide-react';
import { useTransactions } from '../context/TransactionContext';
import { MonthCalendar } from '../components/calendar/MonthCalendar';
import { YearCalendar } from '../components/calendar/YearCalendar';
import { DayDetailDrawer } from '../components/calendar/DayDetailDrawer';
import { TransactionItem } from '../components/transactions/TransactionItem';
import { RiseTitle, MagneticButton } from '../components/common/MotionPrimitives';
import { formatCurrency } from '../utils/formatters';
import { isSameMonth } from '../utils/dateUtils';
import { GALAXY_SPRING, FERNLY_EASE_OUT, staggerContainer, fadeUpItem } from '../utils/motionPresets';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const CalendarPage: React.FC = () => {
  const { transactions, settings, setIsAddCashModalOpen, setIsAddModalOpen } = useTransactions();

  const today = new Date();
  const [viewMode, setViewMode] = useState<'month' | 'year'>('month');
  const [currentYear, setCurrentYear] = useState<number>(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(today.getMonth()); // 0-11
  const [monthDir, setMonthDir] = useState<number>(1);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [calendarFilter, setCalendarFilter] = useState<'all' | 'income' | 'expense' | 'cash' | 'bank' | 'upi' | 'card'>('all');

  const pad = (n: number) => n.toString().padStart(2, '0');

  // Month navigation
  const handlePrevMonth = () => {
    setMonthDir(-1);
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    setMonthDir(1);
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const handleToday = () => {
    const now = new Date();
    setCurrentYear(now.getFullYear());
    setCurrentMonth(now.getMonth());
    setSelectedDate(`${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`);
  };

  // Section 13: Calendar filters: Income, Expense, Cash, Bank, UPI, Card
  const filteredCalendarTxns = transactions.filter((t) => {
    if (calendarFilter === 'income') return t.type === 'INCOME';
    if (calendarFilter === 'expense') return t.type === 'EXPENSE';
    if (calendarFilter === 'cash') return t.paymentMethod === 'CASH';
    if (calendarFilter === 'bank') return t.paymentMethod === 'BANK_TRANSFER' || Boolean(t.bankAccountId);
    if (calendarFilter === 'upi') return t.paymentMethod === 'UPI';
    if (calendarFilter === 'card') return t.paymentMethod === 'DEBIT_CARD' || t.paymentMethod === 'CREDIT_CARD';
    return true;
  });

  // Calculate current viewed month totals (timezone-safe)
  const currentMonthTxns = filteredCalendarTxns.filter((t) =>
    isSameMonth(t.date, currentYear, currentMonth)
  );

  const monthIncome = currentMonthTxns
    .filter((t) => t.type === 'INCOME')
    .reduce((sum, t) => sum + t.amount, 0);

  const monthExpense = currentMonthTxns
    .filter((t) => t.type === 'EXPENSE')
    .reduce((sum, t) => sum + t.amount, 0);

  const monthNet = monthIncome - monthExpense;

  const monthCashSpent = currentMonthTxns
    .filter((t) => t.type === 'EXPENSE' && t.paymentMethod === 'CASH')
    .reduce((sum, t) => sum + t.amount, 0);

  const monthOnlineSpent = currentMonthTxns
    .filter((t) => t.type === 'EXPENSE' && t.paymentMethod !== 'CASH')
    .reduce((sum, t) => sum + t.amount, 0);

  const dateFilteredTxns = React.useMemo(() => {
    if (selectedDate) {
      return filteredCalendarTxns.filter((t) => t.date && t.date.slice(0, 10) === selectedDate);
    }
    return currentMonthTxns;
  }, [selectedDate, filteredCalendarTxns, currentMonthTxns]);

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-6">
      {/* Page Title & Navigation Bar */}
      <motion.div variants={fadeUpItem} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <CalendarIcon className="text-emerald-600 dark:text-emerald-400" size={26} />
            <RiseTitle as="span" text="Financial Calendar" />
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Visual day-by-day cash & online spending breakdown with itemized views
          </p>
        </div>

        {/* View mode toggle & Quick Action */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* View Mode Toggle */}
          <div className="relative isolate p-1 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center">
            {([
              { id: 'month' as const, label: 'Month View' },
              { id: 'year' as const, label: 'Year View' },
            ]).map((m) => {
              const isActive = viewMode === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setViewMode(m.id)}
                  className={`relative px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    isActive
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="calendarViewModePill"
                      transition={GALAXY_SPRING}
                      className="absolute inset-0 rounded-lg bg-white dark:bg-slate-900 shadow-xs z-0"
                    />
                  )}
                  <span className="relative z-10">{m.label}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setIsAddCashModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/80 font-bold text-xs hover:bg-amber-100 transition cursor-pointer"
          >
            <Banknote size={15} />
            <span>Cash</span>
          </button>

          <MagneticButton
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-colors cursor-pointer"
          >
            <Plus size={15} />
            <span>Record</span>
          </MagneticButton>
        </div>
      </motion.div>

      {/* Month / Year Navigator & Monthly Metric Banner */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          {/* Month/Year Title & Controls */}
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-black text-slate-900 dark:text-white min-w-[190px]">
              {viewMode === 'month' ? `${MONTH_NAMES[currentMonth]} ${currentYear}` : `Year ${currentYear}`}
            </h2>

            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                onClick={handlePrevMonth}
                className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 transition cursor-pointer"
                title="Previous Month"
                aria-label="Previous Month"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={handleToday}
                className="px-2.5 py-1 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition cursor-pointer"
              >
                Today
              </button>
              <button
                onClick={handleNextMonth}
                className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 transition cursor-pointer"
                title="Next Month"
                aria-label="Next Month"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Quick Legend: Income / Expense / Cash / Online */}
          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>Income</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span>Expense</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>Cash</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-indigo-500" />
              <span>Online</span>
            </span>
          </div>
        </div>

        {/* Section 13 Filter Pills: Income, Expense, Cash, Bank, UPI, Card */}
        <div className="relative isolate flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          <span className="text-[11px] font-bold text-slate-400 mr-1 uppercase">Filter:</span>
          {[
            { id: 'all', label: 'All Transactions' },
            { id: 'income', label: 'Income Only' },
            { id: 'expense', label: 'Expense Only' },
            { id: 'cash', label: 'Cash Only' },
            { id: 'bank', label: 'Bank Transfers' },
            { id: 'upi', label: 'UPI / QR' },
            { id: 'card', label: 'Cards (Debit/Credit)' },
          ].map((f) => {
            const isActive = calendarFilter === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setCalendarFilter(f.id as typeof calendarFilter)}
                className={`relative px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? 'text-slate-950 font-black'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="calendarFilterPill"
                    transition={GALAXY_SPRING}
                    className="absolute inset-0 rounded-xl bg-cyan-500 shadow-sm z-0"
                  />
                )}
                <span className="relative z-10">{f.label}</span>
              </button>
            );
          })}
        </div>

        {/* Aggregate Banner for Current Month */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <ArrowDownLeft size={14} />
              <span>Month's Income</span>
            </div>
            <div className="text-lg font-black text-emerald-700 dark:text-emerald-300 mt-1">
              {formatCurrency(monthIncome, settings.currency)}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-rose-50/60 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/40">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-700 dark:text-rose-400">
              <ArrowUpRight size={14} />
              <span>Month's Expense</span>
            </div>
            <div className="text-lg font-black text-rose-700 dark:text-rose-300 mt-1">
              {formatCurrency(monthExpense, settings.currency)}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40">
            <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
              Month's Net Balance
            </div>
            <div className={`text-lg font-black mt-1 ${monthNet >= 0 ? 'text-blue-700 dark:text-blue-300' : 'text-rose-600 dark:text-rose-400'}`}>
              {formatCurrency(monthNet, settings.currency)}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Cash vs Online Spending
            </div>
            <div className="flex items-center gap-2 mt-1.5 text-xs">
              <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-bold">
                <Banknote size={13} />
                <span>{formatCurrency(monthCashSpent, settings.currency)}</span>
              </span>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <span className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-bold">
                <Smartphone size={13} />
                <span>{formatCurrency(monthOnlineSpent, settings.currency)}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Calendar View: Month or Year */}
      <motion.div variants={fadeUpItem}>
        {viewMode === 'month' ? (
          <MonthCalendar
            year={currentYear}
            month={currentMonth}
            selectedDate={selectedDate}
            onSelectDate={(dateStr) => setSelectedDate(dateStr)}
            customTransactions={filteredCalendarTxns}
            direction={monthDir}
          />
        ) : (
          <YearCalendar
            year={currentYear}
            onSelectMonth={(monthIdx) => {
              setCurrentMonth(monthIdx);
              setViewMode('month');
            }}
          />
        )}
      </motion.div>

      {/* Interactive Transaction Ledger Filtered Strictly to Selected Date */}
      <motion.div variants={fadeUpItem} className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 text-left">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={selectedDate || `${currentYear}-${currentMonth}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }}
            transition={{ duration: 0.35, ease: FERNLY_EASE_OUT }}
            className="space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                  <CalendarIcon size={18} className="text-emerald-500" />
                  <span>
                    {selectedDate 
                      ? `Transactions for ${selectedDate}` 
                      : `Monthly Ledger (${MONTH_NAMES[currentMonth]} ${currentYear})`}
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedDate 
                    ? `${dateFilteredTxns.length} entry/entries on this date` 
                    : 'Tap any calendar date cell above to filter the transaction ledger strictly to that date'}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {selectedDate && (
                  <button
                    onClick={() => setSelectedDate(null)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                  >
                    Clear Date Filter
                  </button>
                )}
                <button
                  onClick={() => setIsAddModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm transition cursor-pointer"
                >
                  <Plus size={14} />
                  <span>Record Transaction</span>
                </button>
              </div>
            </div>

            {/* Ledger Entries */}
            <div className="space-y-2">
              {dateFilteredTxns.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400">
                  {selectedDate 
                    ? `No transactions recorded for ${selectedDate}. Tap + to add your first entry`
                    : 'No transactions recorded yet. Tap + to add your first entry'}
                </div>
              ) : (
                dateFilteredTxns.map((tx) => (
                  <TransactionItem key={tx.id} transaction={tx} showDate={!selectedDate} />
                ))
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Day Detail Drawer (Optional secondary inspection) */}
      <DayDetailDrawer
        dateStr={selectedDate}
        onClose={() => setSelectedDate(null)}
        onAddTransactionForDate={(_dateStr) => {
          setIsAddModalOpen(true);
        }}
      />
    </motion.div>
  );
};
