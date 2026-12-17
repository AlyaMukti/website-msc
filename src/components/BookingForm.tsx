import React, { useState, useEffect } from 'react';
import { 
  PlusCircle, 
  User, 
  FileText, 
  Calendar, 
  MapPin, 
  Package, 
  Upload, 
  Check, 
  Copy, 
  AlertCircle, 
  Loader2,
  ShieldCheck,
  Flame
} from 'lucide-react';
import { PROTOTYPE_MODE } from '../services/prototype';
import { apiService } from '../services/api';
import type { Venue, Equipment } from '../types';

interface BookingFormProps {
  initialData?: {
    venue_id?: number | null;
    start_date: string;
    start_time: string;
    end_time: string;
    equipments: Array<{ equipment_id: number; quantity: number }>;
  } | null;
  onSuccess: (code: string) => void;
  onNavigateToTrack: (code: string) => void;
}

export const BookingForm: React.FC<BookingFormProps> = ({ 
  initialData, 
  onSuccess,
  onNavigateToTrack
}) => {
  const [venues, setVenues] = useState<Venue[]>([]);
  const [equipmentsList, setEquipmentsList] = useState<Equipment[]>([]);

  // Form Fields
  const [borrowerName, setBorrowerName] = useState<string>('');
  const [borrowerNim, setBorrowerNim] = useState<string>('');
  const [borrowerPhone, setBorrowerPhone] = useState<string>('');
  const [borrowerEmail, setBorrowerEmail] = useState<string>('');
  const [organization, setOrganization] = useState<string>('');
  const [activityName, setActivityName] = useState<string>('');
  const [activityPurpose, setActivityPurpose] = useState<string>('');

  const [startDate, setStartDate] = useState<string>(
    initialData?.start_date || new Date().toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState<string>(
    initialData?.start_date || new Date().toISOString().split('T')[0]
  );
  const [startTime, setStartTime] = useState<string>(initialData?.start_time || '15:30');
  const [endTime, setEndTime] = useState<string>(initialData?.end_time || '17:30');

  const [selectedVenueId, setSelectedVenueId] = useState<string>(
    initialData?.venue_id ? String(initialData.venue_id) : ''
  );

  const [selectedEquipments, setSelectedEquipments] = useState<{ [id: number]: number }>({});
  const [letterFile, setLetterFile] = useState<File | null>(null);
  const [agreeTerms, setAgreeTerms] = useState<boolean>(false);

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<any | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [vData, eData] = await Promise.all([
          apiService.getVenues(),
          apiService.getEquipments(),
        ]);
        setVenues(vData);
        setEquipmentsList(eData);

        if (initialData?.equipments) {
          const eqMap: { [id: number]: number } = {};
          initialData.equipments.forEach((item) => {
            eqMap[item.equipment_id] = item.quantity;
          });
          setSelectedEquipments(eqMap);
        }
      } catch (err) {
        console.error('Failed to load form options', err);
      }
    };
    loadData();
  }, [initialData]);

  const handleEquipmentChange = (eqId: number, qty: number) => {
    setSelectedEquipments((prev) => {
      const updated = { ...prev };
      if (qty <= 0) {
        delete updated[eqId];
      } else {
        updated[eqId] = qty;
      }
      return updated;
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 5 * 1024 * 1024) {
        setErrorMsg('Ukuran file maksimal 5 MB.');
        return;
      }
      setLetterFile(file);
      setErrorMsg(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!agreeTerms) {
      setErrorMsg('Harap setujui syarat & ketentuan peminjaman MSC.');
      return;
    }

    if (!selectedVenueId && Object.keys(selectedEquipments).length === 0) {
      setErrorMsg('Pilih minimal satu tempat olahraga atau satu alat olahraga yang dipinjam.');
      return;
    }

    if (startTime >= endTime) {
      setErrorMsg('Jam selesai harus lebih akhir dari jam mulai.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('borrower_name', borrowerName);
      formData.append('borrower_nim', borrowerNim);
      formData.append('borrower_phone', borrowerPhone);
      formData.append('borrower_email', borrowerEmail);
      formData.append('organization', organization);
      formData.append('activity_name', activityName);
      formData.append('activity_purpose', activityPurpose);
      formData.append('start_date', startDate);
      formData.append('end_date', endDate);
      formData.append('start_time', startTime);
      formData.append('end_time', endTime);

      if (selectedVenueId) {
        formData.append('venue_id', selectedVenueId);
      }

      const eqArray = Object.entries(selectedEquipments).map(([id, qty]) => ({
        equipment_id: Number(id),
        quantity: qty,
      }));
      formData.append('equipments', JSON.stringify(eqArray));

      if (letterFile) {
        formData.append('letter_file', letterFile);
      }

      const res = await apiService.createBooking(formData);
      setSuccessData(res.data);
      onSuccess(res.data.booking_code);
    } catch (err: any) {
      console.error(err);
      if (err.response?.data?.messages) {
        const msgs = Object.values(err.response.data.messages).join(' ');
        setErrorMsg(msgs);
      } else {
        setErrorMsg(err.response?.data?.message || 'Gagal mengajukan peminjaman. Periksa kembali input Anda.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyCode = () => {
    if (successData?.booking_code) {
      navigator.clipboard.writeText(successData.booking_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      
      {/* Title */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FEB42F]/15 text-[#B45309] text-xs font-bold border border-[#FEB42F]/30 mb-1">
          <Flame className="w-3.5 h-3.5" />
          <span>Fasilitas Resmi MIPA Sport Corner</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Formulir Pengajuan Peminjaman Sarana MSC
        </h2>
        <p className="text-slate-800/80 text-sm max-w-xl mx-auto">
          Silakan isi data penanggung jawab dan rincian kegiatan dengan benar. Sistem secara ketat memvalidasi jadwal untuk mencegah bentrok pemakaian.
        </p>
      </div>

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-6 sm:p-8 space-y-8 border border-[#C50337]/30 shadow-2xl">
        
        {/* Section 1: Identitas Peminjam */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#C50337]/25">
            <User className="w-5 h-5 text-[#B45309]" />
            <h3 className="text-base font-bold text-slate-900">1. Identitas Penanggung Jawab Peminjam</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#B45309] uppercase tracking-wider mb-2">
                Nama Lengkap Penanggung Jawab *
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Muhammad Ilham"
                value={borrowerName}
                onChange={(e) => setBorrowerName(e.target.value)}
                className="w-full bg-white border border-[#C50337]/35 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#FEB42F]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#B45309] uppercase tracking-wider mb-2">
                NIM / NIP *
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: 2108561022"
                value={borrowerNim}
                onChange={(e) => setBorrowerNim(e.target.value)}
                className="w-full bg-white border border-[#C50337]/35 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#FEB42F]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#B45309] uppercase tracking-wider mb-2">
                Nomor WhatsApp Aktif *
              </label>
              <input
                type="tel"
                required
                placeholder="Contoh: 081234567890"
                value={borrowerPhone}
                onChange={(e) => setBorrowerPhone(e.target.value)}
                className="w-full bg-white border border-[#C50337]/35 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#FEB42F]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#B45309] uppercase tracking-wider mb-2">
                Email Mahasiswa / Instansi *
              </label>
              <input
                type="email"
                required
                placeholder="Contoh: ilham@student.msc.ac.id"
                value={borrowerEmail}
                onChange={(e) => setBorrowerEmail(e.target.value)}
                className="w-full bg-white border border-[#C50337]/35 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#FEB42F]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#B45309] uppercase tracking-wider mb-2">
                Asal Lembaga / Organisasi / Himpunan / Unit *
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: HIMATIKA FMIPA / UKM Olahraga / Prodi Fisika"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                className="w-full bg-white border border-[#C50337]/35 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#FEB42F]"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Detail Kegiatan */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#C50337]/25">
            <FileText className="w-5 h-5 text-[#B45309]" />
            <h3 className="text-base font-bold text-slate-900">2. Rincian Kegiatan</h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#B45309] uppercase tracking-wider mb-2">
                Nama Kegiatan / Pertandingan *
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Latihan Rutin Futsal Angkatan 2024"
                value={activityName}
                onChange={(e) => setActivityName(e.target.value)}
                className="w-full bg-white border border-[#C50337]/35 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#FEB42F]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#B45309] uppercase tracking-wider mb-2">
                Tujuan & Deskripsi Peminjaman *
              </label>
              <textarea
                required
                rows={3}
                placeholder="Tuliskan tujuan peminjaman, jumlah peserta perkiraan, dan perlengkapan tambahan bila ada..."
                value={activityPurpose}
                onChange={(e) => setActivityPurpose(e.target.value)}
                className="w-full bg-white border border-[#C50337]/35 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#FEB42F]"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Waktu Peminjaman */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#C50337]/25">
            <Calendar className="w-5 h-5 text-[#B45309]" />
            <h3 className="text-base font-bold text-slate-900">3. Jadwal Tanggal & Jam Peminjaman</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#B45309] uppercase tracking-wider mb-2">
                Tanggal Mulai *
              </label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setEndDate(e.target.value);
                }}
                className="w-full bg-white border border-[#C50337]/35 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#FEB42F]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#B45309] uppercase tracking-wider mb-2">
                Tanggal Selesai *
              </label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-white border border-[#C50337]/35 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#FEB42F]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#B45309] uppercase tracking-wider mb-2">
                Jam Mulai *
              </label>
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full bg-white border border-[#C50337]/35 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#FEB42F]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#B45309] uppercase tracking-wider mb-2">
                Jam Selesai *
              </label>
              <input
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full bg-white border border-[#C50337]/35 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#FEB42F]"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Pilihan Tempat Olahraga */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#C50337]/25">
            <MapPin className="w-5 h-5 text-[#B45309]" />
            <h3 className="text-base font-bold text-slate-900">4. Pilihan Tempat Olahraga (MSC)</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            <div
              onClick={() => setSelectedVenueId('')}
              className={`p-4 rounded-xl border cursor-pointer transition ${
                selectedVenueId === ''
                  ? 'bg-[#C50337]/30 border-[#FEB42F] text-slate-900 shadow-lg shadow-[#C50337]/30'
                  : 'bg-white border-[#C50337]/20 text-slate-700 hover:border-[#FEB42F]/40'
              }`}
            >
              <div className="font-bold text-sm">Hanya Peminjaman Alat</div>
              <p className="text-xs text-slate-600/70 mt-1">Tidak menggunakan fasilitas lapangan MSC.</p>
            </div>

            {venues.map((v) => (
              <div
                key={v.id}
                onClick={() => setSelectedVenueId(String(v.id))}
                className={`p-4 rounded-xl border cursor-pointer transition ${
                  selectedVenueId === String(v.id)
                    ? 'bg-[#C50337]/30 border-[#FEB42F] text-slate-900 shadow-lg shadow-[#C50337]/30'
                    : 'bg-white border-[#C50337]/20 text-slate-700 hover:border-[#FEB42F]/40'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="font-bold text-sm text-slate-900">{v.name}</div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FEB42F]/15 border border-[#FEB42F]/30 text-[#B45309] font-bold">
                    {v.category}
                  </span>
                </div>
                <p className="text-xs text-slate-600/70 mt-1">{v.location}</p>
                <div className="text-[11px] text-slate-700 mt-2 font-mono">
                  Kapasitas: {v.capacity ? v.capacity + ' orang' : 'Belum dicantumkan'}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 5: Pilihan Alat Olahraga */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#C50337]/25">
            <Package className="w-5 h-5 text-[#B45309]" />
            <h3 className="text-base font-bold text-slate-900">5. Pilihan Alat Olahraga yang Dipinjam</h3>
          </div>

          {[
            { title: 'Barang satuan', items: equipmentsList.filter((eq) => eq.unit !== 'set') },
            { title: 'Paket set', items: equipmentsList.filter((eq) => eq.unit === 'set') },
          ].filter((group) => group.items.length > 0).map((group) => (
          <div key={group.title}>
            <h4 className="text-xs font-semibold text-slate-500 mb-2">
              {group.title} <span className="font-normal">({group.items.length})</span>
            </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {group.items.map((eq) => {
              const currentQty = selectedEquipments[eq.id] || 0;
              return (
                <div
                  key={eq.id}
                  className={`p-3.5 rounded-xl border transition ${
                    currentQty > 0
                      ? 'bg-[#C50337]/30 border-[#FEB42F] shadow-md shadow-[#C50337]/30'
                      : 'bg-white border-[#C50337]/20'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-sm font-bold text-slate-900">{eq.name}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-white text-[#B45309] font-mono font-bold border border-[#FEB42F]/30">
                      {eq.status === 'maintenance' ? 'Rusak / tidak tersedia' : (PROTOTYPE_MODE ? 'Stok simulasi: ' : 'Stok: ') + eq.total_stock}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600/70 mb-3">{eq.category}</p>

                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      max={eq.total_stock}
                      disabled={eq.status !== 'tersedia' || eq.condition_status !== 'baik'}
                      value={currentQty}
                      onChange={(e) => handleEquipmentChange(eq.id, parseInt(e.target.value) || 0)}
                      className="w-20 bg-white border border-[#C50337]/35 rounded-lg px-2 py-1.5 text-xs text-slate-900 text-center focus:outline-none focus:border-[#FEB42F]"
                    />
                    <span className="text-xs text-slate-700">{eq.unit}</span>
                  </div>
                </div>
              );
            })}
          </div>
          </div>
          ))}
        </div>

        {/* Section 6: Berkas Surat Peminjaman */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#C50337]/25">
            <Upload className="w-5 h-5 text-[#B45309]" />
            <h3 className="text-base font-bold text-slate-900">6. Unggah Berkas Surat Peminjaman (Opsional)</h3>
          </div>

          <div className="border-2 border-dashed border-[#C50337]/35 hover:border-[#FEB42F]/60 rounded-2xl p-6 text-center space-y-3 bg-white transition">
            <input
              type="file"
              id="letter_file_input"
              disabled={PROTOTYPE_MODE}
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileChange}
              className="hidden"
            />
            {PROTOTYPE_MODE && <p className="text-xs text-[#B45309]">Unggah surat belum diaktifkan dalam prototipe. Pengajuan dapat disimulasikan tanpa berkas.</p>}
            <label htmlFor="letter_file_input" className="cursor-pointer block space-y-2">
              <Upload className="w-8 h-8 text-[#B45309] mx-auto" />
              <div className="text-sm font-semibold text-slate-900">
                {letterFile ? (
                  <span className="text-slate-700 font-bold">{letterFile.name}</span>
                ) : (
                  <span>Klik untuk memilih berkas surat peminjaman (PDF, JPG, PNG)</span>
                )}
              </div>
              <p className="text-xs text-slate-600/60">Maksimal 5 MB. Jika belum memiliki berkas digital, surat fisik dapat diserahkan ke sekretariat MSC.</p>
            </label>
          </div>
        </div>

        {/* Section 7: Syarat & Ketentuan & Privacy Banner */}
        <div className="space-y-3 pt-2">
          <div className="flex items-start gap-3 bg-white p-4 rounded-xl border border-[#C50337]/25">
            <input
              type="checkbox"
              id="agree_terms"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              className="mt-1 w-4 h-4 rounded text-[#C50337] bg-white border-[#C50337] focus:ring-[#FEB42F]"
            />
            <label htmlFor="agree_terms" className="text-xs text-slate-800/90 leading-relaxed cursor-pointer">
              Saya menyetujui seluruh ketentuan pemakaian sarana di MIPA Sport Corner (MSC). Bertanggung jawab penuh terhadap kebersihan, ketertiban, dan keutuhan fasilitas atau alat yang dipinjam, serta bersedia mematuhi jadwal yang telah diverifikasi oleh admin MSC.
            </label>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-700/80 pl-1">
            <ShieldCheck className="w-4 h-4 text-[#B45309] shrink-0" />
            <span>Kerahasiaan data pribadi (NIM dan Nomor WhatsApp) Anda dijamin dan disamarkan pada tampilan umum.</span>
          </div>
        </div>

        {/* Error message */}
        {errorMsg && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-500/40 text-red-700 text-sm flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Submit Button */}
        <div className="pt-4">
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-[#C50337] to-[#9F022B] hover:from-[#df0e46] hover:to-[#C50337] text-white font-extrabold text-base shadow-xl shadow-[#C50337]/40 border border-[#FEB42F]/50 transition flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin text-current" />
                <span>Menyimpan pengajuan & memverifikasi jadwal...</span>
              </>
            ) : (
              <>
                <PlusCircle className="w-5 h-5 text-[#B45309]" />
                <span>Kirim Pengajuan Peminjaman MSC</span>
              </>
            )}
          </button>
        </div>

      </form>

      {/* Success Modal */}
      {successData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md animate-fadeIn">
          <div className="bg-white border border-[#C50337]/50 w-full max-w-lg rounded-2xl shadow-2xl p-6 sm:p-8 space-y-6 animate-scaleUp text-center">
            
            <div className="w-16 h-16 rounded-full bg-[#C50337]/25 border border-[#FEB42F]/50 text-[#B45309] flex items-center justify-center mx-auto shadow-lg shadow-[#C50337]/40">
              <Check className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-extrabold text-slate-900">
                Pengajuan Berhasil Dikirim!
              </h3>
              <p className="text-xs sm:text-sm text-slate-700">
                Simpan kode transaksi berikut untuk mengecek status persetujuan atau melakukan pembatalan.
              </p>
            </div>

            {/* Transaction Code Box */}
            <div className="p-4 rounded-xl bg-white border border-[#FEB42F]/40 flex items-center justify-between">
              <div className="text-left">
                <span className="text-[10px] text-[#B45309] uppercase tracking-widest font-bold block">Kode Transaksi:</span>
                <span className="text-xl font-mono font-extrabold text-slate-900 tracking-wider">
                  {successData.booking_code}
                </span>
              </div>
              <button
                onClick={handleCopyCode}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C50337] hover:bg-[#df0e46] text-xs font-bold text-white border border-[#FEB42F]/40 transition"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-current" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Tersalin' : 'Salin'}</span>
              </button>
            </div>

            {/* Quick summary */}
            <div className="bg-rose-50 rounded-xl p-3 text-xs text-slate-700 text-left space-y-1 border border-[#C50337]/25">
              <div>Kegiatan: <strong className="text-slate-900">{successData.activity_name}</strong></div>
              <div>Tanggal: <strong className="text-slate-900">{successData.start_date} ({successData.start_time} - {successData.end_time} WITA)</strong></div>
              <div>Status Berkas: <strong className="text-[#B45309] capitalize">{successData.letter_status.replace('_', ' ')}</strong></div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={() => {
                  const code = successData.booking_code;
                  setSuccessData(null);
                  onNavigateToTrack(code);
                }}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#C50337] to-[#9F022B] hover:from-[#df0e46] hover:to-[#C50337] text-white font-bold text-sm border border-[#FEB42F]/40 transition"
              >
                Pantau Status Pengajuan
              </button>
              <button
                onClick={() => setSuccessData(null)}
                className="px-5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-50 text-slate-700 text-sm font-medium transition border border-[#C50337]/25"
              >
                Tutup
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
