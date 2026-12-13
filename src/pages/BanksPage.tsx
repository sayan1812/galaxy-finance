import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Building2, 
  Plus, 
  ShieldCheck, 
  Sparkles, 
  Search
} from 'lucide-react';
import { useTransactions } from '../context/TransactionContext';
import { formatCurrency, maskCurrency } from '../utils/formatters';
import { BankCard } from '../components/banks/BankCard';
import { BankModal } from '../components/banks/BankModal';
import { BankDetailModal } from '../components/banks/BankDetailModal';
import { CashExpenseModal } from '../components/cash/CashExpenseModal';
import { ConfirmModal } from '../components/layout/ConfirmModal';
import { RiseTitle, MagneticButton } from '../components/common/MotionPrimitives';
import { AnimatedCounter } from '../components/common/AnimatedCounter';
import { staggerContainer, fadeUpItem } from '../utils/motionPresets';
import type { BankAccount } from '../types';

export const BanksPage: React.FC = () => {
  const {
    bankAccounts,
    bankStatsList,
    totalBankBalance,
    cashBalance,
    netAvailableMoney,
    deleteBankAccount,
    settings,
    openAddCashModal,
    isMasked
  } = useTransactions();

  const [isAddBankModalOpen, setIsAddBankModalOpen] = useState<boolean>(false);
  const [editingBank, setEditingBank] = useState<BankAccount | null>(null);
  const [selectedBank, setSelectedBank] = useState<BankAccount | null>(null);
  const [isCashExpenseOpen, setIsCashExpenseOpen] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');

  const filteredBanks = bankStatsList.filter(
    (b) =>
      b.bank.bankName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.bank.nickname.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.bank.accountType.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const [bankToDelete, setBankToDelete] = useState<BankAccount | null>(null);

  const handleDeleteBank = (bank: BankAccount) => {
    setBankToDelete(bank);
  };

  const handleEditBank = (bank: BankAccount) => {
    setEditingBank(bank);
    setIsAddBankModalOpen(true);
  };

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-6 pb-12 text-left">
      {/* Top Header Banner */}
      <motion.div variants={fadeUpItem} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-headings)] tracking-tight flex items-center gap-2.5">
            <Building2 className="text-[var(--accent-primary)]" size={26} />
            <RiseTitle as="span" text="Banks & Financial Vaults" />
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Manage your individual bank accounts, cash reserves, and multi-bank statements
          </p>
        </div>

        <div className="flex items-center gap-2">
          <MagneticButton
            onClick={() => {
              setEditingBank(null);
              setIsAddBankModalOpen(true);
            }}
            className="btn-primary flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs transition-colors cursor-pointer"
          >
            <Plus size={16} />
            <span>Add Bank Account</span>
          </MagneticButton>
        </div>
      </motion.div>

      {/* Top Financial Overview Matrix */}
      <motion.div variants={fadeUpItem} className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Bank Balance Card */}
        <div className="p-5 rounded-3xl fin-card relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] uppercase font-bold tracking-wider text-[var(--text-secondary)]">
              Total Bank Balance
            </span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-[var(--row-hover-bg)] text-[var(--accent-primary)] border border-[var(--card-border)] font-bold">
              {bankAccounts.length} Banks Active
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-[var(--text-headings)] tracking-tight">
            {isMasked ? maskCurrency(settings?.currency) : <AnimatedCounter value={totalBankBalance} prefix={settings?.currency?.symbol || '₹'} />}
          </div>
          <p className="text-[11px] text-[var(--text-secondary)] mt-2">
            Combined sum of all savings, salary, and current bank accounts
          </p>
        </div>

        {/* Cash Wallet Card */}
        <div className="p-5 rounded-3xl fin-card relative overflow-hidden flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] uppercase font-bold tracking-wider text-amber-500 dark:text-[#F0B978]">
                Cash Wallet
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/12 text-amber-500 dark:text-[#F0B978] border border-amber-500/25 font-bold">
                Physical Cash
              </span>
            </div>
            <div className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-amber-500 dark:text-[#F0B978] tracking-tight">
              {isMasked ? maskCurrency(settings?.currency) : <AnimatedCounter value={cashBalance} prefix={settings?.currency?.symbol || '₹'} />}
            </div>
          </div>

          <div className="flex items-center gap-2 mt-3 pt-2 border-t border-[var(--divider)]">
            <button
              onClick={() => openAddCashModal('INCOME')}
              className="flex-1 py-2 min-h-[38px] rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-600 dark:text-[#F0B978] border border-amber-500/30 text-xs font-bold transition cursor-pointer text-center"
            >
              Add Cash
            </button>
            <button
              onClick={() => openAddCashModal('EXPENSE')}
              className="flex-1 py-2 min-h-[38px] rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-500 dark:text-[#FF747E] border border-rose-500/30 text-xs font-bold transition cursor-pointer text-center"
            >
              Cash Outflow
            </button>
          </div>
        </div>

        {/* Net Available Money Card */}
        <div className="p-5 rounded-3xl fin-card border-[var(--accent-primary)]/30 relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] uppercase font-bold tracking-wider text-[var(--accent-primary)]">
              Net Available Money
            </span>
            <Sparkles size={16} className="text-[var(--accent-primary)]" />
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-[var(--text-headings)] tracking-tight">
            {isMasked ? maskCurrency(settings?.currency) : <AnimatedCounter value={netAvailableMoney} prefix={settings?.currency?.symbol || '₹'} />}
          </div>
          <div className="text-[11px] text-[var(--text-secondary)] mt-2 font-mono tabular-nums flex items-center justify-between gap-1 pt-2 border-t border-[var(--divider)] flex-wrap">
            <span>Bank: {isMasked ? maskCurrency(settings?.currency) : formatCurrency(totalBankBalance, settings?.currency)}</span>
            <span>+</span>
            <span>Cash: {isMasked ? maskCurrency(settings?.currency) : formatCurrency(cashBalance, settings?.currency)}</span>
          </div>
        </div>
      </motion.div>

      {/* Security Architecture Box */}
      <div className="p-4 rounded-2xl bg-blue-950/30 border border-blue-900/60 flex items-start gap-3 text-xs text-blue-300">
        <ShieldCheck size={20} className="text-cyan-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold text-[var(--text-headings)] block">Safe & Private Account Architecture</span>
          <p className="leading-relaxed text-[var(--text-secondary)]">
            We never request or store sensitive banking passwords, ATM PINs, UPI PINs, or CVVs. Account numbers remain masked (<code className="bg-[var(--bg-subsurface)] px-1.5 py-0.5 rounded font-mono text-[var(--text-primary)]">XXXX XXXX 4521</code>).
          </p>
        </div>
      </div>

      {/* My Banks Grid Section */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--text-headings)] tracking-tight flex items-center gap-2">
              <span>MY BANKS</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-[var(--bg-subsurface)] border border-[var(--card-border)] text-[var(--text-secondary)] font-mono font-normal">
                {bankAccounts.length}
              </span>
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Each bank acts as an orbital financial planet in your 3D Galaxy
            </p>
          </div>

          <div className="relative min-w-[220px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="Search bank or nickname..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="fin-input w-full pl-9 pr-3 py-2 text-xs"
            />
          </div>
        </div>

        {filteredBanks.length === 0 ? (
          <div className="py-16 text-center rounded-3xl fin-card border-dashed">
            <Building2 size={36} className="mx-auto text-[var(--text-muted)] mb-2" />
            <h3 className="text-sm font-bold text-[var(--text-headings)]">
              {bankAccounts.length === 0 ? "No bank vaults connected yet" : "No bank accounts match your search"}
            </h3>
            <p className="text-xs text-[var(--text-secondary)] mt-1 max-w-sm mx-auto">
              {bankAccounts.length === 0 
                ? "No bank vaults connected yet. Tap '+ Add Bank Account' to link your first account." 
                : "Add a new bank account or adjust your search filters"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBanks.map((bs) => (
              <BankCard
                key={bs.bank.id}
                bankStats={bs}
                onEdit={() => handleEditBank(bs.bank)}
                onDelete={() => handleDeleteBank(bs.bank)}
                onViewTransactions={() => setSelectedBank(bs.bank)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Bank-Wise Expense Analysis Table */}
      <div className="p-6 rounded-3xl fin-card space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--divider)]">
          <div>
            <h3 className="text-base font-bold text-[var(--text-headings)]">Bank-Wise Cashflow Matrix</h3>
            <p className="text-xs text-[var(--text-secondary)]">Comparative breakdown of balance, inflows, and outflows per institution</p>
          </div>
          <span className="text-xs font-semibold font-mono text-[var(--text-muted)]">{bankAccounts.length} Banks</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[var(--text-primary)]">
            <thead>
              <tr className="border-b border-[var(--divider)] text-[var(--text-muted)] uppercase font-semibold">
                <th className="pb-3 pl-2">Bank</th>
                <th className="pb-3">Type</th>
                <th className="pb-3 text-right">Balance</th>
                <th className="pb-3 text-right">Income</th>
                <th className="pb-3 text-right">Expense</th>
                <th className="pb-3 text-right pr-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--divider)] font-medium">
              {bankStatsList.map((row) => (
                <tr key={row.bank.id} className="hover:bg-[var(--row-hover-bg)] transition">
                  <td className="py-3 pl-2">
                    <div className="flex items-center gap-2">
                      <span 
                        className="w-2.5 h-2.5 rounded-full" 
                        style={{ backgroundColor: row.bank.planetColor || row.bank.color || '#9BE8C0' }} 
                      />
                      <span className="font-bold text-[var(--text-headings)]">{row.bank.bankName}</span>
                    </div>
                  </td>
                  <td className="py-3 text-[var(--text-secondary)]">{row.bank.accountType}</td>
                  <td className="py-3 text-right font-black font-mono tabular-nums text-[var(--text-headings)]">
                    {isMasked ? maskCurrency(settings?.currency) : formatCurrency(row.currentBalance, settings?.currency)}
                  </td>
                  <td className="py-3 text-right font-bold font-mono tabular-nums text-emerald-500 dark:text-[var(--accent-primary)]">
                    {isMasked ? maskCurrency(settings?.currency) : formatCurrency(row.totalIncome, settings?.currency)}
                  </td>
                  <td className="py-3 text-right font-bold text-rose-400">
                    {isMasked ? maskCurrency(settings?.currency) : formatCurrency(row.totalExpense, settings?.currency)}
                  </td>
                  <td className="py-3 text-right pr-2">
                    <button
                      onClick={() => setSelectedBank(row.bank)}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 text-[11px] font-bold transition cursor-pointer"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <BankModal
        isOpen={isAddBankModalOpen}
        onClose={() => {
          setIsAddBankModalOpen(false);
          setEditingBank(null);
        }}
        editingBank={editingBank}
      />

      <BankDetailModal
        bank={selectedBank}
        onClose={() => setSelectedBank(null)}
        onEditBank={(b) => {
          setSelectedBank(null);
          handleEditBank(b);
        }}
      />

      <CashExpenseModal
        isOpen={isCashExpenseOpen}
        onClose={() => setIsCashExpenseOpen(false)}
      />

      {bankToDelete && (
        <ConfirmModal
          isOpen={!!bankToDelete}
          title="Delete Bank Account?"
          message={`Are you sure you want to delete ${bankToDelete.bankName} (${bankToDelete.nickname})? All associated transaction records will be removed and Net Available Capital will be recalculated.`}
          confirmLabel="Delete Account"
          isDestructive={true}
          onConfirm={() => {
            deleteBankAccount(bankToDelete.id);
            setBankToDelete(null);
          }}
          onCancel={() => setBankToDelete(null)}
        />
      )}
    </motion.div>
  );
};
