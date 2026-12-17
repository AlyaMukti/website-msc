import React, { useState, useEffect } from 'react';
import { 
  CheckCircle, 
  XCircle, 
  Calendar, 
  Clock, 
  MapPin, 
  Package, 
  ArrowRight, 
  Loader2,
  AlertTriangle,
  Flame
} from 'lucide-react';
import { apiService } from '../services/api';
import type { Venue, Equipment } from '../types';

interface AvailabilityCheckerProps {
  onProceedToBooking: (data: {
    venue_id?: number | null;
    start_date: string;
    start_time: string;
    end_time: string;
    equipments: Array<{ equipment_id: number; quantity: number }>;
  }) => void;
}

export const AvailabilityChecker: React.FC<AvailabilityCheckerProps> = ({ onProceedToBooking }) => {
  const [venues, setVenues] = useState<Venue[]>([]);
  const [equipmentsList, setEquipmentsList] = useState<Equipment[]>([]);

  // Form states
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState<string>('16:00');
  const [endTime, setEndTime] = useState<string>('18:00');
  const [selectedVenueId, setSelectedVenueId] = useState<string>('');
  const [selectedEquipments, setSelectedEquipments] = useState<{ [eqId: number]: number }>({});

  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [vData, eData] = await Promise.all([
          apiService.getVenues(),
          apiService.getEquipments(),
        ]);
        setVenues(vData);
        setEquipmentsList(eData);
      } catch (err) {
        console.error('Failed to load options', err);
      }
    };
    loadData();
  }, []);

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

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setResult(null);

    if (!selectedVenueId && Object.keys(selectedEquipments).length === 0) {
      setErrorMsg('Pilih minimal satu tempat olahraga atau satu alat olahraga yang ingin diperiksa.');
      return;
    }

    if (startTime >= endTime) {
      setErrorMsg('Jam selesai harus lebih akhir daripada jam mulai.');
      return;
    }

    setLoading(true);
    try {
      const eqPayload = Object.entries(selectedEquipments).map(([id, qty]) => ({
        equipment_id: Number(id),
        quantity: qty,
      }));

      const res = await apiService.checkAvailability({
        venue_id: selectedVenueId ? Number(selectedVenueId) : null,
        start_date: selectedDate,
        start_time: startTime,
        end_time: endTime,
        equipments: eqPayload,
      });

      setResult(res);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Gagal memeriksa ketersediaan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FEB42F]/15 text-[#B45309] text-xs font-bold border border-[#FEB42F]/30 mb-1">
          <Flame className="w-3.5 h-3.5" />
          <span>Deteksi Bentrok Jadwal Cepat MSC</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Pengecekan Ketersediaan Realtime
        </h2>
        <p className="text-slate-800/80 text-sm max-w-xl mx-auto">
          Cek ketersediaan lapangan dan stok alat olahraga MSC sebelum mengajukan peminjaman. Sistem otomatis mendeteksi bentrok jadwal peminjaman lain.
        </p>
      </div>

      {/* Form Card */}
      <form onSubmit={handleCheck} className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6 border border-[#C50337]/30 shadow-2xl">
        
        {/* Date and Time Selector */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#B45309] uppercase tracking-wider mb-2">
              <Calendar className="w-3.5 h-3.5 inline mr-1 text-[#B45309]" />
              Tanggal Rencana
            </label>
            <input
              type="date"
              required
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full bg-white border border-[#C50337]/35 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#FEB42F]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#B45309] uppercase tracking-wider mb-2">
              <Clock className="w-3.5 h-3.5 inline mr-1 text-emerald-700" />
              Jam Mulai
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
              <Clock className="w-3.5 h-3.5 inline mr-1 text-[#C50337]" />
              Jam Selesai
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

        {/* Venue Selector */}
        <div>
          <label className="block text-xs font-bold text-[#B45309] uppercase tracking-wider mb-2">
            <MapPin className="w-3.5 h-3.5 inline mr-1 text-[#B45309]" />
            Pilih Tempat Olahraga (Opsional jika hanya meminjam alat)
          </label>
          <select
            value={selectedVenueId}
            onChange={(e) => setSelectedVenueId(e.target.value)}
            className="w-full bg-white border border-[#C50337]/35 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#FEB42F]"
          >
            <option value="">-- Tanpa Tempat / Hanya Peminjaman Alat --</option>
            {venues.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} ({v.category} - Kapasitas {v.capacity} org)
              </option>
            ))}
          </select>
        </div>

        {/* Equipments Quantity Selector */}
        <div>
          <label className="block text-xs font-bold text-[#B45309] uppercase tracking-wider mb-2">
            <Package className="w-3.5 h-3.5 inline mr-1 text-[#B45309]" />
            Pilih Alat Olahraga & Kuantitas yang Dibutuhkan
          </label>

          <div className="space-y-4 bg-white p-3 rounded-xl border border-[#C50337]/25">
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
                  className={`p-3 rounded-xl border transition ${
                    currentQty > 0 
                      ? 'bg-[#C50337]/25 border-[#FEB42F] text-slate-900 shadow-md shadow-[#C50337]/20' 
                      : 'bg-white border-[#C50337]/20'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold text-slate-900 line-clamp-1">{eq.name}</span>
                    <span className="text-[10px] text-[#B45309] font-mono font-semibold">{eq.status === 'maintenance' ? 'Rusak / tidak tersedia' : 'Stok simulasi: ' + eq.total_stock}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      max={eq.total_stock}
                      disabled={eq.status !== 'tersedia' || eq.condition_status !== 'baik'}
                      value={currentQty}
                      onChange={(e) => handleEquipmentChange(eq.id, parseInt(e.target.value) || 0)}
                      className="w-20 bg-white border border-[#C50337]/40 rounded-lg px-2 py-1 text-xs text-slate-900 text-center focus:outline-none focus:border-[#FEB42F]"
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
        </div>

        {/* Error message */}
        {errorMsg && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-500/40 text-red-800 text-sm flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 shrink-0 text-red-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Submit Check Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#C50337] to-[#9F022B] hover:from-[#df0e46] hover:to-[#C50337] text-white font-extrabold text-sm shadow-lg shadow-[#C50337]/40 border border-[#FEB42F]/50 transition flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-current" />
              <span>Memeriksa ketersediaan jadwal & stok...</span>
            </>
          ) : (
            <span>Periksa Ketersediaan Jadwal & Stok</span>
          )}
        </button>

      </form>

      {/* Result Display Card */}
      {result && (
        <div className={`p-6 rounded-2xl border transition animate-scaleUp shadow-2xl ${
          result.is_available 
            ? 'bg-white border-[#FEB42F]' 
            : 'bg-white border-red-500/60'
        }`}>
          
          <div className="flex items-start gap-4">
            {result.is_available ? (
              <CheckCircle className="w-8 h-8 text-[#B45309] shrink-0" />
            ) : (
              <XCircle className="w-8 h-8 text-red-600 shrink-0" />
            )}

            <div className="space-y-4 flex-1">
              <div>
                <h3 className={`text-lg font-extrabold ${result.is_available ? 'text-slate-700' : 'text-red-700'}`}>
                  {result.is_available 
                    ? 'Slot & Stok Sarana Tersedia!' 
                    : 'Terjadi Bentrok Jadwal atau Stok Tidak Mencukupi'}
                </h3>
                <p className="text-xs text-slate-800/90 mt-1">
                  Pemeriksaan pada tanggal <strong className="text-slate-900">{selectedDate}</strong> pukul <strong className="text-[#B45309]">{startTime} - {endTime} WITA</strong>.
                </p>
              </div>

              {/* Venue check status */}
              {result.venue && result.venue.venue_name && (
                <div className="bg-white rounded-xl p-3 border border-[#C50337]/30 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">Tempat: {result.venue.venue_name}</span>
                    <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                      result.venue.is_available 
                        ? 'bg-[#C50337]/30 text-[#B45309] border border-[#FEB42F]/40' 
                        : 'bg-red-500/20 text-red-600 border border-red-500/30'
                    }`}>
                      {result.venue.is_available ? 'Tersedia' : 'Bentrok'}
                    </span>
                  </div>
                  {result.venue.conflict && (
                    <p className="text-xs text-red-700 mt-1">
                      Bentrok dengan: {result.venue.conflict.activity_name} ({result.venue.conflict.time}) - Kode: {result.venue.conflict.conflicting_booking_code}
                    </p>
                  )}
                </div>
              )}

              {/* Equipments check status */}
              {result.equipments && result.equipments.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-[#B45309] uppercase tracking-wider">Status Alat Olahraga:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {result.equipments.map((eqCheck: any, idx: number) => (
                      <div key={idx} className="bg-white rounded-xl p-2.5 border border-[#C50337]/25 text-xs flex justify-between items-center">
                        <div>
                          <span className="text-slate-900 font-semibold block">{eqCheck.equipment_name}</span>
                          <span className="text-[11px] text-slate-700/70">
                            Diminta: {eqCheck.requested_qty} | Sisa: {eqCheck.remaining_stock}
                          </span>
                        </div>
                        <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                          eqCheck.is_available ? 'bg-[#C50337]/30 text-[#B45309] border border-[#FEB42F]/30' : 'bg-red-500/20 text-red-600 border border-red-500/30'
                        }`}>
                          {eqCheck.is_available ? 'Cukup' : 'Kurang'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Button */}
              {result.is_available && (
                <div className="pt-2">
                  <button
                    onClick={() => onProceedToBooking({
                      venue_id: selectedVenueId ? Number(selectedVenueId) : null,
                      start_date: selectedDate,
                      start_time: startTime,
                      end_time: endTime,
                      equipments: Object.entries(selectedEquipments).map(([id, qty]) => ({
                        equipment_id: Number(id),
                        quantity: qty,
                      })),
                    })}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#C50337] to-[#9F022B] hover:from-[#df0e46] hover:to-[#C50337] text-white font-extrabold text-sm shadow-lg shadow-[#C50337]/40 border border-[#FEB42F]/40 transition"
                  >
                    <span>Lanjutkan ke Formulir Peminjaman</span>
                    <ArrowRight className="w-4 h-4 text-current" />
                  </button>
                </div>
              )}

            </div>
          </div>

        </div>
      )}

    </div>
  );
};
