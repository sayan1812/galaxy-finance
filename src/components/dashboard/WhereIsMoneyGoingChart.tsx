import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Cell 
} from 'recharts';
import { 
  TrendingDown
} from 'lucide-react';
import { useTransactions } from '../../context/TransactionContext';
import { useTheme } from '../../context/ThemeContext';
import { formatCurrency } from '../../utils/formatters';
import type { PaymentMethod } from '../../types';
import { CustomChartTooltip } from './CustomChartTooltip';
import { FERNLY_EASE_OUT } from '../../utils/motionPresets';

export const WhereIsMoneyGoingChart: React.FC = () => {
  const { transactions, settings } = useTransactions();
  const { theme } = useTheme();
  const isDark = theme === 'dark' || theme === 'galaxy';
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Aggregate spending by payment method across all expense transactions
  const data = React.useMemo(() => {
    const expenses = transactions.filter((t) => t.type === 'EXPENSE');
    const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0);

    const darkColors: Record<PaymentMethod, string> = {
      UPI: '#9BE8C0',
      DEBIT_CARD: '#70B7FF',
      CREDIT_CARD: '#FF747E',
      CASH: '#F0B978',
      BANK_TRANSFER: '#B69CFF',
      OTHER: '#718093',
    };

    const lightColors: Record<PaymentMethod, string> = {
      UPI: '#108A5C',
      DEBIT_CARD: '#2B72D6',
      CREDIT_CARD: '#D93E4A',
      CASH: '#C97A1E',
      BANK_TRANSFER: '#7C5CE6',
      OTHER: '#64748B',
    };

    const colorMap = isDark ? darkColors : lightColors;

    const methods: { method: PaymentMethod; label: string }[] = [
      { method: 'UPI', label: 'UPI / QR' },
      { method: 'DEBIT_CARD', label: 'Debit Card' },
      { method: 'CREDIT_CARD', label: 'Credit Card' },
      { method: 'CASH', label: 'Cash Reserve' },
      { method: 'BANK_TRANSFER', label: 'Bank Transfer' },
      { method: 'OTHER', label: 'Other Methods' },
    ];

    return methods.map((m) => {
      const amount = expenses
        .filter((t) => t.paymentMethod === m.method)
        .reduce((sum, t) => sum + t.amount, 0);
      const percentage = totalExpense > 0 ? (amount / totalExpense) * 100 : 0;

      return {
        name: m.label,
        method: m.method,
        amount,
        percentage: Math.round(percentage * 10) / 10,
        share: Math.round(percentage * 10) / 10,
        color: colorMap[m.method],
      };
    }).sort((a, b) => b.amount - a.amount);
  }, [transactions, isDark]);

  const totalSpent = React.useMemo(() => {
    return data.reduce((s, d) => s + d.amount, 0);
  }, [data]);

  const tickColor = isDark ? '#A6B2BF' : '#475569';
  const axisColor = isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(17, 27, 38, 0.14)';

  return (
    <div className="fin-card p-6 sm:p-7 rounded-3xl text-left flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[var(--divider)]">
        <div>
          <h3 className="text-base font-black tracking-tight text-[var(--text-headings)] flex items-center gap-2">
            <TrendingDown size={18} className="text-[var(--accent-primary)]" />
            <span>Outflow Channel Distribution</span>
          </h3>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Spending distribution across payment channels
          </p>
        </div>

        <div className="text-right">
          <span className="text-[10px] uppercase font-mono font-bold text-[var(--text-secondary)] block">
            Total Analyzed
          </span>
          <span className="text-sm font-black font-mono text-[var(--text-primary)]">
            {formatCurrency(totalSpent, settings.currency)}
          </span>
        </div>
      </div>

      {/* Progress Bars / Breakdown Grid with Soft Row Highlight & Glow */}
      <div className="space-y-2 my-5">
        {data.map((item, idx) => (
          <div 
            key={item.method} 
            onMouseEnter={() => setHoveredIndex(idx)}
            onMouseLeave={() => setHoveredIndex(null)}
            className="p-2 rounded-xl transition-all duration-200 group cursor-default"
            style={{
              backgroundColor: hoveredIndex === idx ? (isDark ? 'rgba(137, 215, 183, 0.12)' : 'rgba(174, 238, 211, 0.25)') : 'transparent',
            }}
          >
            <div className="flex items-center justify-between text-xs mb-1.5">
              <div className="flex items-center gap-2">
                <span 
                  className="w-2.5 h-2.5 rounded-full transition-transform duration-200 group-hover:scale-125" 
                  style={{ backgroundColor: item.color }} 
                />
                <span className="font-bold text-[var(--text-primary)] dark:text-[#FFF4E1]">{item.name}</span>
              </div>

              <div className="flex items-center gap-2 font-mono">
                <span className="font-black text-[var(--text-headings)] dark:text-[#89D7B7]">
                  {formatCurrency(item.amount, settings.currency)}
                </span>
                <span className="text-[11px] text-[var(--text-secondary)] dark:text-[#FFF4E1]/70 w-10 text-right">
                  {item.percentage}%
                </span>
              </div>
            </div>

            {/* Glowing Bar with scroll-triggered scaleX draw */}
            <div className="w-full h-2 rounded-full bg-[var(--card-bg)] border border-[var(--card-border)] overflow-hidden p-0.5">
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: Math.max(item.amount > 0 ? 0.03 : 0, item.percentage / 100) }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.72, delay: idx * 0.05, ease: FERNLY_EASE_OUT }}
                className="h-full w-full origin-left rounded-full"
                style={{
                  backgroundColor: item.color,
                  boxShadow: hoveredIndex === idx ? (isDark ? '0 0 10px rgba(155, 232, 192, 0.45)' : '0 0 10px rgba(16, 138, 92, 0.35)') : 'none',
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Mini Bar Chart with Clean Tooltip (No cursor box collision) */}
      <div className="h-36 w-full pt-2 chart-container-fluid">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
            <XAxis 
              dataKey="name" 
              stroke={tickColor} 
              fontSize={10} 
              tickLine={false} 
              axisLine={{ stroke: axisColor }} 
            />
            <YAxis 
              stroke={tickColor} 
              fontSize={10} 
              tickLine={false} 
              axisLine={false} 
              tickFormatter={(v) => `₹${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`}
            />
            <Tooltip
              cursor={false}
              offset={16}
              wrapperStyle={{ zIndex: 50, pointerEvents: 'none' }}
              content={<CustomChartTooltip currency={settings.currency} type="channel" />}
            />
            <Bar 
              dataKey="amount" 
              radius={[4, 4, 0, 0]}
              maxBarSize={32}
              isAnimationActive={true}
              animationDuration={500}
            >
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.amount > 0 ? entry.color : (isDark ? 'rgba(137, 215, 183, 0.2)' : 'rgba(40, 122, 116, 0.15)')} 
                  className="transition-all duration-200 hover:brightness-110 cursor-pointer"
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export const OutflowChannelDistribution = WhereIsMoneyGoingChart;
