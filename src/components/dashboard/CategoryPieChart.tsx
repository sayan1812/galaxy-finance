import React, { useMemo } from 'react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip 
} from 'recharts';
import { useTransactions } from '../../context/TransactionContext';
import { useTheme } from '../../context/ThemeContext';
import { formatCurrency } from '../../utils/formatters';
import { isSameMonth } from '../../utils/dateUtils';

const DARK_JADE_PIE_PALETTE = [
  '#9BE8C0', // Mint Primary
  '#70B7FF', // Azure Info
  '#B69CFF', // Analytics Violet
  '#F0B978', // Warning Amber
  '#FF747E', // Outflow Coral
  '#55A9A0', // Spruce Teal
  '#F4F7FA', // Crisp Ice
];

const LIGHT_JADE_PIE_PALETTE = [
  '#108A5C',
  '#2B72D6',
  '#7C5CE6',
  '#C97A1E',
  '#D93E4A',
  '#55A9A0',
  '#0B1119',
];

export const CategoryPieChart: React.FC = () => {
  const { transactions, categories, settings } = useTransactions();
  const { theme } = useTheme();
  const isDark = theme === 'dark' || theme === 'galaxy';

  const piePalette = isDark ? DARK_JADE_PIE_PALETTE : LIGHT_JADE_PIE_PALETTE;

  const { categoryData, totalExpense } = useMemo(() => {
    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = now.getMonth();

    // Current month expenses (timezone-safe)
    const monthExpenses = transactions.filter((t) => {
      if (t.type !== 'EXPENSE') return false;
      return isSameMonth(t.date, curYear, curMonth);
    });

    const total = monthExpenses.reduce((sum, t) => sum + t.amount, 0);

    const map: { [cat: string]: number } = {};
    monthExpenses.forEach((t) => {
      map[t.category] = (map[t.category] || 0) + t.amount;
    });

    const sorted = Object.entries(map)
      .map(([name, value], index) => {
        const catObj = categories.find((c) => c.name.toLowerCase() === name.toLowerCase());
        const fallbackColor = piePalette[index % piePalette.length];
        return {
          name,
          value,
          color: catObj?.color || fallbackColor,
          percent: total > 0 ? (value / total) * 100 : 0,
        };
      })
      .sort((a, b) => b.value - a.value);

    return { categoryData: sorted, totalExpense: total };
  }, [transactions, categories, piePalette]);

  // Bi-modal tooltip styles
  const tooltipBg = isDark ? 'rgba(17, 27, 38, 0.95)' : 'rgba(255, 255, 255, 0.96)';
  const tooltipBorder = isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(17, 27, 38, 0.12)';
  const tooltipShadow = isDark ? '0 12px 32px -4px rgba(0, 0, 0, 0.65)' : '0 8px 24px -4px rgba(11, 17, 25, 0.12)';
  const tooltipText = isDark ? '#F4F7FA' : '#0B1119';
  const tooltipMuted = isDark ? '#A6B2BF' : '#475569';
  const strokeColor = isDark ? '#111B26' : '#FFFFFF';

  return (
    <div className="fin-card p-5 rounded-3xl flex flex-col justify-between">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h3 className="font-bold text-sm sm:text-base text-[var(--text-headings)]">
            Expense Breakdown & Category Distribution
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Total Monthly Expenses: <strong className="text-[var(--text-primary)] font-mono">{formatCurrency(totalExpense, settings.currency)}</strong>
          </p>
        </div>
      </div>

      {categoryData.length === 0 ? (
        <div className="h-64 flex flex-col items-center justify-center text-xs text-[var(--text-secondary)] gap-2">
          <span>No transactions recorded yet. Tap + to add your first entry</span>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-5 pt-2">
          {/* Donut Chart */}
          <div className="h-56 w-56 flex-shrink-0 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                  isAnimationActive={true}
                  animationDuration={600}
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke={strokeColor} strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip
                  offset={12}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div 
                          className="pointer-events-none select-none text-left"
                          style={{
                            backgroundColor: tooltipBg,
                            backdropFilter: 'blur(10px)',
                            WebkitBackdropFilter: 'blur(10px)',
                            border: `1px solid ${tooltipBorder}`,
                            borderRadius: '10px',
                            padding: '8px 12px',
                            boxShadow: tooltipShadow,
                            minWidth: '130px',
                          }}
                        >
                          <div 
                            className="font-semibold text-xs flex items-center gap-1.5 pb-1 border-b mb-1.5"
                            style={{ borderColor: tooltipBorder, color: tooltipText }}
                          >
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: data.color }} />
                            {data.name}
                          </div>
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-[11px]" style={{ color: tooltipMuted }}>Amount</span>
                            <span className="font-bold font-mono text-xs text-[var(--accent-outflow)] tabular-nums">
                              {formatCurrency(data.value, settings.currency)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-4 mt-0.5">
                            <span className="text-[11px]" style={{ color: tooltipMuted }}>Percentage</span>
                            <span className="text-[11px] font-mono tabular-nums font-bold" style={{ color: tooltipText }}>
                              {Math.round(data.percent)}%
                            </span>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Center Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[10px] text-[var(--text-secondary)] font-mono uppercase tracking-wider">Total Spent</span>
              <span className="text-xs font-black font-mono text-[var(--text-primary)] max-w-[80px] truncate text-center">
                {formatCurrency(totalExpense, settings.currency)}
              </span>
            </div>
          </div>

          {/* Categorized List below / beside chart */}
          <div className="flex-1 w-full space-y-2 max-h-56 overflow-y-auto pr-1">
            {categoryData.map((item) => (
              <div 
                key={item.name}
                className="flex items-center justify-between text-xs p-2 rounded-2xl bg-[var(--bg-subsurface)]/50 hover:bg-[var(--row-hover-bg)] border border-[var(--card-border)] transition"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span 
                    className="w-3 h-3 rounded-md flex-shrink-0 shadow-xs"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="font-semibold truncate text-[var(--text-primary)] dark:text-[#FFF4E1]">{item.name}</span>
                </div>
                <div className="flex items-center gap-2.5 font-mono">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-[#89D7B7] border border-emerald-200 dark:border-emerald-800/50">
                    {Math.round(item.percent)}%
                  </span>
                  <span className="font-bold text-[var(--text-headings)] dark:text-[#89D7B7]">{formatCurrency(item.value, settings.currency)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
