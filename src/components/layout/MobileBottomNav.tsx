import React from 'react';
import { motion } from 'framer-motion';
import { LayoutDashboard, Building2, Plus, ListFilter, PiggyBank } from 'lucide-react';
import { useTransactions } from '../../context/TransactionContext';
import { GALAXY_SPRING } from '../../utils/motionPresets';

interface MobileBottomNavProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ currentTab, setCurrentTab }) => {
  const { setIsAddModalOpen } = useTransactions();

  const items = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'banks', label: 'Vaults', icon: Building2 },
    { id: 'add', label: 'Record', icon: Plus, isAction: true },
    { id: 'transactions', label: 'Ledger', icon: ListFilter },
    { id: 'budgets', label: 'Budgets', icon: PiggyBank },
  ];

  return (
    <nav
      aria-label="Mobile Primary Navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--header-bg)] backdrop-blur-lg border-t border-[var(--divider)] px-2 pt-1.5"
      style={{ paddingBottom: 'max(0.45rem, env(safe-area-inset-bottom, 0px))' }}
    >
      <div className="max-w-lg mx-auto grid grid-cols-5 items-center gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          if (item.isAction) {
            return (
              <div key={item.id} className="flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(true)}
                  aria-label="Record Transaction"
                  className="w-12 h-11 rounded-2xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] shadow-[var(--btn-primary-shadow)] flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
                >
                  <Icon size={20} strokeWidth={2.6} />
                </button>
              </div>
            );
          }

          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCurrentTab(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] py-1 px-1 rounded-xl text-[10px] font-semibold transition-colors cursor-pointer ${
                isActive ? 'text-[var(--accent-primary)]' : 'text-[var(--text-secondary)]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="mobileBottomNavIndicator"
                  transition={GALAXY_SPRING}
                  className="absolute inset-0.5 rounded-xl bg-[var(--row-hover-bg)] border border-[var(--card-border)] -z-10"
                />
              )}
              <Icon size={18} strokeWidth={isActive ? 2.4 : 2} />
              <span className="truncate max-w-full">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
