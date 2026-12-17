import React, { useState } from 'react';
import { LogOut, Menu, X } from 'lucide-react';
import type { User } from '../types';
import logo from '../assets/logo-msc.png';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: User | null;
  onLogout: () => void;
  onOpenLogin: () => void;
}

const navItems = [
  { id: 'calendar', label: 'Kalender' },
  { id: 'availability', label: 'Ketersediaan' },
  { id: 'booking', label: 'Ajukan Peminjaman' },
  { id: 'track', label: 'Cek Status' },
  { id: 'analytics', label: 'Analisis' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  onLogout,
  onOpenLogin,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const go = (tab: string) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-6">

          {/* Brand */}
          <button onClick={() => go('calendar')} className="flex items-center gap-2.5 shrink-0">
            <img src={logo} alt="Logo MIPA Sport Corner" className="h-12 w-auto" />
            <span className="text-left leading-tight">
              <span className="block text-sm font-semibold text-slate-900">MSC Booking</span>
              <span className="block text-xs text-slate-500">MIPA Sport Corner</span>
            </span>
          </button>

          {/* Desktop navigation */}
          <nav className="hidden lg:flex items-center gap-6 h-full">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => go(item.id)}
                className={`h-full text-sm border-b-2 transition-colors ${
                  activeTab === item.id
                    ? 'border-[#C50337] text-[#C50337] font-medium'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Admin */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            {currentUser ? (
              <>
                <button
                  onClick={() => go('admin')}
                  className={`text-sm ${activeTab === 'admin' ? 'text-[#C50337] font-medium' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  Admin
                </button>
                <button
                  onClick={onLogout}
                  title="Keluar"
                  className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <button
                onClick={onOpenLogin}
                className="px-3 py-1.5 rounded-md text-sm text-slate-700 border border-slate-300 hover:bg-slate-50"
              >
                Masuk Admin
              </button>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 -mr-2 rounded-md text-slate-600 hover:bg-slate-100"
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 px-4 py-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => go(item.id)}
              className={`block w-full text-left px-2 py-2.5 text-sm rounded-md ${
                activeTab === item.id ? 'text-[#C50337] font-medium bg-rose-50' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="mt-2 pt-2 border-t border-slate-200">
            {currentUser ? (
              <>
                <button onClick={() => go('admin')} className="block w-full text-left px-2 py-2.5 text-sm text-slate-700 rounded-md hover:bg-slate-50">
                  Admin
                </button>
                <button
                  onClick={() => { onLogout(); setMobileMenuOpen(false); }}
                  className="block w-full text-left px-2 py-2.5 text-sm text-slate-500 rounded-md hover:bg-slate-50"
                >
                  Keluar
                </button>
              </>
            ) : (
              <button
                onClick={() => { onOpenLogin(); setMobileMenuOpen(false); }}
                className="block w-full text-left px-2 py-2.5 text-sm text-slate-700 rounded-md hover:bg-slate-50"
              >
                Masuk Admin
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
