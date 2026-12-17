import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, MapPin, Users, RefreshCw, X } from 'lucide-react';
import { apiService } from '../../services/api';
import type { Venue } from '../../types';

export const AdminVenues: React.FC = () => {
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Modal Create / Edit
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [editingVenue, setEditingVenue] = useState<Venue | null>(null);

  // Form Fields
  const [name, setName] = useState<string>('');
  const [category, setCategory] = useState<'Indoor' | 'Outdoor'>('Outdoor');
  const [capacity, setCapacity] = useState<number>(100);
  const [location, setLocation] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [rules, setRules] = useState<string>('');
  const [rentalFee, setRentalFee] = useState<number>(5000);
  const [status, setStatus] = useState<'tersedia' | 'maintenance' | 'nonaktif'>('tersedia');
  const [submitting, setSubmitting] = useState<boolean>(false);

  const fetchVenues = async () => {
    setLoading(true);
    try {
      const data = await apiService.adminGetVenues();
      setVenues(data);
    } catch (err) {
      console.error('Failed to load venues', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVenues();
  }, []);

  const openCreateModal = () => {
    setEditingVenue(null);
    setName('');
    setCategory('Outdoor');
    setCapacity(100);
    setLocation('');
    setDescription('');
    setRules('');
    setRentalFee(5000);
    setStatus('tersedia');
    setModalOpen(true);
  };

  const openEditModal = (v: Venue) => {
    setEditingVenue(v);
    setName(v.name);
    setCategory(v.category);
    setCapacity(v.capacity);
    setLocation(v.location);
    setDescription(v.description || '');
    setRules(v.rules || '');
    setRentalFee(v.rental_fee ?? 5000);
    setStatus(v.status);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload: Partial<Venue> = {
        name,
        category,
        capacity,
        location,
        description,
        rules,
        rental_fee: rentalFee,
        status,
      };

      if (editingVenue) {
        await apiService.adminUpdateVenue(editingVenue.id, payload);
      } else {
        await apiService.adminCreateVenue(payload);
      }

      setModalOpen(false);
      fetchVenues();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal menyimpan data tempat.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus data tempat olahraga ini?')) return;
    try {
      await apiService.adminDeleteVenue(id);
      fetchVenues();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal menghapus tempat olahraga.');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#C50337]/25 gap-4">
        <div>
          <h3 className="text-xl font-extrabold text-slate-900">Data Tempat & Fasilitas Olahraga MSC</h3>
          <p className="text-xs text-slate-600/80">Kelola lapangan indoor, outdoor, dan status pemeliharaan fasilitas</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#C50337] to-[#9F022B] hover:from-[#df0e46] hover:to-[#C50337] text-white font-bold text-xs shadow-md border border-[#FEB42F]/40 transition"
          >
            <Plus className="w-4 h-4 text-current" />
            <span>Tambah Tempat Olahraga</span>
          </button>
          <button
            onClick={fetchVenues}
            className="p-2.5 rounded-xl bg-white hover:bg-rose-50 text-[#B45309] border border-[#C50337]/30 transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Grid of Venues */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {venues.map((v) => (
          <div key={v.id} className="glass-panel p-5 rounded-2xl border-[#C50337]/30 space-y-4 relative flex flex-col justify-between shadow-xl">
            <div className="space-y-2">
              <div className="flex justify-between items-start">
                <span className="px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase bg-[#C50337]/25 text-slate-700 border border-[#FEB42F]/30">
                  {v.category}
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${
                  v.status === 'tersedia' 
                    ? 'bg-[#C50337]/25 text-slate-700 border border-[#FEB42F]' 
                    : 'bg-amber-50 text-amber-700 border border-amber-500/40'
                }`}>
                  {v.status}
                </span>
              </div>

              <h4 className="text-lg font-extrabold text-slate-900">{v.name}</h4>
              <p className="text-xs text-slate-700/80 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
                <span>{v.location}</span>
              </p>

              <p className="text-xs text-slate-700/80 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
                <span>Kapasitas: <strong className="text-slate-900">{v.capacity ? v.capacity + ' orang' : 'Belum dicantumkan'}</strong></span>
              </p>

              <p className="text-xs text-emerald-700 flex items-center gap-1.5 font-bold">
                <span className="text-[#B45309]">Rp</span>
                <span>{(v.rental_fee ?? 5000).toLocaleString('id-ID')} / pemakaian (biaya pemeliharaan)</span>
              </p>

              {v.description && (
                <p className="text-xs text-slate-700/70 line-clamp-2 pt-2 border-t border-[#C50337]/20">
                  {v.description}
                </p>
              )}
            </div>

            <div className="pt-4 border-t border-[#C50337]/20 flex items-center justify-end gap-2">
              <button
                onClick={() => openEditModal(v)}
                className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-50 text-slate-700 text-xs font-bold flex items-center gap-1.5 border border-[#C50337]/30 transition"
              >
                <Edit2 className="w-3.5 h-3.5 text-[#B45309]" />
                <span>Edit</span>
              </button>
              <button
                onClick={() => handleDelete(v.id)}
                className="p-1.5 rounded-lg text-rose-600 hover:text-slate-900 hover:bg-rose-50 transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Form */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md animate-fadeIn">
          <div className="bg-white border border-[#C50337]/50 w-full max-w-lg rounded-2xl shadow-2xl p-6 sm:p-8 space-y-5 animate-scaleUp">
            
            <div className="flex items-center justify-between pb-3 border-b border-[#C50337]/25">
              <h3 className="text-lg font-extrabold text-slate-900">
                {editingVenue ? 'Edit Tempat Olahraga' : 'Tambah Tempat Olahraga Baru'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 text-slate-600 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-[#B45309] font-bold mb-1">Nama Tempat Olahraga *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Lapangan Tenis MSC"
                  className="w-full bg-white border border-[#C50337]/40 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:border-[#FEB42F]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#B45309] font-bold mb-1">Kategori *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full bg-white border border-[#C50337]/40 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-[#FEB42F]"
                  >
                    <option value="Outdoor">Outdoor</option>
                    <option value="Indoor">Indoor</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#B45309] font-bold mb-1">Kapasitas (Orang) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={capacity}
                    onChange={(e) => setCapacity(parseInt(e.target.value) || 0)}
                    className="w-full bg-white border border-[#C50337]/40 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-[#FEB42F]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#B45309] font-bold mb-1">Lokasi / Area *</label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Contoh: Sayap Barat Gedung Olahraga MSC"
                  className="w-full bg-white border border-[#C50337]/40 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:border-[#FEB42F]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#B45309] font-bold mb-1">Biaya Pemeliharaan (Rp) *</label>
                  <input
                    type="number"
                    min="0"
                    step="500"
                    required
                    value={rentalFee}
                    onChange={(e) => setRentalFee(parseInt(e.target.value) || 0)}
                    className="w-full bg-white border border-[#C50337]/40 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-[#FEB42F]"
                  />
                </div>

                <div>
                  <label className="block text-[#B45309] font-bold mb-1">Status Operasional *</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full bg-white border border-[#C50337]/40 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-[#FEB42F]"
                  >
                    <option value="tersedia">Tersedia</option>
                    <option value="maintenance">Maintenance / Perbaikan</option>
                    <option value="nonaktif">Nonaktif</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[#B45309] font-bold mb-1">Deskripsi & Fasilitas</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Deskripsi spesifikasi lantai, pencahayaan, dll..."
                  className="w-full bg-white border border-[#C50337]/40 rounded-xl px-3.5 py-2 text-slate-900 focus:outline-none focus:border-[#FEB42F]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#C50337]/25">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-50 text-slate-700 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#C50337] to-[#9F022B] hover:from-[#df0e46] hover:to-[#C50337] text-white font-extrabold border border-[#FEB42F]/50 shadow-md transition"
                >
                  Simpan Tempat
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};
