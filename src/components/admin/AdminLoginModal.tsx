import React, { useState } from 'react';
import { ShieldCheck, Lock, User, X, Loader2, AlertCircle } from 'lucide-react';
import { apiService } from '../../services/api';
import type { User as UserType } from '../../types';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: UserType) => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
}) => {
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await apiService.login({ username, password });
      localStorage.setItem('msc_token', res.token);
      localStorage.setItem('msc_user', JSON.stringify(res.user));
      onLoginSuccess(res.user);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Login gagal. Periksa username dan password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md animate-fadeIn">
      <div className="bg-white border border-[#C50337]/50 w-full max-w-md rounded-2xl shadow-2xl p-6 sm:p-8 space-y-6 animate-scaleUp">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#C50337]/25">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#C50337]/20 text-[#B45309] flex items-center justify-center border border-[#FEB42F]/30 shadow-md">
              <ShieldCheck className="w-6 h-6 text-[#B45309]" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Login Admin MSC</h3>
              <p className="text-xs text-slate-600/80">Portal Pengelola Sarana Olahraga</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-rose-50 rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#B45309] uppercase tracking-wider mb-2">
              Username atau Email
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#B45309] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username atau email"
                className="w-full bg-white border border-[#C50337]/40 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#FEB42F]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#B45309] uppercase tracking-wider mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#B45309] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white border border-[#C50337]/40 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#FEB42F]"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-500/40 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#C50337] to-[#9F022B] hover:from-[#df0e46] hover:to-[#C50337] text-white font-extrabold text-sm shadow-lg shadow-[#C50337]/40 border border-[#FEB42F]/50 transition flex items-center justify-center gap-2 mt-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin text-current" /> : <ShieldCheck className="w-4 h-4 text-current" />}
            <span>Masuk ke Dashboard Admin</span>
          </button>
        </form>

      </div>
    </div>
  );
};
