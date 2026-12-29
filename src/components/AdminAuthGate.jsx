import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  KeyRound,
  Loader2,
  Lock,
  Phone,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSalon } from '../context/SalonContext';
import { LUXURY_EASE } from './Reveal';

const TOKEN_KEY = 'smp_admin_session_token';

export function getAdminToken() {
  try {
    return sessionStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function isAdminAuthenticated() {
  return Boolean(getAdminToken());
}

export function clearAdminSession() {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore storage errors
  }
}

export default function AdminAuthGate({ onAuthenticated }) {
  const { siteSettings, pushToast } = useSalon();

  const [step, setStep] = useState('phone'); // 'phone' | 'otp'
  const [phoneInput, setPhoneInput] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  const inputRefs = useRef([]);

  // Check if an existing token is still valid on the server
  useEffect(() => {
    const token = getAdminToken();
    if (!token) return;
    let active = true;
    fetch('/api/admin/session', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!active) return;
        if (res.ok) {
          onAuthenticated?.();
        } else {
          clearAdminSession();
        }
      })
      .catch(() => {
        // Server unreachable; stay locked
      });
    return () => {
      active = false;
    };
  }, [onAuthenticated]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setInterval(() => setResendTimer((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [resendTimer]);

  const requestOtp = async (phone) => {
    setLoading(true);
    setError('');
    setStatusMessage('');

    try {
      const res = await fetch('/api/admin/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.ok) {
        setError(
          data.error ||
            'Could not send OTP. Make sure the backend server is running and Twilio credentials are set in server/.env.'
        );
        return;
      }

      setOtpDigits(['', '', '', '', '', '']);
      setResendTimer(30);
      setStep('otp');
      setStatusMessage(data.message || 'Verification code sent via SMS to your phone.');

      pushToast({
        title: 'OTP Sent via SMS',
        message: `Check your phone (${phone}) for the 6-digit verification code.`,
        tone: 'gold',
      });

      setTimeout(() => inputRefs.current[0]?.focus(), 120);
    } catch {
      setError(
        'Cannot reach the OTP server at /api/admin/send-otp. Start the backend server (`npm start` inside server/) and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneSubmit = (e) => {
    e.preventDefault();
    const digits = phoneInput.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Please enter your 10-digit authorized admin phone number.');
      return;
    }
    requestOtp(phoneInput.trim());
  };

  const handleDigitChange = (index, value) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = digit;
    setOtpDigits(next);
    setError('');
    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i += 1) {
      next[i] = pasted[i];
    }
    setOtpDigits(next);
    setError('');
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const code = otpDigits.join('');
    if (code.length < 6) {
      setError('Please enter all 6 digits of the OTP sent to your phone.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: phoneInput.trim(), code }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.ok || !data.token) {
        setError(data.error || 'Invalid or expired OTP code.');
        return;
      }

      try {
        sessionStorage.setItem(TOKEN_KEY, data.token);
      } catch {
        // Ignore storage errors
      }

      pushToast({
        title: 'Admin Access Granted',
        message: `Welcome back to ${siteSettings.brandName} Administration Cockpit.`,
        tone: 'emerald',
      });

      onAuthenticated?.();
    } catch {
      setError('Cannot reach the verification server. Please ensure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#141210] text-[#FAF7F2] pt-28 pb-16 px-5 sm:px-8 flex items-center justify-center relative overflow-hidden">
      <div
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-[480px] w-[480px] rounded-full bg-[#C8A464]/14 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full bg-[#C8A464]/8 blur-3xl"
        aria-hidden="true"
      />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: LUXURY_EASE }}
        className="relative w-full max-w-md rounded-3xl bg-[#1C1916]/95 backdrop-blur-xl border border-[#C8A464]/30 p-7 sm:p-9 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.8)]"
      >
        <div className="text-center mb-7">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#C8A464]/15 border border-[#C8A464]/40 text-[#DFBE82]">
            {step === 'phone' ? <Lock className="h-6 w-6" /> : <KeyRound className="h-6 w-6" />}
          </span>
          <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#DFBE82]">
            Restricted Access · {siteSettings.brandName}
          </p>
          <h1 className="mt-1.5 font-serif text-3xl sm:text-4xl font-medium text-[#FAF7F2]">
            {step === 'phone' ? 'Admin Verification' : 'Enter 6-Digit OTP'}
          </h1>
          <p className="mt-2 text-xs text-[#B8AA99] leading-relaxed">
            {step === 'phone'
              ? 'Enter your registered admin mobile number to receive a real SMS one-time passcode.'
              : statusMessage || `Enter the 6-digit SMS code sent to ${phoneInput}.`}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-400/35 bg-red-500/10 px-4 py-3 text-xs text-red-200 leading-relaxed"
          >
            {error}
          </div>
        )}

        {step === 'phone' ? (
          <form onSubmit={handlePhoneSubmit} className="space-y-5" noValidate>
            <label className="block">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#DFBE82] mb-2">
                <Phone className="h-3.5 w-3.5" />
                Admin Phone Number
              </span>
              <input
                type="tel"
                required
                autoFocus
                autoComplete="tel"
                value={phoneInput}
                onChange={(e) => {
                  setPhoneInput(e.target.value);
                  setError('');
                }}
                placeholder="Enter registered phone number"
                className="w-full rounded-xl border border-[#C8A464]/30 bg-[#141210] px-4 py-3.5 text-sm text-[#FAF7F2] placeholder:text-[#6E6459] focus:outline-none focus:border-[#DFBE82] focus:ring-2 focus:ring-[#C8A464]/25"
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="btn-gold w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 text-xs font-semibold uppercase tracking-[0.2em] cursor-pointer disabled:opacity-70"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{loading ? 'Sending SMS OTP...' : 'Send OTP to Phone'}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-6" noValidate>
            <div className="grid grid-cols-6 gap-2" onPaste={handleOtpPaste}>
              {otpDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    inputRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  aria-label={`OTP digit ${idx + 1}`}
                  value={digit}
                  onChange={(e) => handleDigitChange(idx, e.target.value)}
                  onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                  className="h-12 sm:h-14 w-full rounded-xl border border-[#C8A464]/35 bg-[#141210] text-center text-xl font-semibold text-[#DFBE82] focus:outline-none focus:border-[#DFBE82] focus:ring-2 focus:ring-[#C8A464]/30"
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-gold w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 text-xs font-semibold uppercase tracking-[0.2em] cursor-pointer disabled:opacity-70"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldCheck className="h-4 w-4" />
              )}
              <span>{loading ? 'Verifying...' : 'Verify & Unlock Cockpit'}</span>
            </button>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={() => {
                  setStep('phone');
                  setError('');
                  setStatusMessage('');
                }}
                className="text-[#B8AA99] hover:text-[#FAF7F2] transition-colors cursor-pointer"
              >
                Change number
              </button>
              <button
                type="button"
                disabled={resendTimer > 0 || loading}
                onClick={() => requestOtp(phoneInput.trim())}
                className="inline-flex items-center gap-1.5 text-[#DFBE82] disabled:text-[#6E6459] disabled:cursor-not-allowed hover:underline cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" />
                <span>{resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend OTP'}</span>
              </button>
            </div>
          </form>
        )}

        <div className="mt-7 pt-5 border-t border-white/10 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#B8AA99] hover:text-[#DFBE82] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to {siteSettings.brandName}</span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
