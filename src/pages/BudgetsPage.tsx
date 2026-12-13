import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, PiggyBank } from 'lucide-react';
import { useTransactions } from '../context/TransactionContext';
import type { Budget } from '../types';
import { formatCurrency, formatPercentage } from '../utils/formatters';
import { BudgetCard } from '../components/budgets/BudgetCard';
import { BudgetModal } from '../components/budgets/BudgetModal';
import { ConfirmModal } from '../components/layout/ConfirmModal';
import { RiseTitle, MagneticButton, AnimatedProgressBar } from '../components/common/MotionPrimitives';
import { AnimatedCounter } from '../components/common/AnimatedCounter';
import { staggerContainer, fadeUpItem } from '../utils/motionPresets';

export const BudgetsPage: React.FC = () => {
  const { budgets, deleteBudget, getBudgetStatusList, settings } = useTransactions();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const budgetStatuses = getBudgetStatusList();

  const totalBudgeted = budgets.reduce((sum: number, b: Budget) => sum + b.monthlyLimit, 0);
  const totalSpent = budgetStatuses.reduce((sum: number, b) => sum + b.spent, 0);
  const overallRemaining = totalBudgeted - totalSpent;
  const overallPercent = totalBudgeted > 0 ? (totalSpent / totalBudgeted) * 100 : 0;

  const handleEdit = (budget: Budget) => {
    setEditingBudget(budget);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingBudget(null);
    setIsModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (deletingId) {
      deleteBudget(deletingId);
      setDeletingId(null);
    }
  };

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-6 pb-12">
      {/* Top Header */}
      <motion.div variants={fadeUpItem} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <RiseTitle
            text="Monthly Category Budgets"
            className="font-display text-xl sm:text-2xl font-bold text-[var(--text-headings)] tracking-tight"
          />
          <p className="text-xs text-[var(--text-secondary)]">
            Set spending targets and prevent overspending with automated warnings
          </p>
        </div>

        <MagneticButton
          onClick={handleAddNew}
          className="btn-primary flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
        >
          <Plus size={16} />
          <span>Set Category Budget</span>
        </MagneticButton>
      </motion.div>

      {/* Overview Stat Card */}
      <motion.div variants={fadeUpItem} className="fin-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
              Total Budget Health
            </span>
            <div className="flex items-baseline gap-2 mt-1 font-mono tabular-nums">
              <span className="text-2xl sm:text-3xl font-black text-[var(--text-headings)]">
                <AnimatedCounter value={totalSpent} prefix={settings.currency?.symbol || '₹'} />
              </span>
              <span className="text-sm font-semibold text-[var(--text-secondary)]">
                / {formatCurrency(totalBudgeted, settings.currency)}
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              {overallRemaining >= 0
                ? `${formatCurrency(overallRemaining, settings.currency)} remaining across all category budgets`
                : `Exceeded total budget allocation by ${formatCurrency(Math.abs(overallRemaining), settings.currency)}`}
            </p>
          </div>

          <div className="text-left sm:text-right w-full sm:w-auto font-mono tabular-nums">
            <span className="text-2xl font-black text-[var(--accent-primary)]">
              {formatPercentage(overallPercent)}
            </span>
            <span className="block text-[11px] text-[var(--text-muted)]">overall utilized</span>
          </div>
        </div>

        {/* Global Progress Bar */}
        <AnimatedProgressBar
          percent={overallPercent}
          barClassName={
            overallPercent >= 100
              ? 'bg-rose-500'
              : overallPercent >= (settings.budgetAlertThreshold || 80)
              ? 'bg-amber-500'
              : 'bg-[var(--accent-primary)]'
          }
          trackClassName="h-3 w-full bg-[var(--bg-subsurface)] border border-[var(--card-border)] rounded-full overflow-hidden"
        />
      </motion.div>

      {/* Budgets Grid */}
      {budgets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {budgets.map((b: Budget) => (
            <BudgetCard
              key={b.id}
              budget={b}
              onEdit={handleEdit}
              onDelete={(id) => setDeletingId(id)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center p-12 fin-card rounded-3xl space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-[var(--row-hover-bg)] border border-[var(--card-border)] text-[var(--accent-primary)] flex items-center justify-center mx-auto">
            <PiggyBank size={32} />
          </div>
          <h3 className="text-base font-bold text-[var(--text-headings)]">
            No Budgets Set Yet
          </h3>
          <p className="text-xs text-[var(--text-secondary)] max-w-sm mx-auto">
            Create your first budget (e.g. Food: ₹5,000, Shopping: ₹3,000) to keep your monthly spending under control.
          </p>
          <button
            onClick={handleAddNew}
            className="btn-primary px-4 py-2 rounded-xl text-xs cursor-pointer"
          >
            Create Category Budget
          </button>
        </div>
      )}

      {/* Add / Edit Budget Modal */}
      <BudgetModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingBudget(null);
        }}
        editingBudget={editingBudget}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!deletingId}
        title="Delete Budget Target?"
        message="Are you sure you want to remove this category budget? Existing transaction records will not be deleted."
        confirmLabel="Remove Budget"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingId(null)}
      />
    </motion.div>
  );
};
