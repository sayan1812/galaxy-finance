import React, { useState, useRef, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Wallet, 
  TrendingUp, 
  TrendingDown, 
  Plus, 
  ArrowDownLeft,
  ArrowUpRight, 
  ArrowRight, 
  Building2, 
  ListFilter, 
  Info,
  ChevronRight,
  Orbit,
  ShieldCheck,
  Eye,
  EyeOff
} from 'lucide-react';
import { useTransactions } from '../context/TransactionContext';
import { formatCurrency, maskCurrency } from '../utils/formatters';
const FinancialGalaxy3D = lazy(() =>
  import('../components/galaxy/FinancialGalaxy3D').then((m) => ({ default: m.FinancialGalaxy3D }))
);
import { CommandCenterSummary } from '../components/dashboard/CommandCenterSummary';
import { WhereIsMoneyGoingChart } from '../components/dashboard/WhereIsMoneyGoingChart';
import { DailyExpenseChart } from '../components/dashboard/DailyExpenseChart';
import { ExpenseCategoryChart } from '../components/analytics/ExpenseCategoryChart';
import { PaymentMethodChart } from '../components/dashboard/PaymentMethodChart';
import { IncomeExpenseChart } from '../components/dashboard/IncomeExpenseChart';
import { BudgetAlertBanner } from '../components/dashboard/BudgetAlertBanner';
import { TransactionItem } from '../components/transactions/TransactionItem';
import { BankDetailModal } from '../components/banks/BankDetailModal';
import { BankModal } from '../components/banks/BankModal';
import { CashExpenseModal } from '../components/cash/CashExpenseModal';
import { AnimatedCounter } from '../components/common/AnimatedCounter';
import { SpotlightCard } from '../components/common/SpotlightCard';
import { MagneticButton } from '../components/common/MotionPrimitives';
import { GalaxyTelemetryBento } from '../components/dashboard/GalaxyTelemetryBento';
import { GALAXY_SPRING, staggerContainer, fadeUpItem } from '../utils/motionPresets';
import { useScrollChoreography } from '../utils/gsapScroll';
import type { BankAccount } from '../types';

