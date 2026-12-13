import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Sun, 
  Moon,
  Orbit,
  Clock, 
  CheckCircle2, 
  BarChart3, 
  Calendar,
  ListFilter, 
  PiggyBank, 
  RotateCcw, 
  Settings2,
  Building2,
  Banknote,
  User,
  LogOut,
  ShieldCheck,
  Menu
} from 'lucide-react';
import logoImg from '../../assets/logo.png';
import { useTransactions } from '../../context/TransactionContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { RealtimeDateBadge } from '../common/RealtimeDateBadge';
import { MagneticButton } from '../common/MotionPrimitives';
import { FERNLY_EASE_OUT, GALAXY_SPRING, dropdownMenuVariants } from '../../utils/motionPresets';

interface HeaderProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onOpenDrawer?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ currentTab, setCurrentTab, onOpenDrawer }) => {
  const { 
    setIsAddModalOpen, 
    setIsAddCashModalOpen,
    dueRecurringCount 
  } = useTransactions();

  const { user, isAuthenticated, logout, setIsAuthModalOpen, setAuthModalMode } = useAuth();
  const { theme, cycleTheme } = useTheme();
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'banks', label: 'Banks', icon: Building2 },
    { id: 'transactions', label: 'Transactions', icon: ListFilter },
    { id: 'reports', label: 'Reports', icon: CheckCircle2 },
    { id: 'budgets', label: 'Budgets', icon: PiggyBank },
    { id: 'recurring', label: 'Recurring', icon: RotateCcw, badge: dueRecurringCount },
    { id: 'settings', label: 'Settings', icon: Settings2 },
  ];

  return (
    <motion.header
      initial={{ opacity: 0, y: -14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: FERNLY_EASE_OUT, delay: 0.05 }}
      className="sticky top-0 z-30 bg-[var(--header-bg)] backdrop-blur-md border-b border-[var(--divider)] transition-colors shadow-sm select-none"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Hamburger Menu (Mobile / Tablet) */}
          <div className="flex items-center gap-2 sm:gap-3 lg:hidden">
            {/* Hamburger Menu Trigger Button */}
            <button
              onClick={onOpenDrawer}
              className="p-2 -ml-1 rounded-xl text-[var(--text-primary)] hover:bg-[var(--row-hover-bg)] active:scale-95 transition cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Open mobile navigation menu"
              title="Open Navigation Menu"
            >
              <Menu size={22} className="stroke-[2.5]" />
            </button>

            <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentTab('dashboard')}>
              <img
                src={logoImg}
                alt="RupeeWise Finance Logo"
                className="w-9 h-9 object-contain drop-shadow-[0_0_12px_rgba(155,232,192,0.35)]"
              />
              <div className="flex flex-col">
                <span className="font-display text-base font-bold tracking-tight text-[var(--text-headings)] leading-tight">
                  Rupee<span className="text-[var(--accent-primary)]">Wise</span>
                </span>
                <span className="text-[10px] uppercase tracking-widest text-[var(--text-secondary)] font-semibold -mt-0.5">
                  Your Money • Your Control
                </span>
              </div>
            </div>
          </div>

          {/* Real-time Reactive Date on Desktop */}
          <div className="hidden lg:flex items-center gap-3">
            <RealtimeDateBadge />
          </div>

          {/* Tablet Nav Links */}
          <nav className="relative isolate hidden md:flex lg:hidden items-center gap-1 bg-[var(--card-bg)] p-1 rounded-xl border border-[var(--card-border)]">
            {navItems.slice(0, 5).map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentTab(item.id)}
                  className={`relative flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer nav-item-hover ${
                    isActive
                      ? 'text-[var(--btn-primary-text)] font-bold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="headerTabletNavIndicator"
                      transition={GALAXY_SPRING}
                      className="absolute inset-0 rounded-lg bg-[var(--accent-primary)] shadow-xs z-0"
                    />
                  )}
                  <Icon size={14} className="relative z-10" />
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Action buttons on the right */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Due Recurring Pill (Desktop/Tablet) */}
            {dueRecurringCount > 0 && (
              <button
                onClick={() => setCurrentTab('recurring')}
                className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--row-hover-bg)] text-[var(--accent-outflow)] border border-[var(--accent-outflow)]/40 text-xs font-mono font-medium cursor-pointer hover:bg-[var(--row-hover-bg)] transition animate-pulse"
                title={`${dueRecurringCount} recurring item(s) due today`}
              >
                <Clock size={13} />
                <span className="hidden sm:inline">Due:</span>
                <span className="font-bold">{dueRecurringCount}</span>
              </button>
            )}

            {/* Theme Mode Toggle (Desktop) */}
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.94 }}
              onClick={cycleTheme}
              className="hidden md:flex p-2 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] text-[var(--text-primary)] hover:text-[var(--accent-primary)] items-center justify-center shadow-xs cursor-pointer transition-colors overflow-hidden"
              title={`Active Theme: ${theme.toUpperCase()} (Click to toggle Light / Dark / Galaxy)`}
              aria-label="Cycle theme"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={{ y: 8, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -8, opacity: 0 }}
                  transition={{ duration: 0.25, ease: FERNLY_EASE_OUT }}
                  className="flex items-center justify-center"
                >
                  {theme === 'light' && <Sun size={16} className="text-[var(--accent-warning)]" />}
                  {theme === 'dark' && <Moon size={16} className="text-[var(--accent-primary)]" />}
                  {theme === 'galaxy' && <Orbit size={16} className="text-[var(--accent-secondary)]" />}
                </motion.span>
              </AnimatePresence>
            </motion.button>

            {/* Cash Button (Desktop) */}
            <button
              onClick={() => setIsAddCashModalOpen(true)}
              className="hidden md:flex btn-slate-subtle items-center gap-1 px-3 py-2 rounded-xl font-semibold text-xs tracking-wide shadow-xs transition cursor-pointer"
              title="Quick manual cash wallet entry"
            >
              <Banknote size={15} />
              <span>Cash</span>
            </button>

            {/* + Record Primary Action Button (Optimized for Mobile Pill & Desktop) */}
            <MagneticButton
              onClick={() => setIsAddModalOpen(true)}
              className="btn-hover flex items-center justify-center gap-1.5 px-[14px] py-[6px] min-h-[44px] rounded-full md:rounded-xl font-bold text-xs sm:text-sm tracking-wide shadow-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus size={16} className="stroke-[2.5] shrink-0" />
              <span className="hidden md:inline">Record Transaction</span>
              <span className="md:hidden font-bold">+ Record</span>
            </MagneticButton>

            {/* User Profile / Auth Button (Desktop/Tablet) */}
            <div className="relative hidden md:block">
              {isAuthenticated && user ? (
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 min-h-[40px] rounded-full bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[var(--card-border-hover)] transition cursor-pointer text-xs"
                >
                  {(user.photoURL || user.avatarUrl) ? (
                    <img
                      src={user.photoURL || user.avatarUrl}
                      alt={user.displayName || user.name || "User Avatar"}
                      className="w-6 h-6 rounded-full object-cover border border-[var(--accent-primary)]/40"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-[var(--accent-primary)]/20 text-[var(--accent-primary)] flex items-center justify-center font-bold text-xs">
                      {(user.displayName || user.name || 'U').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="text-xs font-medium text-[var(--text-primary)] truncate max-w-[90px]">
                    {(user.displayName || user.name || "Account").split(' ')[0]}
                  </span>
                  <ShieldCheck className="text-[var(--accent-primary)]" size={14} />
                </button>
              ) : (
                <button
                  onClick={() => {
                    setAuthModalMode('login');
                    setIsAuthModalOpen(true);
                  }}
                  className="px-3 py-2 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
                >
                  <User size={14} />
                  <span>Sign In</span>
                </button>
              )}

              {/* User Dropdown */}
              <AnimatePresence>
                {userDropdownOpen && isAuthenticated && user && (
                  <motion.div 
                    key="user-dropdown-menu"
                    variants={dropdownMenuVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="absolute right-0 mt-2 w-60 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-2xl p-2 z-50 text-[var(--text-primary)] backdrop-blur-xl origin-top-right"
                    onMouseLeave={() => setUserDropdownOpen(false)}
                  >
                    <div className="px-3 py-2.5 border-b border-[var(--divider)] mb-1 flex items-center gap-3">
                      {(user.photoURL || user.avatarUrl) ? (
                        <img
                          src={user.photoURL || user.avatarUrl}
                          alt={user.displayName || user.name || "User Avatar"}
                          className="w-10 h-10 rounded-full object-cover border border-[var(--accent-primary)]/40 shrink-0"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-[var(--accent-primary)]/20 text-[var(--accent-primary)] border border-[var(--accent-primary)]/30 flex items-center justify-center font-bold text-sm font-mono shrink-0">
                          {(user.displayName || user.name || 'U').charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-xs text-[var(--text-headings)] truncate">
                          {user.displayName || user.name}
                        </p>
                        <p className="text-[11px] text-[var(--text-secondary)] truncate font-mono">{user.email}</p>
                        <div className="mt-0.5 flex items-center gap-1 text-[10px] text-emerald-500 font-semibold">
                          <ShieldCheck size={11} />
                          <span>{user.emailVerified ? 'Verified Account' : 'Verification Pending'}</span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        setCurrentTab('settings');
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs hover:bg-[var(--row-hover-bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition cursor-pointer"
                    >
                      <Settings2 size={14} />
                      <span>Account Settings</span>
                    </button>
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs hover:bg-[var(--row-hover-bg)] text-[var(--accent-outflow)] transition mt-1 cursor-pointer"
                    >
                      <LogOut size={14} />
                      <span>Sign Out</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </motion.header>
  );
};
