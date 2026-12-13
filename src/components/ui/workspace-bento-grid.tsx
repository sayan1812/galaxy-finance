import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  FileText,
  Globe,
  Layers,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface BentoFileItem {
  id?: string;
  name: string;
  body: string;
  meta?: string;
}

export type BentoCardKey = 'marquee' | 'search' | 'globe' | 'calendar';

export interface BentoCardMeta {
  title?: string;
  description?: string;
  actionLabel?: string;
}

export interface WorkspaceBentoGridProps {
  files?: BentoFileItem[];
  theme?: 'auto' | 'light' | 'dark';
  selectedDate?: Date | string | null;
  highlightedDates?: Set<string> | string[];
  onFileSelect?: (item: BentoFileItem, index: number) => void;
  onDateSelect?: (date: Date, isoDate: string) => void;
  onCardAction?: (cardKey: BentoCardKey) => void;
  cardsMeta?: Partial<Record<BentoCardKey, BentoCardMeta>>;
  searchPlaceholder?: string;
  className?: string;
}

const DEFAULT_FILES: BentoFileItem[] = [
  {
    name: 'bitcoin.pdf',
    body: 'Bitcoin is a cryptocurrency invented in 2008 by an unknown person or group of people using the name Satoshi Nakamoto.',
  },
  {
    name: 'finances.xlsx',
    body: 'A spreadsheet or worksheet is a file made of rows and columns that help sort data, arrange data easily, and calculate numerical data.',
  },
  {
    name: 'logo.svg',
    body: 'Scalable Vector Graphics is an Extensible Markup Language-based vector image format for two-dimensional graphics.',
  },
  {
    name: 'keys.gpg',
    body: 'GPG keys are used to encrypt and sign your data and communications.',
  },
  {
    name: 'seed.txt',
    body: 'A seed phrase, seed recovery phrase or backup seed phrase is a list of words which store all the information needed to recover Bitcoin funds on-chain.',
  },
];

const WBG_STYLE = `
.wbg-root {
  --wbg-card-bg: #ffffff;
  --wbg-card-border: rgba(15, 23, 42, 0.1);
  --wbg-fg: #0f172a;
  --wbg-muted: #64748b;
  --wbg-icon: #0f766e;
  --wbg-surface-bg: rgba(241, 245, 249, 0.85);
  --wbg-surface-border: rgba(15, 23, 42, 0.08);
  --wbg-selected-bg: #0f172a;
  --wbg-selected-fg: #ffffff;
}
.wbg-root.wbg-dark {
  --wbg-card-bg: #111315;
  --wbg-card-border: rgba(255, 255, 255, 0.1);
  --wbg-fg: #f8fafc;
  --wbg-muted: #94a3b8;
  --wbg-icon: #34d399;
  --wbg-surface-bg: rgba(24, 27, 32, 0.85);
  --wbg-surface-border: rgba(255, 255, 255, 0.08);
  --wbg-selected-bg: #f8fafc;
  --wbg-selected-fg: #0f172a;
}
@keyframes wbg-marquee {
  0% { transform: translate3d(0, 0, 0); }
  100% { transform: translate3d(-50%, 0, 0); }
}
.wbg-marquee-track {
  display: flex;
  width: max-content;
  animation: wbg-marquee 26s linear infinite;
  will-change: transform;
}
.wbg-marquee-wrap:hover .wbg-marquee-track {
  animation-play-state: paused;
}
.wbg-marquee-paused .wbg-marquee-track {
  animation: none;
}
`;

function resolveDocumentDark(): boolean {
  if (typeof document === 'undefined') return false;
  const el = document.documentElement;
  const dataTheme = el.getAttribute('data-theme');
  return (
    el.classList.contains('dark') ||
    el.classList.contains('galaxy') ||
    dataTheme === 'dark' ||
    dataTheme === 'galaxy'
  );
}

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function normalizeSelectedIso(selected?: Date | string | null): string | null {
  if (!selected) return null;
  if (typeof selected === 'string') return selected.slice(0, 10);
  if (selected instanceof Date && !Number.isNaN(selected.getTime())) {
    return toIsoDate(selected);
  }
  return null;
}

/* ------------------------------------------------------------------ DottedGlobe */

interface DottedGlobeProps {
  className?: string;
}

interface SpherePoint {
  x: number;
  y: number;
  z: number;
  accent: boolean;
}

