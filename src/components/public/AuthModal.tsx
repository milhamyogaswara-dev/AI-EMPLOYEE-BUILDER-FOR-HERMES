import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, Mail, Lock, User, Building, Eye, EyeOff, ShieldCheck, CheckCircle2, X } from 'lucide-react';
import { apiClient } from '../../services/apiClient';
import { useAuth } from '../../contexts/AuthContext';
import { upsertLocalUser } from '../../utils/storage';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'signin' | 'signup';
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode = 'signin',
  onClose,
}) => {
  const { setCurrentUser, setUserProfile, refreshProfile } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Sync mode with prop when opened
  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError(null);
      setSuccessMsg(null);
    }
  }, [isOpen, initialMode]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const resetForm = () => {
    setError(null);
    setSuccessMsg(null);
    setPassword('');
    setConfirmPassword('');
  };

  const handleQuickDemoLogin = async (demoEmail: string, demoName: string) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const res = await apiClient.socialAuth({
        email: demoEmail,
        name: demoName,
      });

      if (res.user) {
        const appUser = {
          uid: res.user.id,
          email: res.user.email || demoEmail,
          displayName: res.user.name || demoName,
          photoURL: res.user.avatarUrl || '',
        };
        try {
          localStorage.setItem('hermes_active_user', JSON.stringify(appUser));
        } catch {}
        setCurrentUser(appUser);
        setUserProfile(res.user);
        upsertLocalUser(res.user);
      }
      onClose();
    } catch (err: any) {
      console.error('Demo auth error:', err);
      setError(err.message || 'Gagal login demo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const emailClean = email.trim().toLowerCase();
    if (!emailClean || !password) {
      setError('Harap isi alamat email dan password.');
      return;
    }

    if (mode === 'signup') {
      if (!name.trim()) {
        setError('Nama lengkap wajib diisi untuk pendaftaran.');
        return;
      }
      if (password.length < 6) {
        setError('Password minimal 6 karakter.');
      }
      if (password !== confirmPassword) {
        setError('Konfirmasi password tidak cocok.');
        return;
      }

      setIsSubmitting(true);
      try {
        const res = await apiClient.register({
          email: emailClean,
          password,
          name: name.trim(),
          company: company.trim(),
        });

        if (res.user) {
          const appUser = {
            uid: res.user.id,
            email: res.user.email || emailClean,
            displayName: res.user.name || name.trim(),
            photoURL: res.user.avatarUrl || '',
          };
          try {
            localStorage.setItem('hermes_active_user', JSON.stringify(appUser));
          } catch {}
          setCurrentUser(appUser);
          setUserProfile(res.user);
          upsertLocalUser(res.user);
        }
        onClose();
      } catch (err: any) {
        console.error('Sign up error:', err);
        setError(err.message || 'Pendaftaran gagal. Silakan coba lagi.');
      } finally {
        setIsSubmitting(false);
      }
    } else {
      // Sign In mode
      setIsSubmitting(true);
      try {
        const res = await apiClient.login({
          email: emailClean,
          password,
        });

        if (res.user) {
          const appUser = {
            uid: res.user.id,
            email: res.user.email || emailClean,
            displayName: res.user.name || emailClean.split('@')[0],
            photoURL: res.user.avatarUrl || '',
          };
          try {
            localStorage.setItem('hermes_active_user', JSON.stringify(appUser));
          } catch {}
          setCurrentUser(appUser);
          setUserProfile(res.user);
          upsertLocalUser(res.user);
        }
        onClose();
      } catch (err: any) {
        console.error('Sign in error:', err);
        setError(err.message || 'Gagal masuk. Periksa email dan password Anda.');
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      id="auth-modal-overlay"
    >
      <div 
        className="relative w-full max-w-md bg-[#0D0D0D] border border-white/10 rounded-2xl p-6 sm:p-8 shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-20 bg-[#FF5F1F]/15 blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          id="btn-close-auth-modal"
          className="absolute top-4 right-4 p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="relative z-10 text-center mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF5F1F]/10 border border-[#FF5F1F]/20 text-[#FF5F1F] text-xs font-mono font-medium mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>HERMES AI STUDIO</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            {mode === 'signin' ? 'Masuk ke Akun Anda' : 'Buat Akun Baru'}
          </h3>
          <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">
            {mode === 'signin' 
              ? 'Kelola AI Employee, SOP, Memory, dan otomasi bisnis Anda.' 
              : 'Daftarkan bisnis Anda dan bangun karyawan cerdas otonom.'}
          </p>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="relative z-10 grid grid-cols-2 gap-1 p-1 bg-[#161616] border border-white/5 rounded-xl mb-5">
          <button
            type="button"
            id="tab-auth-modal-signin"
            onClick={() => { setMode('signin'); resetForm(); }}
            className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              mode === 'signin'
                ? 'bg-[#222222] text-white shadow-sm'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Masuk (Sign In)
          </button>
          <button
            type="button"
            id="tab-auth-modal-signup"
            onClick={() => { setMode('signup'); resetForm(); }}
            className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              mode === 'signup'
                ? 'bg-[#222222] text-white shadow-sm'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Daftar Baru (Sign Up)
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="relative z-10 mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs flex items-start gap-2.5 animate-in fade-in">
            <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
            <div className="flex-1 leading-relaxed">{error}</div>
          </div>
        )}

        {/* Success Alert */}
        {successMsg && (
          <div className="relative z-10 mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-start gap-2.5 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div className="flex-1 leading-relaxed">{successMsg}</div>
          </div>
        )}

        {mode === 'signup' && (
          <div className="relative z-10 mb-4 p-3 rounded-xl bg-[#FF5F1F]/10 border border-[#FF5F1F]/20 text-[#FF5F1F] text-xs leading-relaxed flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <strong>Pemberitahuan Akun:</strong> Akun baru Anda tersimpan langsung di database Cloud SQL.
            </div>
          </div>
        )}

        {/* Quick Instant Login Buttons (for Super Admin & Demo) */}
        <button
          type="button"
          id="btn-admin-quick-login"
          onClick={() => handleQuickDemoLogin('milhamyogaswara@gmail.com', 'Super Admin')}
          disabled={isSubmitting}
          className="relative z-10 group w-full py-2.5 rounded-xl bg-[#181818] hover:bg-[#222222] text-white font-medium text-xs border border-white/10 hover:border-[#FF5F1F]/40 transition-all duration-300 flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-70 overflow-hidden shadow-md cursor-pointer mb-2"
        >
          <ShieldCheck className="w-4 h-4 text-[#FF5F1F]" />
          <span>Masuk Cepat sebagai Super Admin (milhamyogaswara@gmail.com)</span>
        </button>

        {/* Divider */}
        <div className="relative z-10 flex items-center gap-4 my-3">
          <div className="h-px flex-1 bg-white/10" />
          <span className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold">
            atau gunakan email & password
          </span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        {/* Form Inputs */}
        <form onSubmit={handleEmailAuth} className="relative z-10 space-y-3.5">
          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-[11px] font-semibold text-gray-300 mb-1">
                  Nama Lengkap <span className="text-[#FF5F1F]">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    id="input-auth-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nama Anda"
                    className="w-full bg-[#161616] border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-[#FF5F1F] transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-300 mb-1">
                  Nama Perusahaan / Organisasi <span className="text-gray-500 font-normal">(opsional)</span>
                </label>
                <div className="relative">
                  <Building className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    id="input-auth-company"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Contoh: PT Sukses Mandiri"
                    className="w-full bg-[#161616] border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-[#FF5F1F] transition-all"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-[11px] font-semibold text-gray-300 mb-1">
              Alamat Email <span className="text-[#FF5F1F]">*</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                id="input-auth-email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@perusahaan.com"
                className="w-full bg-[#161616] border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-[#FF5F1F] transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-gray-300 mb-1">
              Password <span className="text-[#FF5F1F]">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                id="input-auth-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full bg-[#161616] border border-white/10 rounded-xl pl-9 pr-10 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-[#FF5F1F] transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 p-1 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {mode === 'signup' && (
            <div>
              <label className="block text-[11px] font-semibold text-gray-300 mb-1">
                Konfirmasi Password <span className="text-[#FF5F1F]">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  id="input-auth-confirm-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi password"
                  className="w-full bg-[#161616] border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-[#FF5F1F] transition-all"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            id="btn-submit-auth-modal"
            disabled={isSubmitting}
            className="w-full py-3 rounded-xl bg-[#FF5F1F] hover:bg-[#e04f14] text-white font-semibold text-xs sm:text-sm transition-all duration-300 flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-60 shadow-[0_0_20px_rgba(255,95,31,0.25)] mt-3 cursor-pointer"
          >
            {isSubmitting ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>{mode === 'signin' ? 'Masuk ke Studio' : 'Daftar & Buat Akun'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        {/* Footer switch prompt */}
        <div className="relative z-10 mt-5 pt-4 border-t border-white/5 text-center text-xs text-gray-400">
          {mode === 'signin' ? (
            <>
              Belum punya akun?{' '}
              <button
                type="button"
                id="btn-switch-to-signup"
                onClick={() => { setMode('signup'); resetForm(); }}
                className="text-[#FF5F1F] hover:underline font-medium ml-1"
              >
                Daftar Baru Sekarang
              </button>
            </>
          ) : (
            <>
              Sudah memiliki akun?{' '}
              <button
                type="button"
                id="btn-switch-to-signin"
                onClick={() => { setMode('signin'); resetForm(); }}
                className="text-[#FF5F1F] hover:underline font-medium ml-1"
              >
                Masuk ke akun Anda
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
