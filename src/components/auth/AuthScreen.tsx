import React, { useState, useMemo, useRef } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion, AnimatePresence } from 'framer-motion';
import {
  Mail,
  Lock,
  User as UserIcon,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  AlertCircle,
  KeyRound,
  CheckCircle2,
  TrendingUp,
  Landmark,
  Wallet,
  ShieldCheck,
  Sparkles,
  PieChart as PieChartIcon,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AuthCanvasBackground } from './AuthCanvasBackground';
import { SMOOTH_EASE, GALAXY_SPRING } from '../../utils/motionPresets';
import logoImg from '../../assets/logo.png';

interface AuthScreenProps {
  onSuccessfulAuth?: () => void;
}

const PREVIEW_BARS = [36, 48, 42, 62, 58, 76, 88];
const FLOATING_COINS = [
  { id: 'c1', top: '8%', left: '8%', delay: 0, size: 38 },
  { id: 'c2', top: '16%', right: '6%', delay: 0.7, size: 42 },
  { id: 'c3', bottom: '18%', left: '4%', delay: 1.3, size: 34 },
];

export const AuthScreen: React.FC<AuthScreenProps> = ({ onSuccessfulAuth }) => {
  const { login, register, loginWithGoogle, authState } = useAuth();
  const shouldReduceMotion = useReducedMotion();

  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>('signin');
  const [isExiting, setIsExiting] = useState(false);

  // Sign In State
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Sign Up State
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  // UI & Feedback State
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const [shake, setShake] = useState(false);

  const authCardRef = useRef<HTMLDivElement>(null);
  const identifierInputRef = useRef<HTMLInputElement>(null);
  const regNameInputRef = useRef<HTMLInputElement>(null);

  // Subtle pointer parallax for the desktop 3D financial orb
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const orbX = useSpring(pointerX, { stiffness: 120, damping: 24 });
  const orbY = useSpring(pointerY, { stiffness: 120, damping: 24 });

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(nx * 18);
    pointerY.set(ny * 14);
  };

  const handleHeroPointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const focusAuthCard = (tab: 'signin' | 'signup') => {
    setActiveTab(tab);
    setErrorMessage(null);
    authCardRef.current?.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => {
      if (tab === 'signin') {
        identifierInputRef.current?.focus();
      } else {
        regNameInputRef.current?.focus();
      }
    }, 220);
  };

  const triggerError = (msg: string) => {
    setErrorMessage(msg);
    setShake(true);
    setTimeout(() => setShake(false), 450);
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsGoogleSubmitting(true);
    try {
      await loginWithGoogle();
      setIsExiting(true);
      setTimeout(() => {
        onSuccessfulAuth?.();
      }, 350);
    } catch (err: unknown) {
      const e = err as { code?: string; message?: string };
      console.warn('[Google Sign-In Error]:', e?.code || '', e?.message || err);
      if (e?.message && (e.message.includes('popup was closed') || e.message.includes('popup-closed-by-user'))) {
        setErrorMessage('Google Sign-In popup was closed before completing.');
        return;
      }
      triggerError(e?.message || 'Google authentication failed. Please try again.');
    } finally {
      setIsGoogleSubmitting(false);
    }
  };

  const passwordStrength = useMemo(() => {
    if (!regPassword) return { score: 0, label: 'None', color: 'bg-slate-700', text: 'text-[#718093]' };
    let score = 0;
    if (regPassword.length >= 8) score += 1;
    if (/[A-Z]/.test(regPassword)) score += 1;
    if (/[0-9]/.test(regPassword)) score += 1;
    if (/[^A-Za-z0-9]/.test(regPassword)) score += 1;

    switch (score) {
      case 1:
        return { score: 1, label: 'Weak', color: 'bg-[#FF747E]', text: 'text-[#FF747E]' };
      case 2:
        return { score: 2, label: 'Fair', color: 'bg-[#F0B978]', text: 'text-[#F0B978]' };
      case 3:
        return { score: 3, label: 'Good', color: 'bg-[#70B7FF]', text: 'text-[#70B7FF]' };
      case 4:
        return { score: 4, label: 'Strong', color: 'bg-[#9BE8C0]', text: 'text-[#9BE8C0]' };
      default:
        return { score: 0, label: 'None', color: 'bg-slate-700', text: 'text-[#718093]' };
    }
  }, [regPassword]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!loginIdentifier.trim() || !loginPassword) {
      triggerError('Please enter your email/username and security password.');
      return;
    }

    setIsSubmitting(true);
    try {
      await login(loginIdentifier.trim(), loginPassword, rememberMe);
      setIsExiting(true);
      setTimeout(() => {
        onSuccessfulAuth?.();
      }, 350);
    } catch (err: unknown) {
      const e2 = err as { message?: string };
      triggerError(e2?.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!regName.trim() || !regEmail.trim() || !regPassword) {
      triggerError('All fields are required to initialize your account.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(regEmail.trim())) {
      triggerError('Please provide a valid personal or business email address.');
      return;
    }

    if (regPassword.length < 8) {
      triggerError('Password must contain at least 8 characters.');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      triggerError('Security password confirmation does not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      await register({
        name: regName.trim(),
        email: regEmail.trim(),
        password: regPassword,
        confirmPassword: regConfirmPassword,
      });
      setSuccessMessage('Account established. Initializing financial vault...');
      setIsExiting(true);
      setTimeout(() => {
        onSuccessfulAuth?.();
      }, 400);
    } catch (err: unknown) {
      const e2 = err as { message?: string };
      triggerError(e2?.message || 'Registration failed. Please check details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="relative min-h-screen w-full overflow-x-hidden bg-[#080D13] text-[#F4F7FA] flex flex-col justify-between"
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={handleHeroPointerLeave}
    >
      {/* Interactive Background Canvas & Grid Overlay */}
      <AuthCanvasBackground />
      <div className="fixed inset-0 pointer-events-none z-0 fin-grid-texture opacity-40" />

      {/* Ambient Top Nav Bar */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-5 sm:pt-7 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#111B26] border border-white/10 flex items-center justify-center shadow-[0_0_24px_rgba(155,232,192,0.18)]">
            <img src={logoImg} alt="RupeeWise Finance" className="w-7 h-7 object-contain" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 font-display font-bold tracking-tight text-lg leading-none">
              <span className="text-[#F4F7FA]">RUPEE</span>
              <span className="text-[#9BE8C0]">WISE</span>
            </div>
            <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#718093] block mt-0.5">
              Personal Wealth Telemetry
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-medium uppercase tracking-widest bg-white/[0.04] border border-white/10 text-[#9BE8C0]">
            <Sparkles size={12} />
            Smart Finance
          </span>
          <button
            type="button"
            onClick={() => focusAuthCard(activeTab === 'signin' ? 'signup' : 'signin')}
            className="px-4 py-2 min-h-[40px] rounded-xl text-xs font-semibold bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 text-[#F4F7FA] transition-colors cursor-pointer"
          >
            {activeTab === 'signin' ? 'Create Account' : 'Sign In'}
          </button>
        </div>
      </header>

      {/* Main Split Hero + Auth Experience */}
      <main
        className={`relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12 lg:py-14 flex-1 flex items-center transition-all duration-300 ease-out ${
          isExiting ? 'opacity-0 scale-[0.98] pointer-events-none translate-y-2' : 'opacity-100 scale-100 translate-y-0'
        }`}
      >
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* LEFT: Viki Studio-Inspired Cinematic Hero + Interactive Preview */}
          <div className="lg:col-span-7 space-y-7 text-left">
            {/* Eyebrow Badge */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: SMOOTH_EASE }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#111B26]/90 border border-[#9BE8C0]/25 shadow-[0_0_24px_rgba(155,232,192,0.12)]"
            >
              <TrendingUp size={14} className="text-[#9BE8C0]" />
              <span className="text-[11px] font-mono font-semibold uppercase tracking-[0.2em] text-[#9BE8C0]">
                Smart Finance
              </span>
            </motion.div>

            {/* Staggered Hero Headline */}
            <div className="space-y-3">
              <h1 className="font-display text-4xl sm:text-5xl xl:text-6xl font-bold tracking-[-0.03em] leading-[1.06] text-[#F4F7FA]">
                <span className="block overflow-hidden">
                  <motion.span
                    initial={shouldReduceMotion ? false : { y: '105%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                    className="inline-block"
                  >
                    Your Money.
                  </motion.span>
                </span>
                <span className="block overflow-hidden">
                  <motion.span
                    initial={shouldReduceMotion ? false : { y: '105%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    transition={{ duration: 0.65, delay: 0.1, ease: SMOOTH_EASE }}
                    className="inline-block text-[#9BE8C0]"
                  >
                    Your Control.
                  </motion.span>
                </span>
              </h1>

              <motion.p
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.18, ease: SMOOTH_EASE }}
                className="text-sm sm:text-base text-[#A6B2BF] max-w-xl leading-relaxed"
              >
                Command multi-bank vaults, physical cash reserves, UPI outflows, budgets, and recurring commitments inside one precision financial workspace.
              </motion.p>
            </div>

            {/* Primary & Secondary CTAs */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25, ease: SMOOTH_EASE }}
              className="flex flex-wrap items-center gap-3.5"
            >
              <button
                type="button"
                onClick={() => focusAuthCard('signup')}
                className="px-6 py-3 min-h-[46px] rounded-xl text-sm font-bold bg-[#9BE8C0] text-[#080D13] hover:bg-[#b4f0d1] active:scale-[0.98] transition-all flex items-center gap-2 shadow-[0_8px_28px_rgba(155,232,192,0.28)] cursor-pointer"
              >
                <span>Open Your Ledger</span>
                <ArrowRight size={16} />
              </button>
              <button
                type="button"
                onClick={() => focusAuthCard('signin')}
                className="px-5 py-3 min-h-[46px] rounded-xl text-sm font-semibold bg-white/[0.045] hover:bg-white/[0.09] border border-white/10 text-[#F4F7FA] transition-all cursor-pointer"
              >
                Sign In to Vault
              </button>
            </motion.div>

            {/* Interactive Orb + Financial Telemetry Preview Stage */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.28, ease: SMOOTH_EASE }}
              className="relative rounded-3xl bg-[#111B26]/80 border border-white/10 p-4 sm:p-6 overflow-hidden shadow-[0_24px_64px_-20px_rgba(0,0,0,0.8)]"
            >
              {/* Subtle Inner Lighting */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full opacity-40 blur-3xl"
                style={{ background: 'radial-gradient(circle, rgba(155,232,192,0.38), rgba(112,183,255,0.12), transparent 70%)' }}
              />

              <div className="relative grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                {/* Architectural Feature List & Live Capabilities */}
                <div className="md:col-span-6 space-y-3">
                  <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-[#718093]">
                    <span>System Architecture</span>
                    <span className="text-[#9BE8C0]">Live Cloud Sync</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-2.5">
                    <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#0B1119]/90 border border-white/[0.07]">
                      <div className="w-9 h-9 rounded-xl bg-[#9BE8C0]/12 border border-[#9BE8C0]/25 flex items-center justify-center text-[#9BE8C0] shrink-0">
                        <Landmark size={17} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#F4F7FA]">Multi-Bank Vaults</p>
                        <p className="text-[11px] text-[#A6B2BF] truncate">Atomic transfers & real-time liquidity</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#0B1119]/90 border border-white/[0.07]">
                      <div className="w-9 h-9 rounded-xl bg-[#70B7FF]/12 border border-[#70B7FF]/25 flex items-center justify-center text-[#70B7FF] shrink-0">
                        <Wallet size={17} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#F4F7FA]">Isolated Cash & UPI</p>
                        <p className="text-[11px] text-[#A6B2BF] truncate">Physical cash isolated from bank rails</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#0B1119]/90 border border-white/[0.07] sm:col-span-2 md:col-span-1">
                      <div className="w-9 h-9 rounded-xl bg-[#B69CFF]/12 border border-[#B69CFF]/25 flex items-center justify-center text-[#B69CFF] shrink-0">
                        <PieChartIcon size={17} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#F4F7FA]">Budgets, Calendar & Exports</p>
                        <p className="text-[11px] text-[#A6B2BF] truncate">CSV/PDF reports & recurring autopilot</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Cinematic 3D-Inspired Financial Orb Composition (Inspired by OG Visual Direction) */}
                <div className="md:col-span-6 flex items-center justify-center py-2">
                  <motion.div
                    style={shouldReduceMotion ? undefined : { x: orbX, y: orbY }}
                    className="relative w-52 h-52 sm:w-56 sm:h-56 flex items-center justify-center select-none"
                    aria-hidden="true"
                  >
                    {/* Orbital Elliptical Rings */}
                    <div
                      className="absolute inset-0 rounded-full border border-[#9BE8C0]/30 rotate-[-18deg] scale-x-[1.18] scale-y-[0.42]"
                      style={{ boxShadow: '0 0 24px rgba(155,232,192,0.16)' }}
                    />
                    <div
                      className="absolute inset-3 rounded-full border border-[#B69CFF]/30 rotate-[24deg] scale-x-[1.12] scale-y-[0.38]"
                    />

                    {/* Central Translucent Glass Orb */}
                    <div
                      className="relative w-40 h-40 sm:w-44 sm:h-44 rounded-full flex flex-col items-center justify-end p-5 overflow-hidden border border-white/20"
                      style={{
                        background:
                          'radial-gradient(circle at 30% 25%, rgba(155,232,192,0.28), rgba(17,27,38,0.88) 58%, rgba(8,13,19,0.96) 100%)',
                        boxShadow:
                          'inset 0 2px 18px rgba(155,232,192,0.25), inset 0 -14px 28px rgba(112,183,255,0.2), 0 20px 50px -12px rgba(0,0,0,0.85)',
                      }}
                    >
                      {/* Animated Growth Bars inside Orb */}
                      <div className="w-full flex items-end justify-between gap-1.5 h-20 px-1 mb-2">
                        {PREVIEW_BARS.map((height, idx) => (
                          <motion.div
                            key={idx}
                            initial={shouldReduceMotion ? { height: `${height}%` } : { height: '12%' }}
                            animate={{ height: `${height}%` }}
                            transition={{
                              duration: 0.9,
                              delay: 0.35 + idx * 0.06,
                              ease: SMOOTH_EASE,
                            }}
                            className="flex-1 rounded-t-sm"
                            style={{
                              background:
                                idx === PREVIEW_BARS.length - 1
                                  ? 'linear-gradient(180deg, #9BE8C0 0%, #287A74 100%)'
                                  : 'linear-gradient(180deg, rgba(155,232,192,0.75) 0%, rgba(112,183,255,0.25) 100%)',
                            }}
                          />
                        ))}
                      </div>

                      {/* Stylized Wallet Glyph */}
                      <div className="w-16 h-9 rounded-lg bg-[#0B1119]/90 border border-[#9BE8C0]/35 flex items-center justify-between px-2.5 shadow-lg">
                        <span className="text-xs font-mono font-bold text-[#9BE8C0]">₹</span>
                        <span className="w-2 h-2 rounded-full bg-[#9BE8C0] shadow-[0_0_8px_#9BE8C0]" />
                      </div>
                    </div>

                    {/* Floating Rupee Coins */}
                    {FLOATING_COINS.map((coin) => (
                      <motion.div
                        key={coin.id}
                        animate={
                          shouldReduceMotion
                            ? undefined
                            : { y: [-4, 5, -4], rotate: [-4, 4, -4] }
                        }
                        transition={{
                          duration: 4.5,
                          delay: coin.delay,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                        style={{
                          width: coin.size,
                          height: coin.size,
                          top: coin.top,
                          left: coin.left,
                          right: coin.right,
                          bottom: coin.bottom,
                        }}
                        className="absolute rounded-full bg-gradient-to-br from-[#F0B978] via-[#d79a53] to-[#7c5323] border border-[#FFF4E1]/40 shadow-[0_8px_18px_rgba(0,0,0,0.55)] flex items-center justify-center font-mono font-bold text-sm text-[#080D13]"
                      >
                        ₹
                      </motion.div>
                    ))}
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* RIGHT: Glassmorphic Authentication Vault Card */}
          <motion.div
            ref={authCardRef}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={GALAXY_SPRING}
            className={`lg:col-span-5 w-full max-w-md mx-auto ${shake ? 'animate-shake' : ''}`}
          >
            <div className="rounded-3xl bg-[#111B26]/92 border border-white/10 shadow-[0_24px_70px_-16px_rgba(0,0,0,0.85)] backdrop-blur-xl p-6 sm:p-8">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#F4F7FA]">
                    {activeTab === 'signin' ? 'Welcome back' : 'Create your vault'}
                  </h2>
                  <p className="text-xs text-[#A6B2BF] mt-0.5">
                    {activeTab === 'signin'
                      ? 'Sign in to access your real-time financial ledger'
                      : 'Start tracking accounts, cash reserves & budgets'}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-[#9BE8C0]/10 border border-[#9BE8C0]/25 flex items-center justify-center text-[#9BE8C0]">
                  <ShieldCheck size={20} />
                </div>
              </div>

              {/* Tab Switcher */}
              <div className="relative isolate flex p-1 bg-[#0B1119] rounded-xl border border-white/[0.08] mb-5">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('signin');
                    setErrorMessage(null);
                  }}
                  className={`relative flex-1 py-2.5 min-h-[40px] text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    activeTab === 'signin'
                      ? 'text-[#080D13]'
                      : 'text-[#A6B2BF] hover:text-[#F4F7FA]'
                  }`}
                >
                  {activeTab === 'signin' && (
                    <motion.span
                      layoutId="authScreenTabPill"
                      transition={GALAXY_SPRING}
                      className="absolute inset-0 rounded-lg bg-[#9BE8C0] shadow-sm -z-10"
                    />
                  )}
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('signup');
                    setErrorMessage(null);
                  }}
                  className={`relative flex-1 py-2.5 min-h-[40px] text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    activeTab === 'signup'
                      ? 'text-[#080D13]'
                      : 'text-[#A6B2BF] hover:text-[#F4F7FA]'
                  }`}
                >
                  {activeTab === 'signup' && (
                    <motion.span
                      layoutId="authScreenTabPill"
                      transition={GALAXY_SPRING}
                      className="absolute inset-0 rounded-lg bg-[#9BE8C0] shadow-sm -z-10"
                    />
                  )}
                  Create Account
                </button>
              </div>

              {/* Alerts */}
              <AnimatePresence mode="wait">
                {errorMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    role="alert"
                    className="mb-4 p-3 rounded-xl bg-[#FF747E]/12 border border-[#FF747E]/35 flex items-center gap-2.5 text-xs text-[#ffb4ba] font-medium"
                  >
                    <AlertCircle className="w-4 h-4 text-[#FF747E] shrink-0" />
                    <span>{errorMessage}</span>
                  </motion.div>
                )}

                {successMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    role="status"
                    className="mb-4 p-3 rounded-xl bg-[#9BE8C0]/12 border border-[#9BE8C0]/35 flex items-center gap-2.5 text-xs text-[#9BE8C0] font-medium"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#9BE8C0] shrink-0" />
                    <span>{successMessage}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Google Single Sign-On */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isGoogleSubmitting || isSubmitting}
                className="w-full py-2.5 px-4 min-h-[44px] rounded-xl text-xs font-semibold flex items-center justify-center gap-2.5 bg-[#0B1119] hover:bg-[#172433] text-[#F4F7FA] border border-white/10 transition-all cursor-pointer active:scale-[0.98] mb-4 disabled:opacity-50"
              >
                {isGoogleSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#9BE8C0]" />
                    <span>Connecting to Google...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.4 9 5 12 5z" />
                      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.2 2.8-2.5 3.7l3.9 3c2.3-2.1 3.6-5.2 3.6-8.9z" />
                      <path fill="#FBBC05" d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3 0-.8.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 12.3 0 15.1c0 2.8.7 5.4 1.9 7.8l3.7-3.1z" />
                      <path fill="#34A853" d="M12 23.5c3.2 0 6-1.1 8-3l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3 0-5.5-2-6.4-4.8L1.9 17C3.7 20.7 7.5 23.5 12 23.5z" />
                    </svg>
                    <span>Continue with Google</span>
                  </>
                )}
              </button>

              <div className="relative flex items-center justify-center mb-4">
                <div className="border-t border-white/[0.08] w-full" />
                <span className="bg-[#111B26] px-2.5 text-[10px] font-mono tracking-widest uppercase text-[#718093] shrink-0">
                  Or Credentials
                </span>
                <div className="border-t border-white/[0.08] w-full" />
              </div>

              <AnimatePresence mode="wait">
              {activeTab === 'signin' ? (
                <motion.form
                  key="auth-signin-form"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: SMOOTH_EASE }}
                  onSubmit={handleSignIn}
                  className="space-y-4"
                >
                  <div>
                    <label
                      htmlFor="rw-login-identifier"
                      className="block text-[11px] font-mono font-semibold uppercase tracking-wider text-[#A6B2BF] mb-1.5"
                    >
                      Email or Identifier
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#718093]" />
                      <input
                        id="rw-login-identifier"
                        ref={identifierInputRef}
                        type="text"
                        value={loginIdentifier}
                        onChange={(e) => setLoginIdentifier(e.target.value)}
                        placeholder="name@company.com"
                        autoComplete="username"
                        className="w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-xl text-sm bg-[#0B1119] text-[#F4F7FA] placeholder-[#718093]/70 border border-white/10 focus:border-[#9BE8C0] focus:ring-2 focus:ring-[#9BE8C0]/20 transition-all outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="rw-login-password"
                        className="block text-[11px] font-mono font-semibold uppercase tracking-wider text-[#A6B2BF]"
                      >
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => triggerError('Use Google SSO or contact your workspace administrator to recover credentials.')}
                        className="text-[11px] text-[#70B7FF] hover:text-[#9BE8C0] transition-colors cursor-pointer"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#718093]" />
                      <input
                        id="rw-login-password"
                        type={showLoginPassword ? 'text' : 'password'}
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••••••"
                        autoComplete="current-password"
                        className="w-full pl-10 pr-11 py-2.5 min-h-[44px] rounded-xl text-sm bg-[#0B1119] text-[#F4F7FA] placeholder-[#718093]/70 border border-white/10 focus:border-[#9BE8C0] focus:ring-2 focus:ring-[#9BE8C0]/20 transition-all outline-none"
                      />
                      <button
                        type="button"
                        aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowLoginPassword(!showLoginPassword)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-[#718093] hover:text-[#F4F7FA] transition-colors cursor-pointer"
                      >
                        {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-0.5">
                    <label className="flex items-center gap-2 cursor-pointer select-none min-h-[36px]">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 rounded bg-[#0B1119] border-white/20 text-[#9BE8C0] accent-[#9BE8C0] cursor-pointer"
                      />
                      <span className="text-xs text-[#A6B2BF]">Remember Session</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || authState === 'AUTHENTICATING'}
                    className="w-full py-3 px-4 min-h-[46px] rounded-xl text-sm font-bold flex items-center justify-center gap-2 text-[#080D13] bg-[#9BE8C0] hover:bg-[#b4f0d1] active:scale-[0.98] transition-all cursor-pointer shadow-[0_8px_24px_rgba(155,232,192,0.25)] disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Authorizing Session...</span>
                      </>
                    ) : (
                      <>
                        <span>Sign In & Access Vault</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </motion.form>
              ) : (
                <motion.form
                  key="auth-signup-form"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: SMOOTH_EASE }}
                  onSubmit={handleSignUp}
                  className="space-y-3.5"
                >
                  <div>
                    <label
                      htmlFor="rw-reg-name"
                      className="block text-[11px] font-mono font-semibold uppercase tracking-wider text-[#A6B2BF] mb-1.5"
                    >
                      Full Name
                    </label>
                    <div className="relative">
                      <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#718093]" />
                      <input
                        id="rw-reg-name"
                        ref={regNameInputRef}
                        type="text"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="Your Name"
                        autoComplete="name"
                        className="w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-xl text-sm bg-[#0B1119] text-[#F4F7FA] placeholder-[#718093]/70 border border-white/10 focus:border-[#9BE8C0] focus:ring-2 focus:ring-[#9BE8C0]/20 transition-all outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="rw-reg-email"
                      className="block text-[11px] font-mono font-semibold uppercase tracking-wider text-[#A6B2BF] mb-1.5"
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#718093]" />
                      <input
                        id="rw-reg-email"
                        type="email"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="name@domain.com"
                        autoComplete="email"
                        className="w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-xl text-sm bg-[#0B1119] text-[#F4F7FA] placeholder-[#718093]/70 border border-white/10 focus:border-[#9BE8C0] focus:ring-2 focus:ring-[#9BE8C0]/20 transition-all outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="rw-reg-password"
                      className="block text-[11px] font-mono font-semibold uppercase tracking-wider text-[#A6B2BF] mb-1.5"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#718093]" />
                      <input
                        id="rw-reg-password"
                        type={showRegPassword ? 'text' : 'password'}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Min 8 characters, letters & numbers"
                        autoComplete="new-password"
                        className="w-full pl-10 pr-11 py-2.5 min-h-[44px] rounded-xl text-sm bg-[#0B1119] text-[#F4F7FA] placeholder-[#718093]/70 border border-white/10 focus:border-[#9BE8C0] focus:ring-2 focus:ring-[#9BE8C0]/20 transition-all outline-none"
                      />
                      <button
                        type="button"
                        aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowRegPassword(!showRegPassword)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-[#718093] hover:text-[#F4F7FA] transition-colors cursor-pointer"
                      >
                        {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>

                    {regPassword.length > 0 && (
                      <div className="mt-2 space-y-1">
                        <div className="flex gap-1.5 h-1.5">
                          {[1, 2, 3, 4].map((step) => (
                            <div
                              key={step}
                              className={`flex-1 rounded-full transition-all duration-300 ${
                                step <= passwordStrength.score ? passwordStrength.color : 'bg-white/10'
                              }`}
                            />
                          ))}
                        </div>
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-[#718093]">Strength: {passwordStrength.label}</span>
                          <span className={`font-mono font-semibold ${passwordStrength.text}`}>
                            {passwordStrength.score}/4
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="rw-reg-confirm"
                      className="block text-[11px] font-mono font-semibold uppercase tracking-wider text-[#A6B2BF] mb-1.5"
                    >
                      Confirm Password
                    </label>
                    <div className="relative">
                      <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#718093]" />
                      <input
                        id="rw-reg-confirm"
                        type="password"
                        value={regConfirmPassword}
                        onChange={(e) => setRegConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        autoComplete="new-password"
                        className="w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-xl text-sm bg-[#0B1119] text-[#F4F7FA] placeholder-[#718093]/70 border border-white/10 focus:border-[#9BE8C0] focus:ring-2 focus:ring-[#9BE8C0]/20 transition-all outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || authState === 'AUTHENTICATING'}
                    className="w-full py-3 px-4 min-h-[46px] rounded-xl text-sm font-bold flex items-center justify-center gap-2 text-[#080D13] bg-[#9BE8C0] hover:bg-[#b4f0d1] active:scale-[0.98] transition-all cursor-pointer shadow-[0_8px_24px_rgba(155,232,192,0.25)] disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Provisioning Vault...</span>
                      </>
                    ) : (
                      <>
                        <span>Create Account</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </motion.form>
              )}
              </AnimatePresence>

              <div className="mt-5 pt-4 border-t border-white/[0.08] flex items-center justify-center gap-2 text-[11px] text-[#718093]">
                <Lock className="w-3.5 h-3.5 text-[#9BE8C0]" />
                <span>Encrypted session & token-protected cloud storage</span>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
};