export const DottedGlobe: React.FC<DottedGlobeProps> = ({ className }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();

  const points = useMemo<SpherePoint[]>(() => {
    const count = 260;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const list: SpherePoint[] = [];
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const radius = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      list.push({
        x: Math.cos(theta) * radius,
        y,
        z: Math.sin(theta) * radius,
        accent: i % 11 === 0,
      });
    }
    return list;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = container.clientWidth || 320;
    let height = container.clientHeight || 220;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      if (!container || !canvas) return;
      width = Math.max(180, container.clientWidth);
      height = Math.max(150, container.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let rotY = 0.6;
    let rotX = 0.25;
    let velY = 0;
    let velX = 0;
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      velX = 0;
      velY = 0;
      canvas.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      velY = dx * 0.008;
      velX = dy * 0.006;
      rotY += velY;
      rotX = Math.max(-1.1, Math.min(1.1, rotX + velX));
    };

    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      canvas.releasePointerCapture?.(e.pointerId);
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);

    const render = () => {
      if (!isDragging) {
        rotY += velY;
        rotX = Math.max(-1.1, Math.min(1.1, rotX + velX));
        velY *= 0.93;
        velX *= 0.93;
        if (!reduceMotion && Math.abs(velY) < 0.001) {
          rotY += 0.004;
        }
      }

      const styles = getComputedStyle(container);
      const iconColor = styles.getPropertyValue('--wbg-icon').trim() || '#89D7B7';
      const mutedColor = styles.getPropertyValue('--wbg-muted').trim() || '#64748b';
      const borderColor = styles.getPropertyValue('--wbg-surface-border').trim() || 'rgba(137,215,183,0.16)';

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const globeRadius = Math.min(width, height) * 0.39;

      // Subtle wireframe meridian ring
      ctx.beginPath();
      ctx.arc(cx, cy, globeRadius, 0, Math.PI * 2);
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 1;
      ctx.stroke();

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const projected = points.map((p) => {
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.z * cosY + p.x * sinY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + p.y * sinX;
        return {
          sx: cx + x1 * globeRadius,
          sy: cy + y2 * globeRadius,
          z: z2,
          accent: p.accent,
        };
      });

      projected.sort((a, b) => a.z - b.z);

      for (const pt of projected) {
        const depth = (pt.z + 1) / 2; // 0 (back) -> 1 (front)
        const alpha = 0.14 + depth * 0.86;
        const dotSize = (pt.accent ? 2.6 : 1.5) * (0.65 + depth * 0.6);

        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.accent && depth > 0.45 ? iconColor : mutedColor;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, dotSize, 0, Math.PI * 2);
        ctx.fill();

        if (pt.accent && depth > 0.72) {
          ctx.globalAlpha = 0.28;
          ctx.beginPath();
          ctx.arc(pt.sx, pt.sy, dotSize * 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
    };
  }, [points, reduceMotion]);

  return (
    <div ref={containerRef} className={cn('relative w-full h-full min-h-[190px] select-none', className)}>
      <canvas
        ref={canvasRef}
        className="block w-full h-full touch-none cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D telemetry globe"
      />
      <div
        className="pointer-events-none absolute bottom-2 right-2 rounded-full px-2.5 py-0.5 text-[10px] font-medium backdrop-blur-sm"
        style={{
          backgroundColor: 'var(--wbg-surface-bg)',
          border: '1px solid var(--wbg-surface-border)',
          color: 'var(--wbg-muted)',
        }}
      >
        Drag to orbit
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ MiniCalendar */

interface MiniCalendarProps {
  selectedDate?: Date | string | null;
  highlightedDates?: Set<string> | string[];
  onDateSelect?: (date: Date, isoDate: string) => void;
  className?: string;
}

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

export const MiniCalendar: React.FC<MiniCalendarProps> = ({
  selectedDate,
  highlightedDates,
  onDateSelect,
  className,
}) => {
  const selectedIso = normalizeSelectedIso(selectedDate);
  const [todayIso] = useState(() => toIsoDate(new Date()));

  const [viewMonth, setViewMonth] = useState<Date>(() => {
    if (selectedIso) {
      const [y, m] = selectedIso.split('-').map(Number);
      if (y && m) return new Date(y, m - 1, 1);
    }
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const highlightSet = useMemo(() => {
    if (!highlightedDates) return new Set<string>();
    return highlightedDates instanceof Set ? highlightedDates : new Set(highlightedDates);
  }, [highlightedDates]);

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();

  const days = useMemo(() => {
    const first = new Date(year, month, 1);
    const offset = (first.getDay() + 6) % 7; // Monday start
    const totalDays = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ date: Date; iso: string; inMonth: boolean }> = [];

    for (let i = offset - 1; i >= 0; i--) {
      const d = new Date(year, month, -i);
      cells.push({ date: d, iso: toIsoDate(d), inMonth: false });
    }
    for (let day = 1; day <= totalDays; day++) {
      const d = new Date(year, month, day);
      cells.push({ date: d, iso: toIsoDate(d), inMonth: true });
    }
    const remainder = cells.length % 7;
    if (remainder !== 0) {
      const needed = 7 - remainder;
      for (let day = 1; day <= needed; day++) {
        const d = new Date(year, month + 1, day);
        cells.push({ date: d, iso: toIsoDate(d), inMonth: false });
      }
    }
    return cells;
  }, [year, month]);

  const monthLabel = viewMonth.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

  return (
    <div
      className={cn('rounded-2xl p-3 select-none', className)}
      style={{
        backgroundColor: 'var(--wbg-surface-bg)',
        border: '1px solid var(--wbg-surface-border)',
      }}
    >
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setViewMonth(new Date(year, month - 1, 1))}
          className="flex h-6 w-6 items-center justify-center rounded-lg transition hover:opacity-80 cursor-pointer"
          style={{ color: 'var(--wbg-muted)' }}
          aria-label="Previous month"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
        <span className="text-xs font-bold tracking-tight" style={{ color: 'var(--wbg-fg)' }}>
          {monthLabel}
        </span>
        <button
          type="button"
          onClick={() => setViewMonth(new Date(year, month + 1, 1))}
          className="flex h-6 w-6 items-center justify-center rounded-lg transition hover:opacity-80 cursor-pointer"
          style={{ color: 'var(--wbg-muted)' }}
          aria-label="Next month"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center mb-1">
        {WEEKDAYS.map((w) => (
          <span key={w} className="text-[10px] font-semibold" style={{ color: 'var(--wbg-muted)' }}>
            {w}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {days.map((cell) => {
          const isSelected = selectedIso === cell.iso;
          const isToday = todayIso === cell.iso;
          const hasActivity = highlightSet.has(cell.iso);

          return (
            <button
              key={cell.iso}
              type="button"
              onClick={() => onDateSelect?.(cell.date, cell.iso)}
              className={cn(
                'relative flex h-7 w-full items-center justify-center rounded-lg text-[11px] font-semibold transition cursor-pointer',
                !cell.inMonth && 'opacity-35',
                !isSelected && 'hover:opacity-80'
              )}
              style={{
                backgroundColor: isSelected ? 'var(--wbg-selected-bg)' : 'transparent',
                color: isSelected ? 'var(--wbg-selected-fg)' : 'var(--wbg-fg)',
                boxShadow:
                  isToday && !isSelected ? 'inset 0 0 0 1px var(--wbg-icon)' : undefined,
              }}
              aria-pressed={isSelected}
              aria-label={cell.iso}
            >
              <span>{cell.date.getDate()}</span>
              {hasActivity && !isSelected && (
                <span
                  className="absolute bottom-0.5 h-1 w-1 rounded-full"
                  style={{ backgroundColor: 'var(--wbg-icon)' }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ WorkspaceBentoGrid */

export const WorkspaceBentoGrid: React.FC<WorkspaceBentoGridProps> = ({
  files = DEFAULT_FILES,
  theme = 'auto',
  selectedDate,
  highlightedDates,
  onFileSelect,
  onDateSelect,
  onCardAction,
  cardsMeta,
  searchPlaceholder = 'Search transactions, categories, or vaults...',
  className,
}) => {
  const reduceMotion = useReducedMotion();
  const [searchQuery, setSearchQuery] = useState('');
  const [docDark, setDocDark] = useState<boolean>(resolveDocumentDark);

  useEffect(() => {
    if (theme !== 'auto' || typeof document === 'undefined') return;
    const sync = () => setDocDark(resolveDocumentDark());
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });
    return () => observer.disconnect();
  }, [theme]);

  const isDark = theme === 'dark' ? true : theme === 'light' ? false : docDark;

  const marqueeFiles = useMemo(() => (files.length ? files : DEFAULT_FILES), [files]);

  const filteredFiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return marqueeFiles.slice(0, 5);
    return marqueeFiles.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.body.toLowerCase().includes(q) ||
        (f.meta && f.meta.toLowerCase().includes(q))
    );
  }, [marqueeFiles, searchQuery]);

  const handleSelectItem = useCallback(
    (item: BentoFileItem, idx: number) => {
      onFileSelect?.(item, idx);
    },
    [onFileSelect]
  );

  const meta = {
    marquee: {
      title: cardsMeta?.marquee?.title ?? 'Live Ledger Stream',
      description:
        cardsMeta?.marquee?.description ??
        'Real-time encrypted stream of your latest verified entries & vaults.',
      actionLabel: cardsMeta?.marquee?.actionLabel ?? 'Learn more',
    },
    search: {
      title: cardsMeta?.search?.title ?? 'Instant Ledger Search',
      description:
        cardsMeta?.search?.description ??
        'Filter across categories, payment rails, amounts, and notes in milliseconds.',
      actionLabel: cardsMeta?.search?.actionLabel ?? 'Learn more',
    },
    globe: {
      title: cardsMeta?.globe?.title ?? '3D Wealth Telemetry',
      description:
        cardsMeta?.globe?.description ??
        'Interactive orbital spatial view of connected vaults and capital flows.',
      actionLabel: cardsMeta?.globe?.actionLabel ?? 'Learn more',
    },
    calendar: {
      title: cardsMeta?.calendar?.title ?? 'Date Feed Filter',
      description:
        cardsMeta?.calendar?.description ??
        'Select any date to filter your live dashboard transaction stream.',
      actionLabel: cardsMeta?.calendar?.actionLabel ?? 'Learn more',
    },
  };

  return (
    <div className={cn('wbg-root w-full', isDark && 'wbg-dark', className)}>
      <style>{WBG_STYLE}</style>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Card 1: Marquee (col-span-1) */}
        <motion.div
          whileHover={reduceMotion ? undefined : { y: -2 }}
          className="group relative flex flex-col justify-between overflow-hidden rounded-3xl p-5 md:col-span-1 transition-shadow"
          style={{
            backgroundColor: 'var(--wbg-card-bg)',
            border: '1px solid var(--wbg-card-border)',
            color: 'var(--wbg-fg)',
          }}
        >
          <div
            className={cn(
              'wbg-marquee-wrap relative -mx-5 mb-4 overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]',
              reduceMotion && 'wbg-marquee-paused'
            )}
          >
            <div className="wbg-marquee-track gap-3 px-4">
              {[...marqueeFiles, ...marqueeFiles].map((item, idx) => (
                <button
                  key={`${item.id || item.name}-${idx}`}
                  type="button"
                  onClick={() => handleSelectItem(item, idx % marqueeFiles.length)}
                  className="w-44 shrink-0 rounded-2xl p-3 text-left transition hover:scale-[1.02] cursor-pointer"
                  style={{
                    backgroundColor: 'var(--wbg-surface-bg)',
                    border: '1px solid var(--wbg-surface-border)',
                  }}
                >
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <FileText className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--wbg-icon)' }} />
                    <span className="truncate text-xs font-bold" style={{ color: 'var(--wbg-fg)' }}>
                      {item.name}
                    </span>
                  </div>
                  <p className="line-clamp-2 text-[11px] leading-relaxed" style={{ color: 'var(--wbg-muted)' }}>
                    {item.body}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 pt-2">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 shrink-0" style={{ color: 'var(--wbg-icon)' }} />
              <h3 className="text-sm font-black tracking-tight" style={{ color: 'var(--wbg-fg)' }}>
                {meta.marquee.title}
              </h3>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--wbg-muted)' }}>
              {meta.marquee.description}
            </p>
            <button
              type="button"
              onClick={() => onCardAction?.('marquee')}
              className="mt-2 inline-flex items-center gap-1 text-xs font-bold transition group-hover:translate-x-0.5 cursor-pointer"
              style={{ color: 'var(--wbg-icon)' }}
            >
              <span>{meta.marquee.actionLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>

        {/* Card 2: Full Text Search (col-span-2) */}
        <motion.div
          whileHover={reduceMotion ? undefined : { y: -2 }}
          className="group relative flex flex-col justify-between overflow-hidden rounded-3xl p-5 md:col-span-2 transition-shadow"
          style={{
            backgroundColor: 'var(--wbg-card-bg)',
            border: '1px solid var(--wbg-card-border)',
            color: 'var(--wbg-fg)',
          }}
        >
          <div
            className="mb-4 rounded-2xl p-3"
            style={{
              backgroundColor: 'var(--wbg-surface-bg)',
              border: '1px solid var(--wbg-surface-border)',
            }}
          >
            <div
              className="flex items-center gap-2 rounded-xl px-3 py-2 mb-2.5"
              style={{
                backgroundColor: 'var(--wbg-card-bg)',
                border: '1px solid var(--wbg-card-border)',
              }}
            >
              <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--wbg-icon)' }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full bg-transparent text-xs font-medium outline-none placeholder:opacity-60"
                style={{ color: 'var(--wbg-fg)' }}
                aria-label="Search ledger entries"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="rounded-md p-0.5 transition hover:opacity-80 cursor-pointer"
                  style={{ color: 'var(--wbg-muted)' }}
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="space-y-1.5 max-h-[126px] overflow-y-auto pr-0.5">
              {filteredFiles.length === 0 ? (
                <div className="py-5 text-center text-xs" style={{ color: 'var(--wbg-muted)' }}>
                  No matching entries found for "{searchQuery}".
                </div>
              ) : (
                filteredFiles.slice(0, 4).map((item, idx) => (
                  <button
                    key={`${item.id || item.name}-res-${idx}`}
                    type="button"
                    onClick={() => handleSelectItem(item, idx)}
                    className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition hover:opacity-90 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--wbg-card-bg)',
                      border: '1px solid var(--wbg-surface-border)',
                    }}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-bold" style={{ color: 'var(--wbg-fg)' }}>
                        {item.name}
                      </div>
                      <div className="truncate text-[11px]" style={{ color: 'var(--wbg-muted)' }}>
                        {item.body}
                      </div>
                    </div>
                    <Sparkles className="h-3.5 w-3.5 shrink-0 opacity-70" style={{ color: 'var(--wbg-icon)' }} />
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--wbg-icon)' }} />
              <h3 className="text-sm font-black tracking-tight" style={{ color: 'var(--wbg-fg)' }}>
                {meta.search.title}
              </h3>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--wbg-muted)' }}>
              {meta.search.description}
            </p>
            <button
              type="button"
              onClick={() => onCardAction?.('search')}
              className="mt-2 inline-flex items-center gap-1 text-xs font-bold transition group-hover:translate-x-0.5 cursor-pointer"
              style={{ color: 'var(--wbg-icon)' }}
            >
              <span>{meta.search.actionLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>

        {/* Card 3: DottedGlobe (col-span-2) */}
        <motion.div
          whileHover={reduceMotion ? undefined : { y: -2 }}
          className="group relative flex flex-col justify-between overflow-hidden rounded-3xl p-5 md:col-span-2 transition-shadow"
          style={{
            backgroundColor: 'var(--wbg-card-bg)',
            border: '1px solid var(--wbg-card-border)',
            color: 'var(--wbg-fg)',
          }}
        >
          <div
            className="mb-4 h-52 w-full overflow-hidden rounded-2xl"
            style={{
              backgroundColor: 'var(--wbg-surface-bg)',
              border: '1px solid var(--wbg-surface-border)',
            }}
          >
            <DottedGlobe />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 shrink-0" style={{ color: 'var(--wbg-icon)' }} />
              <h3 className="text-sm font-black tracking-tight" style={{ color: 'var(--wbg-fg)' }}>
                {meta.globe.title}
              </h3>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--wbg-muted)' }}>
              {meta.globe.description}
            </p>
            <button
              type="button"
              onClick={() => onCardAction?.('globe')}
              className="mt-2 inline-flex items-center gap-1 text-xs font-bold transition group-hover:translate-x-0.5 cursor-pointer"
              style={{ color: 'var(--wbg-icon)' }}
            >
              <span>{meta.globe.actionLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>

        {/* Card 4: MiniCalendar (col-span-1) */}
        <motion.div
          whileHover={reduceMotion ? undefined : { y: -2 }}
          className="group relative flex flex-col justify-between overflow-hidden rounded-3xl p-5 md:col-span-1 transition-shadow"
          style={{
            backgroundColor: 'var(--wbg-card-bg)',
            border: '1px solid var(--wbg-card-border)',
            color: 'var(--wbg-fg)',
          }}
        >
          <MiniCalendar
            selectedDate={selectedDate}
            highlightedDates={highlightedDates}
            onDateSelect={onDateSelect}
            className="mb-4"
          />

          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 shrink-0" style={{ color: 'var(--wbg-icon)' }} />
              <h3 className="text-sm font-black tracking-tight" style={{ color: 'var(--wbg-fg)' }}>
                {meta.calendar.title}
              </h3>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--wbg-muted)' }}>
              {meta.calendar.description}
            </p>
            <button
              type="button"
              onClick={() => onCardAction?.('calendar')}
              className="mt-2 inline-flex items-center gap-1 text-xs font-bold transition group-hover:translate-x-0.5 cursor-pointer"
              style={{ color: 'var(--wbg-icon)' }}
            >
              <span>{meta.calendar.actionLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default WorkspaceBentoGrid;
