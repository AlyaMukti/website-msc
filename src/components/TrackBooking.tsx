import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Clock, 
  MapPin, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle, 
  FileCheck, 
  Calendar, 
  Trash2, 
  Loader2,
  AlertTriangle,
  Flame
} from 'lucide-react';
import { apiService } from '../services/api';
import type { Booking } from '../types';

interface TrackBookingProps {
  initialCode?: string;
}

export const TrackBooking: React.FC<TrackBookingProps> = ({ initialCode = '' }) => {
  const [code, setCode] = useState<string>(initialCode);
  const [loading, setLoading] = useState<boolean>(false);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Cancellation Modal state
  const [showCancelModal, setShowCancelModal] = useState<boolean>(false);
  const [cancelNim, setCancelNim] = useState<string>('');
  const [cancelReason, setCancelReason] = useState<string>('');
  const [cancelling, setCancelling] = useState<boolean>(false);
  const [cancelSuccessMsg, setCancelSuccessMsg] = useState<string | null>(null);

  const handleTrack = async (searchCode?: string) => {
    const targetCode = searchCode || code;
    if (!targetCode.trim()) {
      setErrorMsg('Masukkan kode transaksi peminjaman.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setCancelSuccessMsg(null);

    try {
      const data = await apiService.trackBooking(targetCode.trim());
      setBooking(data);
    } catch (err: any) {
      setBooking(null);
      setErrorMsg(err.response?.data?.message || 'Transaksi tidak ditemukan. Periksa kembali kode transaksi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialCode) {
      setCode(initialCode);
      handleTrack(initialCode);
    }
  }, [initialCode]);

  const handleConfirmCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!booking) return;

    setCancelling(true);
    try {
      await apiService.cancelBooking(booking.booking_code, {
        borrower_nim: cancelNim,
        reason: cancelReason || 'Dibatalkan oleh peminjam',
      });
      setShowCancelModal(false);
      setCancelSuccessMsg('Pengajuan peminjaman berhasil dibatalkan.');
      handleTrack(booking.booking_code);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal membatalkan pengajuan.');
    } finally {
      setCancelling(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'disetujui':
        return <span className="px-3 py-1 text-xs font-bold rounded-full bg-[#C50337]/30 text-slate-700 border border-[#FEB42F]">Disetujui</span>;
      case 'menunggu_verifikasi':
        return <span className="px-3 py-1 text-xs font-bold rounded-full bg-[#FEB42F]/20 text-[#B45309] border border-[#FEB42F]/40">Menunggu Verifikasi</span>;
      case 'ditolak':
        return <span className="px-3 py-1 text-xs font-bold rounded-full bg-red-50 text-red-700 border border-red-500/40">Ditolak</span>;
      case 'selesai':
        return <span className="px-3 py-1 text-xs font-bold rounded-full bg-rose-100 text-slate-700 border border-rose-200">Selesai</span>;
      case 'dibatalkan':
        return <span className="px-3 py-1 text-xs font-bold rounded-full bg-rose-50 text-slate-600 border border-rose-500/40">Dibatalkan</span>;
      default:
        return <span className="px-3 py-1 text-xs font-bold rounded-full bg-slate-100 text-slate-600">{status}</span>;
    }
  };

  const getLetterBadge = (status: string) => {
    switch (status) {
      case 'terverifikasi':
        return <span className="px-2 py-0.5 text-xs font-bold rounded bg-[#C50337]/25 text-slate-700 border border-[#FEB42F]/50">Surat Terverifikasi</span>;
      case 'sudah_diunggah':
        return <span className="px-2 py-0.5 text-xs font-bold rounded bg-[#FEB42F]/20 text-[#B45309] border border-[#FEB42F]/40">Sudah Diunggah</span>;
      case 'tidak_tercatat':
        return <span className="text-xs text-slate-700">Tidak tercatat di sumber</span>;
      case 'belum_diserahkan':
        return <span className="px-2 py-0.5 text-xs font-bold rounded bg-amber-500/15 text-amber-700 border border-amber-500/30">Belum Diserahkan</span>;
      case 'ditolak':
        return <span className="px-2 py-0.5 text-xs font-bold rounded bg-red-500/20 text-red-700 border border-red-500/30">Berkas Ditolak</span>;
      default:
        return <span className="px-2 py-0.5 text-xs font-semibold rounded bg-slate-100 text-slate-600">{status}</span>;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      
      {/* Title */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FEB42F]/15 text-[#B45309] text-xs font-bold border border-[#FEB42F]/30 mb-1">
          <Flame className="w-3.5 h-3.5" />
          <span>Layanan Transparan MSC</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Cek Status Peminjaman & Pembatalan
        </h2>
        <p className="text-slate-800/80 text-sm max-w-xl mx-auto">
          Lacak perkembangan verifikasi berkas dan persetujuan jadwal fasilitas MSC menggunakan kode transaksi Anda.
        </p>
      </div>

      {/* Search Bar */}
      <div className="glass-panel rounded-2xl p-4 sm:p-6 shadow-2xl border border-[#C50337]/30">
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            handleTrack();
          }} 
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-[#B45309] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Masukkan kode transaksi, contoh: MSC-20261027-ABCD"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="w-full bg-white border border-[#C50337]/35 rounded-xl pl-12 pr-4 py-3.5 text-sm font-mono text-slate-900 tracking-wider focus:outline-none focus:border-[#FEB42F]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#C50337] to-[#9F022B] hover:from-[#df0e46] hover:to-[#C50337] text-white font-bold text-sm border border-[#FEB42F]/50 shadow-lg shadow-[#C50337]/35 transition flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin text-current" /> : <Search className="w-4 h-4 text-current" />}
            <span>Lacak Status</span>
          </button>
        </form>
      </div>

      {/* Notifications */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-500/40 text-red-700 text-sm flex items-center gap-2 animate-scaleUp">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {cancelSuccessMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-500/40 text-emerald-700 text-sm flex items-center gap-2 animate-scaleUp">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-700" />
          <span>{cancelSuccessMsg}</span>
        </div>
      )}

      {/* Tracking Details */}
      {booking && (
        <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6 animate-scaleUp border border-[#C50337]/35 shadow-2xl">
          
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-[#C50337]/25 gap-4">
            <div>
              <div className="flex items-center gap-3">
                <span className="text-xl sm:text-2xl font-mono font-extrabold text-slate-900">
                  {booking.booking_code}
                </span>
                {getStatusBadge(booking.status)}
              </div>
              <p className="text-xs text-slate-600/80 mt-1">
                Diajukan pada {new Date(booking.created_at).toLocaleString('id-ID')}
              </p>
            </div>

            {/* Cancel Button if eligible */}
            {booking.status === 'menunggu_verifikasi' && (
              <button
                onClick={() => setShowCancelModal(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-500/30 text-xs font-bold transition"
              >
                <Trash2 className="w-4 h-4 text-red-600" />
                <span>Batalkan Pengajuan</span>
              </button>
            )}
          </div>

          {/* Visual Tracking Stepper */}
          <div className="py-2">
            <span className="text-xs font-bold text-[#B45309] uppercase tracking-wider block mb-4">
              Alur Progres Transaksi:
            </span>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              
              {/* Step 1 */}
              <div className="p-3.5 rounded-xl bg-white border border-[#FEB42F]/40 space-y-1">
                <div className="flex items-center gap-2 text-[#B45309] text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>1. Pengajuan Dibuat</span>
                </div>
                <p className="text-[11px] text-slate-800/70">Data & jadwal berhasil diregistrasi ke sistem.</p>
              </div>

              {/* Step 2 */}
              <div className={`p-3.5 rounded-xl bg-white border space-y-1 ${
                booking.letter_status === 'terverifikasi'
                  ? 'border-[#FEB42F] text-[#B45309]'
                  : booking.letter_status === 'ditolak'
                  ? 'border-red-500/50 text-red-600'
                  : 'border-[#C50337]/50 text-slate-700'
              }`}>
                <div className="flex items-center gap-2 text-xs font-bold">
                  <FileCheck className="w-4 h-4 text-[#B45309]" />
                  <span>2. Status Berkas Surat</span>
                </div>
                <div>{getLetterBadge(booking.letter_status)}</div>
              </div>

              {/* Step 3 */}
              <div className={`p-3.5 rounded-xl bg-white border space-y-1 ${
                booking.status === 'disetujui' || booking.status === 'selesai'
                  ? 'border-[#FEB42F] text-slate-700'
                  : booking.status === 'ditolak'
                  ? 'border-red-500/50 text-red-600'
                  : 'border-[#C50337]/50 text-slate-700'
              }`}>
                <div className="flex items-center gap-2 text-xs font-bold">
                  <Clock className="w-4 h-4 text-[#B45309]" />
                  <span>3. Verifikasi Admin</span>
                </div>
                <p className="text-[11px] text-slate-800/80">
                  {booking.status === 'disetujui'
                    ? 'Disetujui oleh pengelola MSC'
                    : booking.status === 'ditolak'
                    ? 'Pengajuan tidak disetujui'
                    : 'Menunggu peninjauan admin'}
                </p>
              </div>

              {/* Step 4 */}
              <div className={`p-3.5 rounded-xl bg-white border space-y-1 ${
                booking.status === 'selesai'
                  ? 'border-[#FEB42F] text-slate-700'
                  : booking.status === 'dibatalkan'
                  ? 'border-rose-500/50 text-rose-600'
                  : 'border-[#C50337]/25 text-slate-600/60'
              }`}>
                <div className="flex items-center gap-2 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4 text-[#B45309]" />
                  <span>4. Pelaksanaan</span>
                </div>
                <p className="text-[11px] text-slate-700/60">
                  {booking.status === 'selesai' 
                    ? 'Peminjaman telah selesai' 
                    : booking.status === 'dibatalkan'
                    ? 'Dibatalkan'
                    : 'Menunggu tanggal kegiatan'}
                </p>
              </div>

            </div>
          </div>

          {/* Admin Notes */}
          {booking.admin_notes && (
            <div className="p-4 rounded-xl bg-white border border-[#FEB42F]/30 text-slate-800 text-xs space-y-1">
              <strong className="block text-[#B45309] font-bold">Catatan dari Petugas MSC:</strong>
              <p>{booking.admin_notes}</p>
            </div>
          )}

          {/* Booking Content Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            
            {/* Left: Event & Venue Info */}
            <div className="space-y-4 bg-white p-5 rounded-xl border border-[#C50337]/25">
              <span className="text-xs font-bold text-[#B45309] uppercase tracking-wider block">Informasi Acara & Fasilitas</span>
              
              <div>
                <span className="text-xs text-slate-600/70">Nama Acara:</span>
                <p className="text-base font-bold text-slate-900">{booking.activity_name}</p>
              </div>

              <div>
                <span className="text-xs text-slate-600/70">Organisasi / Lembaga:</span>
                <p className="text-sm font-semibold text-slate-700">{booking.organization}</p>
              </div>

              <div className="flex items-center gap-2 text-sm text-slate-800">
                <MapPin className="w-4 h-4 text-[#B45309] shrink-0" />
                <span>Tempat: <strong className="text-slate-900">{booking.venue_name || 'Hanya Pinjam Alat'}</strong></span>
              </div>

              <div className="flex items-center gap-2 text-sm text-slate-800">
                <Calendar className="w-4 h-4 text-[#B45309] shrink-0" />
                <span>Tanggal: <strong>{booking.start_date}</strong> (Pukul {booking.start_time.substring(0, 5)} - {booking.end_time.substring(0, 5)} WITA)</span>
              </div>

              <div>
                <span className="text-xs text-slate-600/70">Tujuan Peminjaman:</span>
                <p className="text-xs text-slate-700 mt-0.5 leading-relaxed bg-white p-2.5 rounded-lg border border-[#C50337]/20">
                  {booking.activity_purpose}
                </p>
              </div>
            </div>

            {/* Right: Equipments & Privacy Masked Borrower */}
            <div className="space-y-4 bg-white p-5 rounded-xl border border-[#C50337]/25">
              <span className="text-xs font-bold text-[#B45309] uppercase tracking-wider block">Daftar Alat Olahraga Dipinjam</span>

              {booking.equipments && booking.equipments.length > 0 ? (
                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {booking.equipments.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center p-2.5 bg-white rounded-lg border border-[#C50337]/20 text-xs">
                      <span className="text-slate-900 font-medium">{item.equipment_name}</span>
                      <span className="px-2 py-0.5 rounded bg-[#C50337]/25 text-slate-700 border border-[#FEB42F]/30 font-mono font-bold">
                        {item.quantity} {item.unit || 'pcs'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-600/60 italic">Tidak ada alat olahraga yang dipinjam.</p>
              )}

              {/* Privacy Masked Borrower Banner */}
              <div className="mt-4 pt-4 border-t border-[#C50337]/20 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <ShieldCheck className="w-4 h-4 text-[#B45309]" />
                  <span>Data Penanggung Jawab (Privasi Dilindungi):</span>
                </div>
                <div className="text-xs text-slate-700/80 space-y-1">
                  <div>Nama: <span className="text-slate-900 font-medium">{booking.borrower_name}</span></div>
                  <div>NIM: <span className="text-[#B45309] font-mono font-semibold">{booking.borrower_nim_masked || '••••••••'}</span></div>
                  <div>No. WA: <span className="text-[#B45309] font-mono font-semibold">{booking.borrower_phone_masked || '••••••••'}</span></div>
                </div>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* Cancellation Modal */}
      {showCancelModal && booking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md animate-fadeIn">
          <div className="bg-white border border-[#C50337]/50 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-5 animate-scaleUp">
            
            <div className="flex items-center gap-3 text-[#B45309]">
              <AlertTriangle className="w-6 h-6 text-[#C50337]" />
              <h3 className="text-lg font-bold text-slate-900">Konfirmasi Pembatalan</h3>
            </div>

            <p className="text-xs text-slate-700">
              Anda akan membatalkan peminjaman dengan kode <strong className="text-slate-900 font-mono">{booking.booking_code}</strong>. Demi verifikasi keamanan, masukkan NIM atau Email pemohon.
            </p>

            <form onSubmit={handleConfirmCancel} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#B45309] uppercase tracking-wider mb-1.5">
                  NIM atau Email Pemohon *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Masukkan NIM atau email saat pengajuan"
                  value={cancelNim}
                  onChange={(e) => setCancelNim(e.target.value)}
                  className="w-full bg-white border border-[#C50337]/40 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#FEB42F]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#B45309] uppercase tracking-wider mb-1.5">
                  Alasan Pembatalan (Opsional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Contoh: Kegiatan dibatalkan atau dipindahkan jadwal..."
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full bg-white border border-[#C50337]/40 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#FEB42F]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCancelModal(false)}
                  className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-50 text-slate-700 text-xs font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={cancelling}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#C50337] to-[#9F022B] hover:from-[#df0e46] hover:to-[#C50337] text-white text-xs font-bold transition flex items-center gap-2 border border-[#FEB42F]/40 shadow-md"
                >
                  {cancelling && <Loader2 className="w-3.5 h-3.5 animate-spin text-current" />}
                  <span>Ya, Batalkan Pengajuan</span>
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};
