import React, { useState, useEffect } from 'react';
import { SourceOverview } from './components/SourceOverview';
import { PROTOTYPE_MODE } from './services/prototype';
import { Navbar } from './components/Navbar';
import { CalendarView } from './components/CalendarView';
import { AvailabilityChecker } from './components/AvailabilityChecker';
import { BookingForm } from './components/BookingForm';
import { TrackBooking } from './components/TrackBooking';
import { AnalyticsView } from './components/AnalyticsView';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminLoginModal } from './components/admin/AdminLoginModal';
import { apiService } from './services/api';
import type { User } from './types';
import logo from './assets/logo-msc.png';
import { ShieldCheck, Mail, MapPin, Phone } from 'lucide-react';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('calendar');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loginModalOpen, setLoginModalOpen] = useState<boolean>(false);

  // Cross-component state
  const [trackCode, setTrackCode] = useState<string>('');
  const [prefillBooking, setPrefillBooking] = useState<any | null>(null);

  // Check login on load
  useEffect(() => {
    const savedUser = localStorage.getItem('msc_user');
    const token = localStorage.getItem('msc_token');
    if (savedUser && token) {
      try {
        setCurrentUser(JSON.parse(savedUser));
        // Verify token with backend
        apiService.getMe().catch(() => {
          localStorage.removeItem('msc_token');
          localStorage.removeItem('msc_user');
          setCurrentUser(null);
        });
      } catch (err) {
        console.error('Failed to parse saved user', err);
      }
    }
  }, []);

  const handleLogout = async () => {
    await apiService.logout();
    setCurrentUser(null);
    if (activeTab === 'admin') {
      setActiveTab('calendar');
    }
  };

  const handleTabChange = (tab: string) => {
    if (tab === 'admin' && !currentUser) {
      setLoginModalOpen(true);
      return;
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans selection:bg-[#C50337] selection:text-white">
      
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        currentUser={currentUser}
        onLogout={handleLogout}
        onOpenLogin={() => setLoginModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {activeTab === 'calendar' && PROTOTYPE_MODE && <SourceOverview />}
        {activeTab === 'calendar' && (
          <CalendarView
            onNavigateToBooking={() => setActiveTab('booking')}
          />
        )}

        {activeTab === 'availability' && (
          <AvailabilityChecker
            onProceedToBooking={(data) => {
              setPrefillBooking(data);
              setActiveTab('booking');
            }}
          />
        )}

        {activeTab === 'booking' && (
          <BookingForm
            initialData={prefillBooking}
            onSuccess={(code) => setTrackCode(code)}
            onNavigateToTrack={(code) => {
              setTrackCode(code);
              setActiveTab('track');
            }}
          />
        )}

        {activeTab === 'track' && (
          <TrackBooking initialCode={trackCode} />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView />
        )}

        {activeTab === 'admin' && currentUser && (
          <AdminDashboard
            currentUser={currentUser}
            onLogout={handleLogout}
          />
        )}
      </main>

      {/* Footer in Crimson & Gold Theme */}
      <footer className="bg-white border-t border-[#C50337]/25 mt-16 py-12 text-slate-700/70 text-xs shadow-inner">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            
            {/* Col 1: Brand */}
            <div className="space-y-3 md:col-span-1">
              <div className="flex items-center gap-2">
                <img src={logo} alt="Logo MIPA Sport Corner" className="h-16 w-auto" />
                <span className="font-extrabold text-base text-slate-900 tracking-tight">
                  MSC BOOKING
                </span>
              </div>
              <p className="text-xs text-slate-700/70 leading-relaxed">
                Sistem Monitoring Peminjaman Alat dan Tempat Olahraga Berbasis Web untuk MIPA Sport Corner (MSC). Menjaga transparansi, pencegahan bentrok jadwal, dan privasi data peminjam.
              </p>
            </div>

            {/* Col 2: Fast Links */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[#B45309] uppercase tracking-wider">Fasilitas Olahraga MSC</h4>
              <ul className="space-y-1.5 text-xs text-slate-800/70">
                <li>Lapangan MIPA 1</li>
                <li>Lapangan MIPA 2</li>
                <li>11 jenis inventaris MSC</li>
              </ul>
            </div>

            {/* Col 3: Jam Operasional */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[#B45309] uppercase tracking-wider">Jam Layanan & Fasilitas</h4>
              <ul className="space-y-1.5 text-xs text-slate-800/70">
                <li>Peminjaman: konfirmasi Sekretaris MSC H-3</li>
                <li>Pengambilan dan pengembalian: wajib konfirmasi</li>
                <li>Jadwal mengikuti persetujuan pengelola</li>
                <li className="text-slate-700 font-semibold">Tidak dapat dipinjam saat latihan rutin MSC</li>
              </ul>
            </div>

            {/* Col 4: Keamanan & Kontak */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[#B45309] uppercase tracking-wider">Kontak & Privasi</h4>
              <div className="space-y-1.5 text-xs text-slate-700/80">
                <a
                  href="https://maps.google.com/maps?vet=10CAAQoqAOahcKEwiI8emWpNqXAxUAAAAAHQAAAAAQCQ..i&udm&fvr=1&pvq=CgwvZy8xcHp2emIxcHoiGAoSZ2VkdW5nIDEgZm1pcGEgdWxtEAIYAw&lqi=ChJnZWR1bmcgMSBmbWlwYSB1bG1Ivo2Ur_uVgIAIWiYQABABEAIQAxgCGAMiEmdlZHVuZyAxIGZtaXBhIHVsbSoECAMQAJIBEmZhY3VsdHlfb2Zfc2NpZW5jZQ&cs=1&um=1&ie=UTF-8&fb=1&gl=id&sa=X&ftid=0x2de6811099f3a779:0xc43e36e2e8a58757"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 hover:text-[#C50337] hover:underline"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
                  <span>Gedung 1 FMIPA ULM</span>
                </a>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
                  <span>Sekretaris MSC periode 2026</span>
                </div>
                <a
                  href="https://wa.me/6281255468806"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 hover:text-[#C50337] hover:underline"
                >
                  <Phone className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
                  <span>Abdul Latif: 081255468806</span>
                </a>
                <div className="pt-2 text-[11px] text-[#B45309] flex items-center gap-1.5 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#B45309]" />
                  <span>Data NIM & No WA peminjam dilindungi</span>
                </div>
              </div>
            </div>

          </div>

          <div className="pt-8 border-t border-[#C50337]/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-600/60">
            <p>© {new Date().getFullYear()} MSC BOOKING — MIPA Sport Corner. All rights reserved.</p>
            <p className="flex items-center gap-1 text-slate-700">
              Dibangun dengan CodeIgniter 4, React, TypeScript & Tailwind CSS
            </p>
          </div>

        </div>
      </footer>

      {/* Admin Login Modal */}
      <AdminLoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          setActiveTab('admin');
        }}
      />

    </div>
  );
};

export default App;
