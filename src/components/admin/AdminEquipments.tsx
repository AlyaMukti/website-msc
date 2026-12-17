import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, RefreshCw, X } from 'lucide-react';
import { apiService } from '../../services/api';
import type { Equipment } from '../../types';

export const AdminEquipments: React.FC = () => {
  const [equipments, setEquipments] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Modal Create / Edit
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [editingEquipment, setEditingEquipment] = useState<Equipment | null>(null);

  // Form Fields
  const [name, setName] = useState<string>('');
  const [category, setCategory] = useState<string>('Set Latihan Rutin');
  const [totalStock, setTotalStock] = useState<number>(1);
  const [unit, setUnit] = useState<string>('set');
  const [rentalFee, setRentalFee] = useState<number>(15000);
  const [maxBorrowDays, setMaxBorrowDays] = useState<number>(1);
  const [conditionStatus, setConditionStatus] = useState<'baik' | 'perlu_perbaikan' | 'rusak'>('baik');
  const [description, setDescription] = useState<string>('');
  const [status, setStatus] = useState<'tersedia' | 'maintenance' | 'habis'>('tersedia');
  const [submitting, setSubmitting] = useState<boolean>(false);

  const fetchEquipments = async () => {
    setLoading(true);
    try {
      const data = await apiService.adminGetEquipments();
      setEquipments(data);
    } catch (err) {
      console.error('Failed to load equipments', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEquipments();
  }, []);

  const openCreateModal = () => {
    setEditingEquipment(null);
    setName('');
    setCategory('Set Latihan Rutin');
    setTotalStock(1);
    setUnit('set');
    setRentalFee(15000);
    setMaxBorrowDays(1);
    setConditionStatus('baik');
    setDescription('');
    setStatus('tersedia');
    setModalOpen(true);
  };

  const openEditModal = (eq: Equipment) => {
    setEditingEquipment(eq);
    setName(eq.name);
    setCategory(eq.category);
    setTotalStock(eq.total_stock);
    setUnit(eq.unit);
    setRentalFee(eq.rental_fee ?? 15000);
    setMaxBorrowDays(eq.max_borrow_days ?? 1);
    setConditionStatus(eq.condition_status);
    setDescription(eq.description || '');
    setStatus(eq.status);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload: Partial<Equipment> = {
        name,
        category,
        total_stock: totalStock,
        unit,
        rental_fee: rentalFee,
        max_borrow_days: maxBorrowDays,
        condition_status: conditionStatus,
        description,
        status,
      };

      if (editingEquipment) {
        await apiService.adminUpdateEquipment(editingEquipment.id, payload);
      } else {
        await apiService.adminCreateEquipment(payload);
      }

      setModalOpen(false);
      fetchEquipments();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal menyimpan data alat.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus data alat olahraga ini?')) return;
    try {
      await apiService.adminDeleteEquipment(id);
      fetchEquipments();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal menghapus alat olahraga.');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#C50337]/25 gap-4">
        <div>
          <h3 className="text-xl font-extrabold text-slate-900">Data Stok Alat Olahraga MSC</h3>
          <p className="text-xs text-slate-600/80">Kelola jumlah stok, kondisi kelayakan, dan ketersediaan peralatan</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#C50337] to-[#9F022B] hover:from-[#df0e46] hover:to-[#C50337] text-white font-bold text-xs shadow-md border border-[#FEB42F]/40 transition"
          >
            <Plus className="w-4 h-4 text-current" />
            <span>Tambah Alat Baru</span>
          </button>
          <button
            onClick={fetchEquipments}
            className="p-2.5 rounded-xl bg-white hover:bg-rose-50 text-[#B45309] border border-[#C50337]/30 transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Equipments Table */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-[#C50337]/30 shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-700">
            <thead className="bg-white text-[#B45309] uppercase font-bold text-[10px] tracking-wider border-b border-[#C50337]/30">
              <tr>
                <th className="px-4 py-3.5">Nama Inventaris</th>
                <th className="px-4 py-3.5">Kategori</th>
                <th className="px-4 py-3.5 text-center">Stok</th>
                <th className="px-4 py-3.5 text-center">Biaya Sewa</th>
                <th className="px-4 py-3.5 text-center">Maks. Hari</th>
                <th className="px-4 py-3.5 text-center">Kondisi</th>
                <th className="px-4 py-3.5 text-center">Status</th>
                <th className="px-4 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C50337]/15 font-sans">
              {equipments.map((eq) => (
                <tr key={eq.id} className="hover:bg-rose-50">
                  <td className="px-4 py-3.5">
                    <div className="font-bold text-slate-900">{eq.name}</div>
                    {eq.description && (
                      <div className="text-[11px] text-slate-700/70 line-clamp-1">{eq.description}</div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700/80">{eq.category}</td>
                  <td className="px-4 py-3.5 text-center font-mono font-extrabold text-slate-700">
                    {eq.total_stock} {eq.unit}
                  </td>
                  <td className="px-4 py-3.5 text-center font-mono font-bold text-emerald-700">
                    Rp {(eq.rental_fee ?? 0).toLocaleString('id-ID')}
                  </td>
                  <td className="px-4 py-3.5 text-center text-slate-700/80">
                    {eq.max_borrow_days === 0 ? 'Batas hari belum dicantumkan' : `Maks ${eq.max_borrow_days} hari`}
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold capitalize ${
                      eq.condition_status === 'baik'
                        ? 'bg-[#C50337]/25 text-slate-700 border border-[#FEB42F]/40'
                        : eq.condition_status === 'perlu_perbaikan'
                        ? 'bg-amber-50 text-amber-700 border border-amber-500/40'
                        : 'bg-red-50 text-red-700 border border-red-500/40'
                    }`}>
                      {eq.condition_status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                      eq.status === 'tersedia'
                        ? 'bg-[#C50337]/25 text-[#B45309] border border-[#FEB42F]/30'
                        : 'bg-amber-50 text-amber-700'
                    }`}>
                      {eq.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEditModal(eq)}
                        className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-50 text-slate-700 text-xs font-bold flex items-center gap-1 border border-[#C50337]/30 transition"
                      >
                        <Edit2 className="w-3 h-3 text-[#B45309]" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDelete(eq.id)}
                        className="p-1 rounded-lg text-rose-600 hover:text-slate-900 hover:bg-rose-50 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Form */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md animate-fadeIn">
          <div className="bg-white border border-[#C50337]/50 w-full max-w-lg rounded-2xl shadow-2xl p-6 sm:p-8 space-y-5 animate-scaleUp">
            
            <div className="flex items-center justify-between pb-3 border-b border-[#C50337]/25">
              <h3 className="text-lg font-extrabold text-slate-900">
                {editingEquipment ? 'Edit Data Alat Olahraga' : 'Tambah Alat Olahraga Baru'}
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
                <label className="block text-[#B45309] font-bold mb-1">Nama Inventaris *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Set Latrut Voli"
                  className="w-full bg-white border border-[#C50337]/40 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:border-[#FEB42F]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#B45309] font-bold mb-1">Kategori *</label>
                  <input
                    type="text"
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Set Latihan Rutin / Elektronik"
                    className="w-full bg-white border border-[#C50337]/40 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-[#FEB42F]"
                  />
                </div>

                <div>
                  <label className="block text-[#B45309] font-bold mb-1">Satuan *</label>
                  <input
                    type="text"
                    required
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="set / unit / pcs"
                    className="w-full bg-white border border-[#C50337]/40 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-[#FEB42F]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[#B45309] font-bold mb-1">Stok *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={totalStock}
                    onChange={(e) => setTotalStock(parseInt(e.target.value) || 0)}
                    className="w-full bg-white border border-[#C50337]/40 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-[#FEB42F]"
                  />
                </div>

                <div>
                  <label className="block text-[#B45309] font-bold mb-1">Biaya Sewa (Rp) *</label>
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
                  <label className="block text-[#B45309] font-bold mb-1">Maks. Hari</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={maxBorrowDays}
                    onChange={(e) => setMaxBorrowDays(parseInt(e.target.value) || 1)}
                    className="w-full bg-white border border-[#C50337]/40 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-[#FEB42F]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#B45309] font-bold mb-1">Kondisi Alat *</label>
                  <select
                    value={conditionStatus}
                    onChange={(e) => setConditionStatus(e.target.value as any)}
                    className="w-full bg-white border border-[#C50337]/40 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-[#FEB42F]"
                  >
                    <option value="baik">Kondisi Baik</option>
                    <option value="perlu_perbaikan">Perlu Perbaikan</option>
                    <option value="rusak">Rusak</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#B45309] font-bold mb-1">Status Ketersediaan *</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full bg-white border border-[#C50337]/40 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-[#FEB42F]"
                  >
                    <option value="tersedia">Tersedia</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="habis">Habis</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[#B45309] font-bold mb-1">Deskripsi & Catatan Isi</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Isi set, spesifikasi, catatan kondisi..."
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
                  Simpan Alat
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};
