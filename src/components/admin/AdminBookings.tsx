import React, { useState, useEffect } from 'react';
import { 
  Search, 
  CheckCircle2, 
  XCircle, 
  Eye, 
  Trash2, 
  RefreshCw, 
  MapPin, 
  ExternalLink,
  X,
  Loader2
} from 'lucide-react';
import { apiService } from '../../services/api';
import type { Booking } from '../../types';

export const AdminBookings: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [filterLetterStatus, setFilterLetterStatus] = useState<string>('');

  // Selected Booking for Detail & Action Modal
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [actionNotes, setActionNotes] = useState<string>('');
  const [processing, setProcessing] = useState<boolean>(false);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const data = await apiService.adminGetBookings({
        search: search || undefined,
        status: filterStatus || undefined,
        letter_status: filterLetterStatus || undefined,
      });
      setBookings(data);
    } catch (err) {
      console.error('Failed to load bookings', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [filterStatus, filterLetterStatus]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchBookings();
  };

  const handleVerify = async (action: 'approve' | 'reject') => {
    if (!selectedBooking) return;
    if (action === 'reject' && !actionNotes.trim()) {
      alert('Harap tuliskan catatan alasan penolakan.');
      return;
    }

    setProcessing(true);
    try {
      await apiService.adminVerifyBooking(selectedBooking.id, action, actionNotes);
      alert(action === 'approve' ? 'Pengajuan peminjaman disetujui!' : 'Pengajuan peminjaman ditolak.');
      setSelectedBooking(null);
      setActionNotes('');
      fetchBookings();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal memproses verifikasi.');
    } finally {
      setProcessing(false);
    }
  };

  const handleUpdateLetter = async (newStatus: string) => {
    if (!selectedBooking) return;
    setProcessing(true);
    try {
      await apiService.adminUpdateLetterStatus(selectedBooking.id, newStatus, actionNotes);
      alert('Status berkas surat berhasil diperbarui!');
      // Update local object
      setSelectedBooking({ ...selectedBooking, letter_status: newStatus as any });
      fetchBookings();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal memperbarui status surat.');
    } finally {
      setProcessing(false);
    }
  };

  const handleUpdateStatus = async (newStatus: string) => {
    if (!selectedBooking) return;
    setProcessing(true);
    try {
      await apiService.adminUpdateStatus(selectedBooking.id, newStatus, actionNotes);
      alert(`Status transaksi diubah menjadi ${newStatus}.`);
      setSelectedBooking(null);
      setActionNotes('');
      fetchBookings();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal memperbarui status.');
    } finally {
      setProcessing(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus data transaksi ini secara permanen?')) return;
    try {
      await apiService.adminDeleteBooking(id);
      fetchBookings();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal menghapus transaksi.');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'disetujui':
        return <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-[#C50337]/30 text-slate-700 border border-[#FEB42F]">Disetujui</span>;
      case 'menunggu_verifikasi':
        return <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-[#FEB42F]/20 text-[#B45309] border border-[#FEB42F]/40">Menunggu Verifikasi</span>;
      case 'ditolak':
        return <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-red-50 text-red-700 border border-red-500/40">Ditolak</span>;
      case 'selesai':
        return <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-rose-100 text-slate-700 border border-rose-200">Selesai</span>;
      case 'dibatalkan':
        return <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-rose-50 text-slate-600 border border-rose-500/40">Dibatalkan</span>;
      default:
        return <span className="px-2 py-0.5 text-xs rounded bg-slate-100 text-slate-600">{status}</span>;
    }
  };

  const getLetterBadge = (status: string) => {
    switch (status) {
      case 'terverifikasi':
        return <span className="px-2 py-0.5 text-[11px] font-bold rounded bg-[#C50337]/25 text-slate-700 border border-[#FEB42F]/40">Valid</span>;
      case 'sudah_diunggah':
        return <span className="px-2 py-0.5 text-[11px] font-bold rounded bg-[#FEB42F]/20 text-[#B45309] border border-[#FEB42F]/40">Diunggah</span>;
      case 'tidak_tercatat':
        return <span className="text-xs text-slate-700">Tidak tercatat di sumber</span>;
      case 'belum_diserahkan':
        return <span className="px-2 py-0.5 text-[11px] font-bold rounded bg-amber-500/15 text-amber-700 border border-amber-500/30">Belum Ada</span>;
      case 'ditolak':
        return <span className="px-2 py-0.5 text-[11px] font-bold rounded bg-red-500/20 text-red-700 border border-red-500/30">Ditolak</span>;
      default:
        return <span>{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Filter and Search Toolbar */}
      <div className="glass-panel p-4 sm:p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 border border-[#C50337]/30 shadow-2xl">
        
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-[#B45309] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari kode, nama peminjam, NIM, atau acara..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-[#C50337]/35 rounded-xl pl-10 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#FEB42F]"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#C50337] to-[#9F022B] text-white text-xs font-bold border border-[#FEB42F]/40 shadow-md"
          >
            Cari
          </button>
        </form>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-white border border-[#C50337]/35 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#FEB42F]"
          >
            <option value="">Semua Status Peminjaman</option>
            <option value="menunggu_verifikasi">Menunggu Verifikasi</option>
            <option value="disetujui">Disetujui</option>
            <option value="ditolak">Ditolak</option>
            <option value="selesai">Selesai</option>
            <option value="dibatalkan">Dibatalkan</option>
          </select>

          <select
            value={filterLetterStatus}
            onChange={(e) => setFilterLetterStatus(e.target.value)}
            className="bg-white border border-[#C50337]/35 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#FEB42F]"
          >
            <option value="">Semua Status Berkas</option>
            <option value="sudah_diunggah">Sudah Diunggah</option>
            <option value="terverifikasi">Terverifikasi</option>
            <option value="belum_diserahkan">Belum Diserahkan</option>
            <option value="ditolak">Berkas Ditolak</option>
          </select>

          <button
            onClick={fetchBookings}
            className="p-2 rounded-xl bg-white hover:bg-rose-50 text-slate-700 border border-[#C50337]/30 transition"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 text-[#B45309] ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

      </div>

      {/* Bookings Table */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-[#C50337]/30 shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-700">
            <thead className="bg-white text-[#B45309] uppercase font-bold text-[10px] tracking-wider border-b border-[#C50337]/30">
              <tr>
                <th className="px-4 py-3.5">Kode Transaksi</th>
                <th className="px-4 py-3.5">Peminjam / Unit</th>
                <th className="px-4 py-3.5">Kegiatan & Sarana</th>
                <th className="px-4 py-3.5">Waktu Pelaksanaan</th>
                <th className="px-4 py-3.5 text-center">Status Surat</th>
                <th className="px-4 py-3.5 text-center">Status Booking</th>
                <th className="px-4 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C50337]/15 font-sans">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-rose-50">
                  <td className="px-4 py-3.5 font-mono font-bold text-slate-700 whitespace-nowrap">
                    {b.booking_code}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-bold text-slate-900">{b.borrower_name}</div>
                    <div className="text-[11px] text-slate-700/80">NIM: {b.borrower_nim}</div>
                    <div className="text-[10px] text-[#B45309] font-semibold">{b.organization}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-bold text-slate-900">{b.activity_name}</div>
                    <div className="text-[11px] text-slate-700/80 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-[#B45309]" />
                      <span>{b.venue_name || 'Hanya Pinjam Alat'}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <div className="text-slate-900 font-semibold">{b.start_date}</div>
                    <div className="text-[11px] text-[#B45309]">
                      {b.start_time.substring(0, 5)} - {b.end_time.substring(0, 5)} WITA ({b.duration_hours}j)
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-center whitespace-nowrap">
                    {getLetterBadge(b.letter_status)}
                  </td>
                  <td className="px-4 py-3.5 text-center whitespace-nowrap">
                    {getStatusBadge(b.status)}
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setSelectedBooking(b)}
                        className="px-2.5 py-1 rounded-lg bg-[#C50337]/25 hover:bg-[#C50337]/40 text-slate-700 border border-[#FEB42F]/40 text-xs font-bold flex items-center gap-1 transition"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#B45309]" />
                        <span>Detail & Verifikasi</span>
                      </button>
                      <button
                        onClick={() => handleDelete(b.id)}
                        className="p-1 rounded-lg text-rose-600 hover:text-slate-900 hover:bg-rose-50 transition"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {bookings.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-slate-600/70">
                    Tidak ada transaksi peminjaman yang cocok dengan filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail & Verification Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md animate-fadeIn">
          <div className="bg-white border border-[#C50337]/50 w-full max-w-2xl rounded-2xl shadow-2xl p-6 sm:p-8 space-y-6 animate-scaleUp max-h-[90vh] overflow-y-auto">
            
            {/* Header */}
            <div className="flex items-start justify-between pb-4 border-b border-[#C50337]/25">
              <div>
                <div className="flex items-center gap-3">
                  <h3 className="text-xl font-mono font-extrabold text-slate-900">
                    {selectedBooking.booking_code}
                  </h3>
                  {getStatusBadge(selectedBooking.status)}
                </div>
                <p className="text-xs text-slate-600/80 mt-1">
                  Diajukan: {new Date(selectedBooking.created_at).toLocaleString('id-ID')}
                </p>
              </div>
              <button
                onClick={() => setSelectedBooking(null)}
                className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-rose-50 rounded-xl transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              
              {/* Borrower Info (Raw for admin) */}
              <div className="p-4 bg-white rounded-xl border border-[#C50337]/30 space-y-2">
                <span className="font-bold text-[#B45309] uppercase tracking-wider block text-[10px]">Identitas Lengkap Peminjam:</span>
                <div>Nama: <strong className="text-slate-900 text-sm">{selectedBooking.borrower_name}</strong></div>
                <div>NIM / NIP: <strong className="text-slate-700 font-mono">{selectedBooking.borrower_nim}</strong></div>
                <div>No. WhatsApp: <strong className="text-[#B45309] font-mono font-bold">{selectedBooking.borrower_phone}</strong></div>
                <div>Email: <strong className="text-slate-800">{selectedBooking.borrower_email}</strong></div>
                <div>Organisasi / UKM: <strong className="text-slate-900">{selectedBooking.organization}</strong></div>
              </div>

              {/* Event & Schedule */}
              <div className="p-4 bg-white rounded-xl border border-[#C50337]/30 space-y-2">
                <span className="font-bold text-[#B45309] uppercase tracking-wider block text-[10px]">Rincian Jadwal & Sarana:</span>
                <div>Acara: <strong className="text-slate-900 text-sm">{selectedBooking.activity_name}</strong></div>
                <div>Tempat: <strong className="text-slate-700">{selectedBooking.venue_name || 'Hanya Pinjam Alat'}</strong></div>
                <div>Tanggal: <strong className="text-slate-900">{selectedBooking.start_date}</strong></div>
                <div>Waktu: <strong className="text-[#B45309]">{selectedBooking.start_time.substring(0, 5)} - {selectedBooking.end_time.substring(0, 5)} WITA ({selectedBooking.duration_hours} Jam)</strong></div>
                <div>Tujuan: <p className="text-slate-700 mt-1">{selectedBooking.activity_purpose}</p></div>
              </div>

            </div>

            {/* Equipments Borrowed List */}
            <div className="p-4 bg-white rounded-xl border border-[#C50337]/30 space-y-2">
              <span className="font-bold text-[#B45309] uppercase tracking-wider block text-[10px]">Daftar Alat Olahraga Dipinjam:</span>
              {selectedBooking.equipments && selectedBooking.equipments.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selectedBooking.equipments.map((eq, idx) => (
                    <div key={idx} className="p-2 bg-white rounded-lg border border-[#C50337]/25 flex justify-between text-xs">
                      <span className="text-slate-900 font-medium">{eq.equipment_name}</span>
                      <span className="text-[#B45309] font-mono font-bold">{eq.quantity} {eq.unit || 'pcs'}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-600/60 italic">Tidak ada alat yang dipinjam.</p>
              )}
            </div>

            {/* Letter File Status & Download */}
            <div className="p-4 bg-white rounded-xl border border-[#C50337]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold text-[#B45309] uppercase tracking-wider block">Status Berkas Surat Peminjaman:</span>
                <div className="flex items-center gap-2 mt-1">
                  {getLetterBadge(selectedBooking.letter_status)}
                  {selectedBooking.letter_file && (
                    <a
                      href={`http://localhost:8080/${selectedBooking.letter_file}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-slate-700 hover:underline flex items-center gap-1 font-bold"
                    >
                      <span>Buka File Surat</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[#B45309]" />
                    </a>
                  )}
                </div>
              </div>

              {/* Quick Update Letter Status */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleUpdateLetter('terverifikasi')}
                  className="px-3 py-1.5 rounded-lg bg-[#C50337]/25 text-slate-700 border border-[#FEB42F]/40 text-xs font-bold hover:bg-[#C50337]/40 transition"
                >
                  Tandai Berkas Valid
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateLetter('ditolak')}
                  className="px-3 py-1.5 rounded-lg bg-red-50 text-red-700 border border-red-500/30 text-xs font-semibold hover:bg-red-100 transition"
                >
                  Tolak Berkas
                </button>
              </div>
            </div>

            {/* Action Notes Input */}
            <div>
              <label className="block text-xs font-bold text-[#B45309] uppercase tracking-wider mb-1.5">
                Catatan Petugas Admin (Akan Terlihat oleh Peminjam Saat Cek Status)
              </label>
              <textarea
                rows={2}
                placeholder="Tuliskan catatan verifikasi, instruksi pengambilan kunci/alat, atau alasan penolakan..."
                value={actionNotes}
                onChange={(e) => setActionNotes(e.target.value)}
                className="w-full bg-white border border-[#C50337]/35 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#FEB42F]"
              />
            </div>

            {/* Action Buttons */}
            <div className="pt-2 border-t border-[#C50337]/25 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {selectedBooking.status === 'disetujui' && (
                  <button
                    onClick={() => handleUpdateStatus('selesai')}
                    disabled={processing}
                    className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-slate-900 text-xs font-bold transition border border-[#C50337]/30"
                  >
                    Tandai Selesai
                  </button>
                )}
                {selectedBooking.status !== 'dibatalkan' && (
                  <button
                    onClick={() => handleUpdateStatus('dibatalkan')}
                    disabled={processing}
                    className="px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-500/30 text-xs font-semibold transition"
                  >
                    Batalkan
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => handleVerify('reject')}
                  disabled={processing}
                  className="px-4 py-2 rounded-xl bg-red-100 hover:bg-red-800 text-white text-xs font-bold transition flex items-center gap-1.5 border border-red-500/40"
                >
                  <XCircle className="w-4 h-4 text-red-700" />
                  <span>Tolak Pengajuan</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleVerify('approve')}
                  disabled={processing}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#C50337] to-[#9F022B] hover:from-[#df0e46] hover:to-[#C50337] text-white text-xs font-bold transition flex items-center gap-1.5 border border-[#FEB42F]/50 shadow-md shadow-[#C50337]/35"
                >
                  {processing ? <Loader2 className="w-4 h-4 animate-spin text-current" /> : <CheckCircle2 className="w-4 h-4 text-current" />}
                  <span>Setujui Peminjaman</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
