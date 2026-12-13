import React, { useMemo, type CSSProperties } from 'react';
import { Sparkles } from 'lucide-react';
import { useTransactions } from '@/context/TransactionContext';
import { useTheme } from '@/context/ThemeContext';
import { maskCurrency } from '@/utils/formatters';
import {
  WorkspaceBentoGrid,
  type BentoCardKey,
  type BentoFileItem,
} from '@/components/ui/workspace-bento-grid';

interface GalaxyTelemetryBentoProps {
  onNavigate: (tab: string) => void;
  selectedDateFilter: string | null;
  onSelectDateFilter: (isoDate: string | null) => void;
}

export const GalaxyTelemetryBento: React.FC<GalaxyTelemetryBentoProps> = ({
  onNavigate,
  selectedDateFilter,
  onSelectDateFilter,
}) => {
  const {
    transactions,
    bankStatsList,
    setSelectedTransaction,
    isMasked,
    settings,
  } = useTransactions();
  const { theme } = useTheme();
  const isDark = theme === 'dark' || theme === 'galaxy';

  const symbol = settings?.currency?.symbol || '₹';

  const ledgerMarqueeItems: BentoFileItem[] = useMemo(() => {
    if (!transactions.length) {
      if (bankStatsList.length > 0) {
        return bankStatsList.map((bs) => ({
          id: `bank:${bs.bank.id}`,
          name: `${bs.bank.bankName} • ${isMasked ? maskCurrency(settings?.currency) : `${symbol}${Number(bs.currentBalance).toLocaleString('en-IN')}`}`,
          body: `${bs.bank.accountType} vault synced (${bs.transactionCount} transactions).`,
          meta: bs.bank.nickname,
        }));
      }
      return [
        {
          name: 'SBI Savings',
          body: 'Primary bank vault synced with atomic ledger protection.',
        },
        {
          name: 'Cash Wallet',
          body: 'Physical cash reserves isolated from UPI and bank transfers.',
        },
        {
          name: 'Net Capital',
          body: 'Real-time solvency telemetry across all connected accounts.',
        },
      ];
    }

    return transactions.slice(0, 18).map((tx) => {
      const amountDisplay = isMasked
        ? maskCurrency(settings?.currency)
        : `${symbol}${Number(tx.amount).toLocaleString('en-IN')}`;
      const flowLabel =
        tx.type === 'INCOME' ? 'Inflow' : tx.type === 'TRANSFER' ? 'Transfer' : 'Outflow';
      const detail = tx.description || tx.merchant || 'Verified ledger entry';
      return {
        id: tx.id,
        name: `${tx.category} • ${amountDisplay}`,
        body: `${flowLabel} via ${tx.paymentMethod || 'Account'} — ${detail}`,
        meta: `${tx.date?.slice(0, 10) || ''} ${tx.account || ''}`.trim(),
      };
    });
  }, [transactions, bankStatsList, isMasked, settings?.currency, symbol]);

  const highlightedDates = useMemo(() => {
    const dates = new Set<string>();
    transactions.forEach((tx) => {
      if (tx.date) dates.add(tx.date.slice(0, 10));
    });
    return dates;
  }, [transactions]);

  const themeVars = useMemo<CSSProperties>(() => {
    if (isDark) {
      return {
        '--wbg-card-bg': '#10221E',
        '--wbg-card-border': 'rgba(137, 215, 183, 0.18)',
        '--wbg-fg': '#FFF4E1',
        '--wbg-muted': 'rgba(137, 215, 183, 0.72)',
        '--wbg-icon': '#89D7B7',
        '--wbg-surface-bg': 'rgba(26, 49, 44, 0.75)',
        '--wbg-surface-border': 'rgba(137, 215, 183, 0.16)',
        '--wbg-selected-bg': '#89D7B7',
        '--wbg-selected-fg': '#0D221E',
      } as CSSProperties;
    }
    return {
      '--wbg-card-bg': '#FFFFFF',
      '--wbg-card-border': 'rgba(40, 122, 116, 0.18)',
      '--wbg-fg': '#133834',
      '--wbg-muted': '#3D6660',
      '--wbg-icon': '#287A74',
      '--wbg-surface-bg': 'rgba(244, 248, 246, 0.92)',
      '--wbg-surface-border': 'rgba(40, 122, 116, 0.16)',
      '--wbg-selected-bg': '#287A74',
      '--wbg-selected-fg': '#FFFFFF',
    } as CSSProperties;
  }, [isDark]);

  const handleFileSelect = (item: BentoFileItem) => {
    if (item.id && !item.id.startsWith('bank:')) {
      const matched = transactions.find((t) => t.id === item.id);
      if (matched) {
        setSelectedTransaction(matched);
        return;
      }
    }
    if (item.id?.startsWith('bank:')) {
      onNavigate('banks');
      return;
    }
    onNavigate('transactions');
  };

  const handleDateSelect = (_date: Date, isoDate: string) => {
    if (selectedDateFilter === isoDate) {
      onSelectDateFilter(null);
    } else {
      onSelectDateFilter(isoDate);
    }
  };

  const handleCardAction = (cardKey: BentoCardKey) => {
    switch (cardKey) {
      case 'marquee':
        onNavigate('banks');
        break;
      case 'search':
        onNavigate('transactions');
        break;
      case 'globe': {
        const galaxyEl = document.getElementById('financial-galaxy-section');
        if (galaxyEl) {
          galaxyEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          onNavigate('banks');
        }
        break;
      }
      case 'calendar':
        onNavigate('reports');
        break;
    }
  };

  return (
    <section aria-label="Telemetry Overview" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-black text-[var(--text-headings)] tracking-tight flex items-center gap-2">
            <Sparkles className="text-[var(--accent-primary)]" size={20} />
            <span>Telemetry Overview</span>
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Interactive wealth bento — live ledger stream, instant search, 3D telemetry globe, and date filter
          </p>
        </div>

        {selectedDateFilter && (
          <button
            type="button"
            onClick={() => onSelectDateFilter(null)}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-mono font-bold bg-[var(--row-hover-bg)] text-[var(--accent-primary)] border border-[var(--card-border)] hover:opacity-85 transition cursor-pointer"
          >
            <span>Feed Date: {selectedDateFilter}</span>
            <span aria-hidden="true">×</span>
          </button>
        )}
      </div>

      <div style={themeVars}>
        <WorkspaceBentoGrid
          theme="auto"
          files={ledgerMarqueeItems}
          selectedDate={selectedDateFilter}
          highlightedDates={highlightedDates}
          onFileSelect={handleFileSelect}
          onDateSelect={handleDateSelect}
          onCardAction={handleCardAction}
          cardsMeta={{
            marquee: {
              title: 'Vault & Ledger Stream',
              description: 'Scrolling feed of verified inflows, outflows, and connected bank vaults.',
              actionLabel: 'Open Vaults',
            },
            search: {
              title: 'Full Text Ledger Search',
              description: 'Instantly find any transaction by category, payment method, or note.',
              actionLabel: 'Transactions Log',
            },
            globe: {
              title: '3D Capital Orbit Telemetry',
              description: 'Drag to explore spatial wealth nodes across your multi-vault ecosystem.',
              actionLabel: '3D Galaxy Orbit',
            },
            calendar: {
              title: 'Calendar Feed Filter',
              description: 'Pick any date to filter the dashboard transaction stream below.',
              actionLabel: 'Monthly Analytics',
            },
          }}
        />
      </div>
    </section>
  );
};

export default GalaxyTelemetryBento;
