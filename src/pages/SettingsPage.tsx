import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Heart, Building2, ChevronRight, Sparkles } from 'lucide-react';
import { useTransactions } from '../context/TransactionContext';
import { formatCurrency } from '../utils/formatters';
import { CategoryManager } from '../components/settings/CategoryManager';
import { DataManagement } from '../components/settings/DataManagement';
import { RiseTitle } from '../components/common/MotionPrimitives';
import { staggerContainer, fadeUpItem } from '../utils/motionPresets';

interface SettingsPageProps {
  onNavigate?: (tab: string) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ onNavigate }) => {
  const { bankAccounts, totalBankBalance, cashBalance, settings } = useTransactions();

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-6 pb-12 text-left">
      {/* Page Header */}
      <motion.div variants={fadeUpItem}>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-headings)] tracking-tight flex items-center gap-2">
          <Sparkles className="text-[var(--accent-primary)]" size={22} />
          <RiseTitle as="span" text="Preferences & Settings" />
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Preferences, 3D Galaxy intensity, currency configuration, bank vaults, and backups
        </p>
      </motion.div>

      {/* Quick Bank & Vault Management Gateway */}
      {onNavigate && (
        <div 
          onClick={() => onNavigate('banks')}
          className="p-5 rounded-3xl fin-card hover:border-[var(--card-border-hover)] transition-all cursor-pointer flex items-center justify-between group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-3 rounded-2xl bg-[var(--row-hover-bg)] border border-[var(--card-border)] text-[var(--accent-primary)] group-hover:scale-105 transition-transform shrink-0">
              <Building2 size={22} />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[var(--text-headings)] group-hover:text-[var(--accent-primary)] transition-colors truncate">
                Manage Banks & Financial Vaults ({bankAccounts.length})
              </h3>
              <p className="text-xs text-[var(--text-secondary)] truncate font-mono tabular-nums">
                Total Bank Balances: <strong className="text-[var(--text-primary)]">{formatCurrency(totalBankBalance, settings.currency)}</strong> • Cash: <strong className="text-[var(--accent-warning)]">{formatCurrency(cashBalance, settings.currency)}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 text-xs font-bold text-[var(--accent-primary)] group-hover:translate-x-1 transition-transform shrink-0">
            <span>Manage</span>
            <ChevronRight size={16} />
          </div>
        </div>
      )}

      {/* General & Data Management */}
      <DataManagement />

      {/* Custom Category Manager */}
      <CategoryManager />

      {/* App Info Footer */}
      <div className="p-6 rounded-3xl fin-card text-center space-y-2">
        <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-[var(--text-headings)]">
          <ShieldCheck size={16} className="text-[var(--accent-primary)]" />
          <span>RupeeWise Finance — Private Account & Cloud Sync Telemetry</span>
        </div>
        <p className="text-[11px] text-[var(--text-secondary)] max-w-md mx-auto">
          Your accounts, budgets, and transactions are scoped securely to your authenticated profile. Bank passwords, PINs, or CVVs are never requested.
        </p>
        <p className="text-[10px] text-[var(--text-muted)] flex items-center justify-center gap-1">
          Crafted with <Heart size={10} className="text-rose-500 fill-rose-500" /> for clear personal finance control
        </p>
      </div>
    </motion.div>
  );
};
