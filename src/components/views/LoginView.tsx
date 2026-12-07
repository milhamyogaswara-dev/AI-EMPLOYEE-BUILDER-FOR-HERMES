import React, { useState } from 'react';
import { Sparkles, ArrowRight, Mail, Lock, User, Building, Eye, EyeOff, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { apiClient } from '../../services/apiClient';
import { useAuth } from '../../contexts/AuthContext';
import { upsertLocalUser } from '../../utils/storage';
import backgroundImage from '../../assets/images/login_background_1788077173153.jpg';

export const LoginView: React.FC = () => {
  const { setCurrentUser, setUserProfile } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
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
    } catch (err: any) {
      console.error('Demo auth error:', err);
      setError(err.message || 'Gagal login.');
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
        return;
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
      } catch (err: any) {
        console.error('Sign in error:', err);
        setError(err.message || 'Gagal masuk. Periksa email dan password Anda.');
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex font-sans text-[#F0F0F0] selection:bg-[#FF5F1F]/30 selection:text-white">
      {/* Left Column - Hero Banner */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-[#111] overflow-hidden items-center justify-center">
        <img 
          src={backgroundImage} 
          alt="Hermes AI Studio" 
          className="absolute inset-0 w-full h-full object-cover opacity-60 filter brightness-90 contrast-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#050505]" />
        
        <div className="relative z-10 max-w-lg p-12 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FF5F1F]/10 border border-[#FF5F1F]/20 text-[#FF5F1F] text-xs font-mono font-medium tracking-wide">
            <Sparkles className="w-3.5 h-3.5" />
            <span>HERMES AI STUDIO</span>
          </div>
          
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white leading-tight font-serif italic">
            Membangun Karyawan AI Otonom untuk Bisnis Anda
          </h1>
          
          <p className="text-gray-300 text-sm leading-relaxed">
            Platform komprehensif untuk merancang, melatih, mengevaluasi, dan mendeploy agen kecerdasan buatan dengan memori jangka panjang, SOP terstruktur, dan integrasi Hermes Agent Runtime.
          </p>

          <div className="pt-4 flex items-center gap-6 text-xs text-gray-400 font-mono">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Cloud SQL Online</span>
            </div>
            <div>•</div>
            <div>Multi-tier Subscriptions</div>
            <div>•</div>
            <div>Enterprise Security</div>
          </div>
        </div>
      </div>

      {/* Right Column - Auth Card */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative">
        <div className="w-full max-w-md space-y-8">
          
          {/* Logo Mobile */}
          <div className="lg:hidden text-center mb-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF5F1F]/10 border border-[#FF5F1F]/20 text-[#FF5F1F] text-xs font-mono mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>HERMES AI STUDIO</span>
            </div>
            <h2 className="text-2xl font-bold text-white">AI Employee Builder</h2>
          </div>

          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {mode === 'signin' ? 'Selamat Datang Kembali' : 'Mulai Bangun AI Employee'}
            </h2>
            <p className="text-gray-400 text-sm mt-2">
              {mode === 'signin' 
                ? 'Masuk ke dashboard studio untuk melanjutkan melatih dan memantau agen Anda.' 
                : 'Daftarkan bisnis Anda dan dapatkan akses ke sistem pelatihan AI Employee.'}
            </p>
          </div>

          {/* Mode Switcher */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#121212] border border-white/5 rounded-xl">
            <button
              type="button"
              onClick={() => { setMode('signin'); resetForm(); }}
              className={`py-2.5 text-xs font-semibold rounded-lg transition-all ${
                mode === 'signin' 
                  ? 'bg-[#1F1F1F] text-white shadow-sm' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Sign In (Masuk)
            </button>
            <button
              type="button"
              onClick={() => { setMode('signup'); resetForm(); }}
              className={`py-2.5 text-xs font-semibold rounded-lg transition-all ${
                mode === 'signup' 
                  ? 'bg-[#1F1F1F] text-white shadow-sm' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Sign Up (Daftar)
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-5 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-start gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-2 shrink-0" />
              <div className="leading-relaxed">{error}</div>
            </div>
          )}

          {successMsg && (
            <div className="mb-5 p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-sm flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <div className="leading-relaxed">{successMsg}</div>
            </div>
          )}

          {mode === 'signup' && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#FF5F1F]/10 border border-[#FF5F1F]/20 text-[#FF5F1F] text-xs leading-relaxed flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <strong>Pemberitahuan Akun:</strong> Akun baru Anda tersimpan langsung di database Cloud SQL.
              </div>
            </div>
          )}

          {/* Quick Super Admin Login */}
          <button
            type="button"
            onClick={() => handleQuickDemoLogin('milhamyogaswara@gmail.com', 'Super Admin')}
            disabled={isSubmitting}
            className="group relative w-full py-3.5 rounded-xl bg-[#181818] hover:bg-[#222222] text-white border border-white/10 hover:border-[#FF5F1F]/40 font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-70 disabled:active:scale-100 overflow-hidden shadow-md cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 text-[#FF5F1F]" />
            <span className="relative z-10 flex items-center gap-2">
              Masuk Cepat sebagai Super Admin
            </span>
          </button>

          {/* Divider */}
          <div className="flex items-center gap-4 my-6">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-[11px] text-gray-500 uppercase tracking-widest font-semibold">
              atau gunakan email & password
            </span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          {/* Email/Password Form */}
          <form onSubmit={handleEmailAuth} className="space-y-4">
            {mode === 'signup' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                    Nama Lengkap <span className="text-[#FF5F1F]">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. John Doe"
                      className="w-full bg-[#121212] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#FF5F1F] focus:ring-1 focus:ring-[#FF5F1F] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                    Nama Perusahaan / Organisasi <span className="text-gray-500 font-normal">(opsional)</span>
                  </label>
                  <div className="relative">
                    <Building className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="e.g. Acme Corp"
                      className="w-full bg-[#121212] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#FF5F1F] focus:ring-1 focus:ring-[#FF5F1F] transition-all"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                Alamat Email <span className="text-[#FF5F1F]">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-[#121212] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#FF5F1F] focus:ring-1 focus:ring-[#FF5F1F] transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                Password <span className="text-[#FF5F1F]">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full bg-[#121212] border border-white/10 rounded-xl pl-10 pr-12 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#FF5F1F] focus:ring-1 focus:ring-[#FF5F1F] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                  Konfirmasi Password <span className="text-[#FF5F1F]">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi password Anda"
                    className="w-full bg-[#121212] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#FF5F1F] focus:ring-1 focus:ring-[#FF5F1F] transition-all"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-xl bg-[#FF5F1F] hover:bg-[#e04f14] text-white font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-60 shadow-[0_0_20px_rgba(255,95,31,0.3)] mt-6 cursor-pointer"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>{mode === 'signin' ? 'Sign In ke Studio' : 'Daftar Akun Baru'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Footer note */}
          <div className="text-center text-xs text-gray-500 pt-4 border-t border-white/5">
            Dengan mendaftar, Anda menyetujui Ketentuan Layanan dan Kebijakan Privasi Hermes AI Studio.
          </div>
        </div>
      </div>
    </div>
  );
};