interface DashboardPageProps {
  onNavigate: (tab: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { 
    transactions, 
    settings, 
    setIsAddModalOpen, 
    openAddCashModal,
    monthIncome,
    monthExpense,
    cashBalance,
    bankStatsList,
    totalBankBalance,
    netAvailableMoney,
    isMasked,
    toggleMask
  } = useTransactions();

  const [selectedBank, setSelectedBank] = useState<BankAccount | null>(null);
  const [editingBank, setEditingBank] = useState<BankAccount | null>(null);
  const [isAddBankOpen, setIsAddBankOpen] = useState<boolean>(false);
  const [isCashExpenseOpen, setIsCashExpenseOpen] = useState<boolean>(false);
  const [showFormulaTooltip, setShowFormulaTooltip] = useState<boolean>(false);
  const [selectedDateFilter, setSelectedDateFilter] = useState<string | null>(null);
  const dashboardRef = useRef<HTMLDivElement>(null);

  useScrollChoreography(dashboardRef, Boolean(settings?.reduceMotion));

  // Last 5 recent transactions (or filtered strictly to selected MiniCalendar date)
  const recentTransactions = selectedDateFilter
    ? transactions.filter((tx) => tx.date && tx.date.slice(0, 10) === selectedDateFilter)
    : transactions.slice(0, 5);

  return (
    <motion.div
      ref={dashboardRef}
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="space-y-6 pb-12 text-left"
    >
      {/* SECTION 1: BALANCE & TELEMETRY HERO */}
      <SpotlightCard
        variants={fadeUpItem}
        hoverLift={false}
        enableTilt={false}
        className="rounded-3xl p-6 sm:p-8 text-[var(--text-primary)] shadow-xl"
      >
        {/* Subtle Ambient Radial Mesh */}
        <div
          data-parallax-orb
          className="absolute -top-24 -right-24 w-96 h-96 rounded-full blur-3xl pointer-events-none opacity-20"
          style={{ background: 'radial-gradient(circle, var(--accent-glow) 0%, transparent 70%)' }}
        />
        <div
          data-parallax-orb
          className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full blur-3xl pointer-events-none opacity-10"
          style={{ background: 'radial-gradient(circle, var(--accent-primary) 0%, transparent 70%)' }}
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--row-hover-bg)] border border-[var(--card-border)] text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--accent-primary)]">
              <ShieldCheck size={13} className="text-[var(--accent-primary)]" />
              <span>Capital Solvency Engine</span>
            </div>

            <div className="flex items-center gap-2">
              <h1 className="text-xs uppercase font-mono font-bold tracking-widest text-[var(--text-secondary)]">
                NET AVAILABLE CAPITAL
              </h1>
              <button
                type="button"
                onClick={toggleMask}
                className="p-1 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-headings)] hover:bg-[var(--row-hover-bg)] transition cursor-pointer"
                title={isMasked ? "Show Balances (Privacy Mask OFF)" : "Mask Balances (Privacy Mask ON)"}
                aria-label={isMasked ? "Show Balances" : "Mask Balances"}
              >
                {isMasked ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>

            {/* Central Metric */}
            <div className="flex items-baseline gap-3">
              {isMasked ? (
                <span className="text-4xl sm:text-5xl lg:text-6xl font-black font-mono tracking-tight text-[var(--text-headings)]">
                  {maskCurrency(settings?.currency)}
                </span>
              ) : (
                <AnimatedCounter
                  value={netAvailableMoney}
                  prefix={settings?.currency?.symbol || '₹'}
                  className="text-4xl sm:text-5xl lg:text-6xl font-black font-mono tracking-tight text-[var(--text-headings)]"
                />
              )}
              <button
                onClick={() => setShowFormulaTooltip(!showFormulaTooltip)}
                className="text-[var(--text-secondary)] hover:text-[var(--text-headings)] transition cursor-pointer p-1"
                title="View Net Available Formula"
              >
                <Info size={16} />
              </button>
            </div>

            {/* Formula Explanation Banner */}
            {showFormulaTooltip && (
              <div className="p-3.5 rounded-2xl bg-[var(--bg-subsurface)] border border-[var(--card-border)] text-xs text-[var(--text-secondary)] space-y-1 animate-in fade-in duration-150">
                <span className="font-bold text-[var(--accent-primary)] block">Strict Available Money Formula:</span>
                <p className="font-mono text-[11px] text-[var(--text-primary)]">
                  Net Available = Total Available Bank Balance ({isMasked ? maskCurrency(settings?.currency) : formatCurrency(totalBankBalance, settings?.currency)}) + Cash Balance ({isMasked ? maskCurrency(settings?.currency) : formatCurrency(cashBalance, settings?.currency)})
                </p>
                <p className="text-[10px] text-[var(--text-secondary)]">
                  Bank Balances reflect each institution's opening balance + net reconciled inflows.
                </p>
              </div>
            )}

            {/* Inflow, Outflow & Breakdown Row */}
            <div className="flex flex-wrap items-center gap-y-2 gap-x-4 pt-2 text-xs font-semibold text-[var(--text-secondary)]">
              <span className="flex items-center gap-1.5 text-emerald-500 font-mono">
                <TrendingUp size={14} />
                <span>Inflows:</span>
                {isMasked ? (
                  <span className="text-[var(--text-primary)] font-bold">{maskCurrency(settings?.currency)}</span>
                ) : (
                  <AnimatedCounter value={monthIncome} prefix={settings?.currency?.symbol || '₹'} className="text-[var(--text-primary)] font-bold" />
                )}
              </span>

              <span className="text-[var(--text-muted)] opacity-30 hidden sm:inline">•</span>

              <span className="flex items-center gap-1.5 text-rose-500 font-mono">
                <TrendingDown size={14} />
                <span>Outflows:</span>
                {isMasked ? (
                  <span className="text-rose-500 font-bold">{maskCurrency(settings?.currency)}</span>
                ) : (
                  <AnimatedCounter value={monthExpense} prefix={settings?.currency?.symbol || '₹'} className="text-rose-500 font-bold" />
                )}
              </span>

              <span className="text-[var(--text-muted)] opacity-30 hidden sm:inline">•</span>

              <span className="flex items-center gap-1.5 text-[var(--text-secondary)] font-mono">
                <Building2 size={14} />
                <span>Banks:</span>
                {isMasked ? (
                  <span className="text-[var(--text-primary)] font-bold">{maskCurrency(settings?.currency)}</span>
                ) : (
                  <AnimatedCounter value={totalBankBalance} prefix={settings?.currency?.symbol || '₹'} className="text-[var(--text-primary)] font-bold" />
                )}
              </span>

              <span className="text-[var(--text-muted)] opacity-30 hidden sm:inline">•</span>

              <span className="flex items-center gap-1.5 text-[var(--text-secondary)] font-mono">
                <Wallet size={14} />
                <span>Cash:</span>
                {isMasked ? (
                  <span className="text-[var(--text-primary)] font-bold">{maskCurrency(settings?.currency)}</span>
                ) : (
                  <AnimatedCounter value={cashBalance} prefix={settings?.currency?.symbol || '₹'} className="text-[var(--text-primary)] font-bold" />
                )}
              </span>
            </div>
          </div>

          {/* Quick Action Hub: Responsive Ergonomic Split Action Triggers */}
          <div className="w-full lg:w-auto flex flex-col lg:items-end gap-2.5">
            {/* Primary Action CTA + Responsive Balanced Action Grid */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full lg:w-auto">
              <MagneticButton
                onClick={() => setIsAddModalOpen(true)}
                className="btn-primary w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-black text-sm tracking-wide shadow-md transition-colors cursor-pointer"
              >
                <Plus size={17} className="stroke-[2.8]" />
                <span>Record Transaction</span>
              </MagneticButton>

              <div className="grid grid-cols-3 sm:flex sm:items-center gap-2 w-full sm:w-auto">
                {/* Cash Action */}
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.985 }}
                  transition={GALAXY_SPRING}
                  onClick={() => openAddCashModal('INCOME')}
                  className="inline-flex items-center justify-center font-bold text-xs transition-colors duration-200 cursor-pointer px-3 sm:px-4 py-2.5 rounded-xl border border-emerald-500/35 bg-emerald-500/15 text-emerald-500 dark:text-emerald-400 gap-1.5"
                  title="Cash Inflow"
                >
                  <ArrowDownLeft size={15} className="stroke-[2.5]" />
                  <span>Cash</span>
                </motion.button>

                {/* Outflow Action */}
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.985 }}
                  transition={GALAXY_SPRING}
                  onClick={() => openAddCashModal('EXPENSE')}
                  className="inline-flex items-center justify-center font-bold text-xs transition-colors duration-200 cursor-pointer px-3 sm:px-4 py-2.5 rounded-xl border border-rose-500/35 bg-rose-500/15 text-rose-500 dark:text-rose-400 gap-1.5"
                  title="Log Outflow"
                >
                  <ArrowUpRight size={15} className="stroke-[2.5]" />
                  <span>Outflow</span>
                </motion.button>

                {/* Vaults & Banks */}
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.985 }}
                  transition={GALAXY_SPRING}
                  onClick={() => onNavigate('banks')}
                  className="btn-secondary inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer"
                  title="Manage Vaults & Banks"
                >
                  <Building2 size={14} />
                  <span className="truncate">Vaults & Banks</span>
                </motion.button>
              </div>
            </div>
          </div>
        </div>

        {/* This Month's Income & Expense Strip (Clean Currency Without Jarring Prefix Glyphs) */}
        <div className="relative z-10 mt-6 pt-4 border-t border-[var(--divider)] grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <span className="text-[10px] uppercase font-mono font-bold text-[var(--text-secondary)] block">This Month's Inflow</span>
            <span className="text-base font-black font-mono text-emerald-500">
              {isMasked ? (
                maskCurrency(settings?.currency)
              ) : (
                <AnimatedCounter value={monthIncome} prefix={settings?.currency?.symbol || '₹'} />
              )}
            </span>
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono font-bold text-[var(--text-secondary)] block">This Month's Outflow</span>
            <span className="text-base font-black font-mono text-rose-500">
              {isMasked ? (
                maskCurrency(settings?.currency)
              ) : (
                <AnimatedCounter value={monthExpense} prefix={settings?.currency?.symbol || '₹'} />
              )}
            </span>
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono font-bold text-[var(--text-secondary)] block">Active Bank Vaults</span>
            <span className="text-base font-black font-mono text-[var(--text-primary)]">
              {bankStatsList.length} Connected
            </span>
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono font-bold text-[var(--text-secondary)] block">Physical Cash Reserves</span>
            <span className="text-base font-black font-mono text-[var(--text-primary)]">
              {isMasked ? (
                maskCurrency(settings?.currency)
              ) : (
                <AnimatedCounter value={cashBalance} prefix={settings?.currency?.symbol || '₹'} />
              )}
            </span>
          </div>
        </div>
      </SpotlightCard>

      {/* SECTION 1.5: TELEMETRY OVERVIEW BENTO */}
      <motion.div variants={fadeUpItem} data-scroll-section>
        <GalaxyTelemetryBento
          onNavigate={onNavigate}
          selectedDateFilter={selectedDateFilter}
          onSelectDateFilter={setSelectedDateFilter}
        />
      </motion.div>

      {/* SECTION 2: FINANCIAL GALAXY */}
      <motion.div id="financial-galaxy-section" variants={fadeUpItem} data-scroll-section>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-black text-[var(--text-headings)] tracking-tight flex items-center gap-2">
              <Orbit className="text-[var(--accent-primary)]" size={20} />
              <span>Financial Galaxy & Celestial Orbits</span>
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Interactive 3D simulation — accounts and expenses orbit as celestial bodies proportional to volume
            </p>
          </div>
        </div>

        <Suspense
          fallback={
            <div className="w-full h-[380px] sm:h-[460px] rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] flex flex-col items-center justify-center gap-3 text-center p-6">
              <div className="w-12 h-12 rounded-2xl bg-[var(--row-hover-bg)] border border-[var(--card-border)] flex items-center justify-center text-[var(--accent-primary)]">
                <Orbit size={24} className="animate-spin" style={{ animationDuration: '4s' }} />
              </div>
              <p className="text-sm font-semibold text-[var(--text-headings)]">Loading Interactive 3D Financial Galaxy...</p>
              <p className="text-xs text-[var(--text-secondary)]">Preparing orbital bank vaults & spending planets</p>
            </div>
          }
        >
          <FinancialGalaxy3D
            onSelectBank={(bs) => setSelectedBank(bs.bank)}
            onSelectCategory={(_cat) => onNavigate('reports')}
          />
        </Suspense>
      </motion.div>

      {/* SECTION 3: FINANCIAL COMMAND CENTER */}
      <motion.div variants={fadeUpItem} data-scroll-section>
        <CommandCenterSummary />
      </motion.div>

      {/* SECTION 4: MY BANKS & CASH WALLET PREVIEW */}
      <motion.div variants={fadeUpItem} data-scroll-section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: My Banks Quick Grid */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-[var(--text-headings)] flex items-center gap-2">
                <Building2 size={18} className="text-[var(--accent-primary)]" />
                <span>BANK VAULTS</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--row-hover-bg)] text-[var(--text-secondary)] border border-[var(--card-border)] font-mono font-bold">
                  {bankStatsList.length}
                </span>
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Total Bank Balance:{' '}
                <strong className="text-[var(--text-primary)] font-mono">
                  {isMasked ? (
                    maskCurrency(settings?.currency)
                  ) : (
                    <AnimatedCounter value={totalBankBalance} prefix={settings?.currency?.symbol || '₹'} />
                  )}
                </strong>
              </p>
            </div>

            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.985 }}
                transition={GALAXY_SPRING}
                onClick={() => {
                  setEditingBank(null);
                  setIsAddBankOpen(true);
                }}
                className="btn-primary px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Add Bank
              </motion.button>
              <button
                onClick={() => onNavigate('banks')}
                className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-bold flex items-center gap-1 cursor-pointer"
              >
                <span>View All</span>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>

          {bankStatsList.length === 0 ? (
            <div className="py-10 text-center rounded-2xl bg-[var(--card-bg)] border border-dashed border-[var(--card-border)] p-6">
              <Building2 size={32} className="mx-auto text-[var(--text-secondary)] mb-2 opacity-50" />
              <p className="text-xs font-medium text-[var(--text-secondary)] max-w-sm mx-auto">
                No bank vaults connected yet. Tap '+ Add Bank Account' to link your first account.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {bankStatsList.slice(0, 4).map((bs) => (
                <SpotlightCard
                  key={bs.bank.id}
                  onClick={() => setSelectedBank(bs.bank)}
                  tapScale
                  className="p-4 rounded-2xl shadow-xs cursor-pointer text-left flex flex-col justify-between"
                >
                  <div className="relative z-10">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2.5">
                        <span 
                          className="w-3 h-3 rounded-full flex-shrink-0 shadow-xs" 
                          style={{ backgroundColor: bs.bank.planetColor || bs.bank.color || 'var(--accent-primary)' }} 
                        />
                        <div>
                          <h4 className="font-black text-sm text-[var(--text-primary)]">{bs.bank.bankName}</h4>
                          <span className="text-[10px] text-[var(--text-secondary)]">{bs.bank.accountType} • {bs.bank.nickname}</span>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-[var(--text-secondary)]">{bs.bank.accountNumberMasked}</span>
                    </div>

                    <div className="mt-3 text-lg font-black font-mono text-[var(--text-headings)]">
                      {isMasked ? (
                        maskCurrency(settings?.currency)
                      ) : (
                        <AnimatedCounter value={bs.currentBalance} prefix={settings?.currency?.symbol || '₹'} />
                      )}
                    </div>
                  </div>

                  <div className="relative z-10 mt-3 pt-2 border-t border-[var(--divider)] flex items-center justify-between text-[11px] text-[var(--text-secondary)] font-mono">
                    <span className="text-emerald-500 font-semibold">{isMasked ? maskCurrency(settings?.currency) : formatCurrency(bs.totalIncome, settings?.currency)}</span>
                    <span className="text-rose-500 font-semibold">{isMasked ? maskCurrency(settings?.currency) : formatCurrency(bs.totalExpense, settings?.currency)}</span>
                    <span className="text-[var(--text-secondary)]">{bs.transactionCount} txs</span>
                  </div>
                </SpotlightCard>
              ))}
            </div>
          )}
        </div>

        {/* Right 1 Col: Cash Wallet Box */}
        <SpotlightCard
          hoverLift={false}
          className="p-6 rounded-3xl shadow-md flex flex-col justify-between text-left"
        >
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Wallet className="text-[var(--accent-primary)]" size={20} />
                <h3 className="text-base font-black text-[var(--text-headings)]">CASH WALLET</h3>
              </div>
              <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-[var(--row-hover-bg)] text-[var(--accent-primary)] border border-[var(--card-border)]">
                Manual
              </span>
            </div>

            <p className="text-xs text-[var(--text-secondary)]">
              Physical cash reserves tracked separately from bank vaults
            </p>

            <div className="my-5 p-4 rounded-2xl bg-[var(--bg-subsurface)] border border-[var(--card-border)] shadow-xs">
              <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-[var(--text-secondary)] block mb-1">
                Cash Available
              </span>
              <div className="text-3xl font-black font-mono text-[var(--text-headings)] tracking-tight">
                {isMasked ? (
                  maskCurrency(settings?.currency)
                ) : (
                  <AnimatedCounter value={cashBalance} prefix={settings?.currency?.symbol || '₹'} />
                )}
              </div>
            </div>
          </div>

          <div className="relative z-10 space-y-2">
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.985 }}
              transition={GALAXY_SPRING}
              onClick={() => openAddCashModal('INCOME')}
              className="w-full py-2.5 rounded-xl btn-primary font-bold text-xs shadow-xs transition cursor-pointer"
            >
              Add Cash
            </motion.button>
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.985 }}
              transition={GALAXY_SPRING}
              onClick={() => openAddCashModal('EXPENSE')}
              className="w-full py-2.5 rounded-xl btn-secondary font-bold text-xs transition cursor-pointer text-rose-500"
            >
              Cash Outflow
            </motion.button>
          </div>
        </SpotlightCard>
      </motion.div>

      {/* SECTION 5: WHERE IS MY MONEY GOING? */}
      <motion.div variants={fadeUpItem} data-scroll-section>
        <WhereIsMoneyGoingChart />
      </motion.div>

      {/* Budget Alerts Banner */}
      <motion.div variants={fadeUpItem} data-scroll-section>
        <BudgetAlertBanner onViewBudgets={() => onNavigate('budgets')} />
      </motion.div>

      {/* 4 CORE CHARTS GRID */}
      <motion.div variants={fadeUpItem} data-scroll-section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ExpenseCategoryChart title="Expense Distribution & Category Breakdown" showPeriodSelector />
        <div className="fin-card">
          <PaymentMethodChart />
        </div>
        <div className="fin-card">
          <DailyExpenseChart />
        </div>
        <div className="fin-card">
          <IncomeExpenseChart />
        </div>
      </motion.div>

      {/* RECENT TRANSACTIONS STREAM */}
      <motion.div variants={fadeUpItem} data-scroll-section className="p-6 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-sm space-y-4 fin-card">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--divider)]">
          <div>
            <h3 className="text-base font-black text-[var(--text-headings)] flex items-center gap-2">
              <ListFilter size={18} className="text-[var(--accent-primary)]" />
              <span>
                {selectedDateFilter
                  ? `Financial Log Stream (${selectedDateFilter})`
                  : 'Recent Financial Log Stream'}
              </span>
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              {selectedDateFilter
                ? `${recentTransactions.length} entry/entries matching selected calendar date`
                : 'Latest automatic online webhooks & manual entries'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {selectedDateFilter && (
              <button
                type="button"
                onClick={() => setSelectedDateFilter(null)}
                className="text-xs font-bold text-[var(--accent-primary)] hover:underline cursor-pointer"
              >
                Clear date
              </button>
            )}
            <button
              onClick={() => onNavigate('transactions')}
              className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-bold flex items-center gap-1 cursor-pointer"
            >
              <span>View All ({transactions.length})</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {recentTransactions.length === 0 ? (
            <div className="py-8 text-center text-xs text-[var(--text-secondary)]">
              {selectedDateFilter
                ? `No transactions recorded on ${selectedDateFilter}.`
                : 'No transactions recorded yet. Tap + to add your first entry'}
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {recentTransactions.map((tx) => (
                <TransactionItem key={tx.id} transaction={tx} />
              ))}
            </AnimatePresence>
          )}
        </div>
      </motion.div>

      {/* Modals */}
      <BankModal
        isOpen={isAddBankOpen}
        onClose={() => setIsAddBankOpen(false)}
        editingBank={editingBank}
      />

      <BankDetailModal
        bank={selectedBank}
        onClose={() => setSelectedBank(null)}
        onEditBank={(b) => {
          setSelectedBank(null);
          setEditingBank(b);
          setIsAddBankOpen(true);
        }}
      />

      <CashExpenseModal
        isOpen={isCashExpenseOpen}
        onClose={() => setIsCashExpenseOpen(false)}
      />
    </motion.div>
  );
};
