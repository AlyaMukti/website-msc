import React, { useState } from 'react';
import { 
  ShieldCheck, 
  ClipboardList, 
  MapPin, 
  Package, 
  LogOut
} from 'lucide-react';
import { AdminBookings } from './AdminBookings';
import { AdminVenues } from './AdminVenues';
import { AdminEquipments } from './AdminEquipments';
import type { User } from '../../types';

interface AdminDashboardProps {
  currentUser: User;
  onLogout: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ currentUser, onLogout }) => {
  const [currentTab, setCurrentTab] = useState<'bookings' | 'venues' | 'equipments'>('bookings');

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* Admin Welcome Banner in Crimson Noir with Gold Accent */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#C50337]/80 via-rose-50 to-white border border-[#C50337]/35 p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-[#FEB42F]/15 text-[#B45309] border border-[#FEB42F]/30 flex items-center gap-1.5 shadow-sm">
                <ShieldCheck className="w-3.5 h-3.5 text-[#B45309]" />
                <span>Sesi Pengelola ({currentUser.role.toUpperCase()})</span>
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Panel Pengelola MIPA Sport Corner (MSC)
            </h1>
            <p className="text-xs sm:text-sm text-slate-800/90 leading-relaxed">
              Selamat datang kembali, <strong className="text-slate-700">{currentUser.name}</strong>. Kelola permohonan peminjaman, verifikasi berkas surat, dan pantau sarana olahraga secara terpusat.
            </p>
          </div>

          <button
            onClick={onLogout}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-rose-50 text-slate-700 hover:text-slate-900 border border-[#C50337]/30 text-xs font-bold transition shrink-0"
          >
            <LogOut className="w-4 h-4 text-[#B45309]" />
            <span>Keluar Sesi</span>
          </button>
        </div>

        {/* Admin Navigation Pills */}
        <div className="flex flex-wrap items-center gap-2.5 mt-6 pt-6 border-t border-[#C50337]/25">
          <button
            onClick={() => setCurrentTab('bookings')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
              currentTab === 'bookings'
                ? 'bg-gradient-to-r from-[#C50337] to-[#9F022B] text-white shadow-lg shadow-[#C50337]/40 border border-[#FEB42F]/50'
                : 'bg-white text-slate-700 hover:bg-rose-50 border border-[#C50337]/25'
            }`}
          >
            <ClipboardList className="w-4 h-4 text-current" />
            <span>Verifikasi & Transaksi Peminjaman</span>
          </button>

          <button
            onClick={() => setCurrentTab('venues')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
              currentTab === 'venues'
                ? 'bg-gradient-to-r from-[#C50337] to-[#9F022B] text-white shadow-lg shadow-[#C50337]/40 border border-[#FEB42F]/50'
                : 'bg-white text-slate-700 hover:bg-rose-50 border border-[#C50337]/25'
            }`}
          >
            <MapPin className="w-4 h-4 text-current" />
            <span>Kelola Tempat Olahraga</span>
          </button>

          <button
            onClick={() => setCurrentTab('equipments')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
              currentTab === 'equipments'
                ? 'bg-gradient-to-r from-[#C50337] to-[#9F022B] text-white shadow-lg shadow-[#C50337]/40 border border-[#FEB42F]/50'
                : 'bg-white text-slate-700 hover:bg-rose-50 border border-[#C50337]/25'
            }`}
          >
            <Package className="w-4 h-4 text-current" />
            <span>Kelola Stok Alat Olahraga</span>
          </button>
        </div>
      </div>

      {/* Active Tab View */}
      {currentTab === 'bookings' && <AdminBookings />}
      {currentTab === 'venues' && <AdminVenues />}
      {currentTab === 'equipments' && <AdminEquipments />}

    </div>
  );
};
