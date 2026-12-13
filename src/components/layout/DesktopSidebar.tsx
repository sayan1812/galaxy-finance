import React, { useLayoutEffect, useRef } from 'react';
import { motion, useAnimate, useReducedMotion } from 'framer-motion';
import { 
  Orbit, 
  Calendar, 
  ListFilter, 
  Banknote, 
  FileText, 
  PiggyBank, 
  Building2, 
  RotateCcw, 
  Settings2,
  Plus,
  Minus
} from 'lucide-react';
import { useTransactions } from '../../context/TransactionContext';
import { MagneticButton } from '../common/MotionPrimitives';
import { GALAXY_SPRING, FERNLY_EASE_OUT, FERNLY_EASE_INOUT } from '../../utils/motionPresets';
import logoImg from '../../assets/logo.png';

interface DesktopSidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({ currentTab, setCurrentTab }) => {
  const { 
    setIsAddCashModalOpen, 
    setIsCashExpenseModalOpen,
    setIsAddModalOpen,
    dueRecurringCount
  } = useTransactions();

  const reduce = useReducedMotion();
  const [railScope, animateRail] = useAnimate<HTMLSpanElement>();
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const lastY = useRef<number | null>(null);

  const navItems = [
    { id: 'dashboard', label: 'Galaxy Dashboard', icon: Orbit },
    { id: 'calendar', label: 'Cosmic Calendar', icon: Calendar },
    { id: 'banks', label: 'Banks & Vaults', icon: Building2 },
    { id: 'transactions', label: 'Transactions Log', icon: ListFilter },
    { id: 'reports', label: 'Financial Reports', icon: FileText },
    { id: 'budgets', label: 'Monthly Budgets', icon: PiggyBank },
    { id: 'recurring', label: 'Recurring Schedules', icon: RotateCcw, badge: dueRecurringCount },
    { id: 'settings', label: 'Cosmic Settings', icon: Settings2 },
  ];

  useLayoutEffect(() => {
    const el = itemRefs.current[currentTab];
    const rail = railScope.current;
    if (!el || !rail) return;
    const y = el.offsetTop + (el.offsetHeight - 28) / 2;
    if (lastY.current === null || reduce) {
      animateRail(rail, { y, opacity: 1 }, { duration: 0 });
      if (lastY.current === null && !reduce) {
        animateRail(rail, { scaleY: [0, 1] }, { duration: 0.55, delay: 0.25, ease: FERNLY_EASE_OUT });
      }
    } else {
      animateRail(rail, { y }, { duration: 0.45, ease: FERNLY_EASE_INOUT });
    }
    lastY.current = y;
  }, [currentTab, reduce, animateRail, railScope]);

  return (
    <motion.aside
      initial={{ opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.65, ease: FERNLY_EASE_OUT }}
      className="hidden lg:flex flex-col w-64 bg-[var(--sidebar-bg)] backdrop-blur-2xl border-r border-[var(--divider)] p-5 min-h-screen sticky top-0 text-left justify-between select-none shadow-[2px_0_20px_rgba(0,0,0,0.15)] z-30 transition-colors"
    >
      <div className="space-y-6">
        {/* Brand Logo */}
        <div 
          onClick={() => setCurrentTab('dashboard')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <img
            src={logoImg}
            alt="RupeeWise Finance Logo"
            className="w-10 h-10 object-contain drop-shadow-[0_0_12px_rgba(155,232,192,0.35)] group-hover:scale-105 transition-transform"
          />
          <div className="flex flex-col">
            <span className="font-display text-lg font-bold tracking-tight text-[var(--text-headings)] leading-tight">
              Rupee<span className="text-[var(--accent-primary)]">Wise</span>
            </span>
            <span className="text-[10px] uppercase tracking-widest text-[var(--text-secondary)] font-semibold -mt-0.5">
              Your Money • Your Control
            </span>
          </div>
        </div>

        {/* Primary Call-to-Actions */}
        <div className="space-y-2">
          {/* Quick Cash Operations */}
          <div className="grid grid-cols-2 gap-1.5">
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.985 }}
              transition={GALAXY_SPRING}
              onClick={() => setIsAddCashModalOpen(true)}
              className="btn-slate-subtle flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl font-bold text-xs tracking-wide shadow-xs transition-all cursor-pointer"
            >
              <Banknote size={14} className="text-emerald-500" />
              <span>Cash Inflow</span>
            </motion.button>
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.985 }}
              transition={GALAXY_SPRING}
              onClick={() => setIsCashExpenseModalOpen(true)}
              className="btn-slate-subtle flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl font-bold text-xs tracking-wide shadow-xs transition-all cursor-pointer text-[var(--accent-outflow)]"
            >
              <Minus size={14} />
              <span>Outflow</span>
            </motion.button>
          </div>

          <MagneticButton
            onClick={() => setIsAddModalOpen(true)}
            className="w-full btn-hover flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl font-bold text-xs tracking-wide shadow-md transition-all cursor-pointer"
          >
            <Plus size={16} className="stroke-[2.5]" />
            <span>Record Transaction</span>
          </MagneticButton>
        </div>

        {/* Navigation Menu */}
        <nav className="relative isolate space-y-1">
          <span
            ref={railScope}
            aria-hidden="true"
            className="pointer-events-none absolute -left-5 top-0 z-20 h-7 w-[4px] origin-center rounded-r-md bg-[var(--accent-primary)] opacity-0"
          />
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;

            return (
              <button
                key={item.id}
                ref={(el) => {
                  itemRefs.current[item.id] = el;
                }}
                onClick={() => setCurrentTab(item.id)}
                className={`relative w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-colors cursor-pointer text-left nav-item-hover ${
                  isActive
                    ? 'text-[var(--text-headings)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--row-hover-bg)]'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebarActiveIndicator"
                    transition={GALAXY_SPRING}
                    className="absolute inset-0 rounded-2xl bg-[var(--row-hover-bg)] border border-[var(--card-border-hover)] shadow-xs z-0"
                  />
                )}
                <div className="relative z-10 flex items-center gap-3">
                  <Icon size={18} className={isActive ? 'text-[var(--accent-primary)]' : 'text-[var(--text-secondary)]'} />
                  <span>{item.label}</span>
                </div>

                {item.badge !== undefined && item.badge > 0 && (
                  <motion.span
                    key={item.badge}
                    initial={{ scale: 0.6 }}
                    animate={{ scale: 1 }}
                    transition={GALAXY_SPRING}
                    className="relative z-10 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[var(--row-hover-bg)] text-[var(--accent-primary)] border border-[var(--card-border)]"
                  >
                    {item.badge}
                  </motion.span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </motion.aside>
  );
};
