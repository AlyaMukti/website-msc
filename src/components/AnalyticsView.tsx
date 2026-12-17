import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { 
  BarChart3, 
  MapPin, 
  Package, 
  Zap, 
  CheckCircle2, 
  Sparkles,
  RefreshCw,
  Flame
} from 'lucide-react';
import { apiService } from '../services/api';
import type { DescriptiveAnalytics, AssociativeAnalytics } from '../types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

export const AnalyticsView: React.FC = () => {
  const [descriptive, setDescriptive] = useState<DescriptiveAnalytics | null>(null);
  const [associative, setAssociative] = useState<AssociativeAnalytics | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'descriptive' | 'associative'>('descriptive');

  // Slider filters for associative analysis
  const [minSupport, setMinSupport] = useState<number>(0.05);
  const [minConfidence, setMinConfidence] = useState<number>(0.25);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const [descData, assocData] = await Promise.all([
        apiService.getDescriptiveAnalytics(),
        apiService.getAssociativeAnalytics(minSupport, minConfidence),
      ]);
      setDescriptive(descData);
      setAssociative(assocData);
    } catch (err) {
      console.error('Failed to load analytics', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [minSupport, minConfidence]);

  // Chart 1: Most Borrowed Equipments (Crimson & Gold Palette)
  const equipmentChartData = {
    labels: descriptive?.equipments.map((e) => e.name) || [],
    datasets: [
      {
        label: 'Total Kuantitas Dipinjam',
        data: descriptive?.equipments.map((e) => Number(e.total_quantity_borrowed)) || [],
        backgroundColor: 'rgba(197, 3, 55, 0.85)',
        borderColor: '#FEB42F',
        borderWidth: 1.5,
        borderRadius: 8,
      },
      {
        label: 'Frekuensi Transaksi',
        data: descriptive?.equipments.map((e) => Number(e.borrow_frequency)) || [],
        backgroundColor: 'rgba(254, 180, 47, 0.85)',
        borderColor: '#B45309',
        borderWidth: 1.5,
        borderRadius: 8,
      },
    ],
  };

  // Chart 2: Most Popular Venues (Crimson & Gold Palette)
  const venueChartData = {
    labels: descriptive?.venues.map((v) => v.name) || [],
    datasets: [
      {
        label: 'Jumlah Peminjaman',
        data: descriptive?.venues.map((v) => Number(v.total_bookings)) || [],
        backgroundColor: 'rgba(197, 3, 55, 0.85)',
        borderColor: '#FEB42F',
        borderWidth: 1.5,
        borderRadius: 8,
      },
      {
        label: 'Total Jam Penggunaan',
        data: descriptive?.venues.map((v) => Number(v.total_hours)) || [],
        backgroundColor: 'rgba(254, 180, 47, 0.85)',
        borderColor: '#B45309',
        borderWidth: 1.5,
        borderRadius: 8,
      },
    ],
  };

  // Chart 3: Status Distribution Doughnut (MSC Red, Gold, Burgundy)
  const statusChartData = {
    labels: descriptive?.status_distribution.map((s) => s.label) || [],
    datasets: [
      {
        data: descriptive?.status_distribution.map((s) => s.count) || [],
        backgroundColor: [
          '#FEB42F', // Menunggu (Kuning Emas)
          '#C50337', // Disetujui (Merah MSC)
          '#7F1D1D', // Ditolak (Merah Gelap)
          '#4A0A17', // Selesai (Burgundy Noir)
          '#24040A', // Dibatalkan (Dark Red)
        ],
        borderColor: '#FFFFFF',
        borderWidth: 2,
      },
    ],
  };

  // Chart 4: Busiest Days
  const daysChartData = {
    labels: descriptive?.busiest_days.map((d) => d.day_name) || [],
    datasets: [
      {
        label: 'Frekuensi Peminjaman',
        data: descriptive?.busiest_days.map((d) => d.count) || [],
        backgroundColor: 'rgba(197, 3, 55, 0.8)',
        borderColor: '#FEB42F',
        borderWidth: 1.5,
        borderRadius: 8,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#334155',
          font: { size: 11, weight: 'bold' as const },
        },
      },
    },
    scales: {
      x: {
        ticks: { color: '#475569', font: { size: 10 } },
        grid: { color: 'rgba(197, 3, 55, 0.15)' },
      },
      y: {
        ticks: { color: '#475569', font: { size: 10 }, precision: 0 },
        grid: { color: 'rgba(197, 3, 55, 0.15)' },
      },
    },
  };

  return (
    <div className="space-y-8">
      <p className="text-xs text-[#B45309]">Statistik dari data lokal MSC 2026. Durasi dihitung per hari selama rentang peminjaman. Analisis alat hanya mencakup 11 jenis inventaris; transaksi ditolak/dibatalkan tidak dihitung sebagai penggunaan.</p>
      
      {/* Hero Header in Crimson & Gold */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#C50337]/80 via-rose-50 to-white border border-[#C50337]/35 p-6 md:p-8 shadow-2xl">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FEB42F]/15 text-[#B45309] text-xs font-bold border border-[#FEB42F]/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Kecerdasan Pola Data & Rekomendasi Operasional MSC</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Analisis Pola Peminjaman Fasilitas Olahraga
          </h1>
          <p className="text-sm text-slate-800/90 leading-relaxed">
            Kombinasi analisis deskriptif untuk mengukur utilisasi sarana serta analisis asosiatif (Market Basket Analysis) untuk menemukan kombinasi fasilitas yang sering digunakan bersamaan.
          </p>
        </div>

        {/* View Switcher Tabs */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            onClick={() => setActiveTab('descriptive')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition ${
              activeTab === 'descriptive'
                ? 'bg-gradient-to-r from-[#C50337] to-[#9F022B] text-white shadow-lg shadow-[#C50337]/40 border border-[#FEB42F]/50'
                : 'bg-white text-slate-700 hover:bg-rose-50 border border-[#C50337]/25'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-current" />
            <span>Analisis Deskriptif</span>
          </button>

          <button
            onClick={() => setActiveTab('associative')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition ${
              activeTab === 'associative'
                ? 'bg-gradient-to-r from-[#C50337] to-[#9F022B] text-white shadow-lg shadow-[#C50337]/40 border border-[#FEB42F]/50'
                : 'bg-white text-slate-700 hover:bg-rose-50 border border-[#C50337]/25'
            }`}
          >
            <Zap className="w-4 h-4 text-current" />
            <span>Analisis Asosiatif (Apriori Rules)</span>
          </button>

          <button
            onClick={fetchAnalytics}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-rose-50 text-slate-700 text-sm font-semibold border border-[#C50337]/35 transition ml-auto"
          >
            <RefreshCw className={`w-4 h-4 text-[#B45309] ${loading ? 'animate-spin' : ''}`} />
            <span>Perbarui Analisis</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      {descriptive && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="glass-panel p-4 rounded-xl border-[#C50337]/30 space-y-1">
            <span className="text-[11px] font-bold text-[#B45309] uppercase tracking-wider block">Total Transaksi</span>
            <div className="text-2xl font-extrabold text-slate-900">{descriptive.summary.total_transactions}</div>
            <p className="text-[10px] text-slate-700/70">Peminjaman tercatat</p>
          </div>

          <div className="glass-panel p-4 rounded-xl border-[#C50337]/30 space-y-1">
            <span className="text-[11px] font-bold text-[#B45309] uppercase tracking-wider block">Rata-rata Durasi</span>
            <div className="text-2xl font-extrabold text-slate-700">{descriptive.summary.avg_duration_hours} Jam</div>
            <p className="text-[10px] text-slate-700/70">Per peminjaman</p>
          </div>

          <div className="glass-panel p-4 rounded-xl border-[#C50337]/30 space-y-1">
            <span className="text-[11px] font-bold text-[#B45309] uppercase tracking-wider block">Waktu Tersibuk</span>
            <div className="text-sm font-extrabold text-slate-900 truncate mt-1">{descriptive.summary.busiest_slot}</div>
            <p className="text-[10px] text-slate-700/70">Puncak aktivitas</p>
          </div>

          <div className="glass-panel p-4 rounded-xl border-[#C50337]/30 space-y-1">
            <span className="text-[11px] font-bold text-[#B45309] uppercase tracking-wider block">Tempat Terpopuler</span>
            <div className="text-sm font-extrabold text-slate-900 truncate mt-1">{descriptive.summary.top_venue}</div>
            <p className="text-[10px] text-slate-700/70">Paling sering dipinjam</p>
          </div>

          <div className="glass-panel p-4 rounded-xl border-[#C50337]/30 space-y-1 col-span-2 sm:col-span-1">
            <span className="text-[11px] font-bold text-[#B45309] uppercase tracking-wider block">Alat Teratas</span>
            <div className="text-sm font-extrabold text-slate-900 truncate mt-1">{descriptive.summary.top_equipment}</div>
            <p className="text-[10px] text-slate-700/70">Kuantitas tertinggi</p>
          </div>
        </div>
      )}

      {/* TAB 1: DESCRIPTIVE ANALYSIS */}
      {activeTab === 'descriptive' && descriptive && (
        <div className="space-y-8 animate-fadeIn">
          
          {/* Charts Row 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Chart: Equipments */}
            <div className="glass-panel p-5 rounded-2xl border-[#C50337]/30 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Package className="w-5 h-5 text-[#B45309]" />
                  <h3 className="text-base font-bold text-slate-900">Alat Paling Sering Dipinjam</h3>
                </div>
                <span className="text-xs text-slate-700 font-medium">Kuantitas & Frekuensi</span>
              </div>
              <div className="h-72">
                <Bar data={equipmentChartData} options={chartOptions} />
              </div>
            </div>

            {/* Chart: Venues */}
            <div className="glass-panel p-5 rounded-2xl border-[#C50337]/30 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-[#B45309]" />
                  <h3 className="text-base font-bold text-slate-900">Tempat Olahraga Paling Populer</h3>
                </div>
                <span className="text-xs text-slate-700 font-medium">Jumlah Booking & Jam</span>
              </div>
              <div className="h-72">
                <Bar data={venueChartData} options={chartOptions} />
              </div>
            </div>

          </div>

          {/* Charts Row 2 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Status Distribution */}
            <div className="glass-panel p-5 rounded-2xl border-[#C50337]/30 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Distribusi Status Transaksi</h3>
                <span className="text-[11px] text-[#B45309]">Persentase</span>
              </div>
              <div className="h-56 flex items-center justify-center">
                <Doughnut data={statusChartData} options={{ responsive: true, maintainAspectRatio: false }} />
              </div>
            </div>

            {/* Busiest Days */}
            <div className="glass-panel p-5 rounded-2xl border-[#C50337]/30 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Hari Peminjaman Tersibuk</h3>
                <span className="text-[11px] text-[#B45309]">Senin - Minggu</span>
              </div>
              <div className="h-56">
                <Bar data={daysChartData} options={chartOptions} />
              </div>
            </div>

            {/* Time Slots & Durations */}
            <div className="glass-panel p-5 rounded-2xl border-[#C50337]/30 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Sebaran Sesi Waktu Peminjaman</h3>
              
              <div className="space-y-2 pt-2">
                {descriptive.time_slots.map((ts, idx) => (
                  <div key={idx} className="flex justify-between items-center p-2 rounded-lg bg-white border border-[#C50337]/20 text-xs">
                    <span className="text-slate-800 font-medium">{ts.name}</span>
                    <span className="px-2 py-0.5 rounded font-mono font-bold bg-[#C50337]/25 text-slate-700 border border-[#FEB42F]/30">
                      {ts.count} peminjaman
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-[#C50337]/20">
                <span className="text-[11px] font-bold text-[#B45309] uppercase tracking-wider block mb-2">Sebaran Durasi:</span>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {descriptive.duration_buckets.map((db, idx) => (
                    <div key={idx} className="bg-white p-2 rounded-lg border border-[#C50337]/20 flex justify-between">
                      <span className="text-slate-600/70">{db.label}:</span>
                      <strong className="text-slate-900 font-mono">{db.count}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>

          {/* Descriptive Tables Summary */}
          <div className="glass-panel p-6 rounded-2xl border-[#C50337]/30 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Tabel Ringkasan Peminjaman Sarana Olahraga MSC</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left text-slate-700">
                <thead className="bg-white text-[#B45309] uppercase font-bold text-[10px] tracking-wider border-b border-[#C50337]/30">
                  <tr>
                    <th className="px-4 py-3">Nama Alat / Fasilitas</th>
                    <th className="px-4 py-3">Kategori</th>
                    <th className="px-4 py-3">Stok Simulasi</th>
                    <th className="px-4 py-3">Frekuensi Dipinjam</th>
                    <th className="px-4 py-3">Total Unit Dipinjam</th>
                    <th className="px-4 py-3">Porsi Semua Transaksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C50337]/15 font-sans">
                  {descriptive.equipments.map((eq) => {
                    const total = descriptive.summary.total_transactions;
                    const ratio = total > 0 ? Math.round(Number(eq.borrow_frequency) / total * 100) : 0;
                    return (
                      <tr key={eq.id} className="hover:bg-rose-50">
                        <td className="px-4 py-3 font-bold text-slate-900">{eq.name}</td>
                        <td className="px-4 py-3 text-slate-700/80">{eq.category}</td>
                        <td className="px-4 py-3 font-mono text-slate-900">{eq.total_stock} {eq.unit}</td>
                        <td className="px-4 py-3 font-mono font-bold text-[#B45309]">{eq.borrow_frequency}x</td>
                        <td className="px-4 py-3 font-mono font-bold text-slate-700">{eq.total_quantity_borrowed}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-20 bg-rose-50 rounded-full h-1.5 overflow-hidden">
                              <div className="bg-gradient-to-r from-[#C50337] to-[#FEB42F] h-full rounded-full" style={{ width: `${ratio}%` }}></div>
                            </div>
                            <span className="font-mono text-[10px] text-[#B45309]">{ratio}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: ASSOCIATIVE ANALYSIS (APRIORI MARKET BASKET) */}
      {activeTab === 'associative' && associative && (
        <div className="space-y-8 animate-fadeIn">
          
          {/* Explanation Header */}
          <div className="glass-panel p-6 rounded-2xl border-[#C50337]/30 space-y-4">
            <div className="flex items-start gap-3">
              <Zap className="w-6 h-6 text-[#B45309] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">
                  Kaidah Asosiasi Peminjaman Bersamaan (Market Basket Analysis)
                </h3>
                <p className="text-xs text-slate-800/90 leading-relaxed">
                  Analisis asosiatif ini mengekstrak pola transaksi peminjam yang memilih tempat dan alat olahraga secara simultan. Kaidah diukur dengan tiga metrik standar: <strong>Support</strong> (seberapa sering kombinasi muncul), <strong>Confidence</strong> (tingkat kepastian konsekuen dipilih jika anteseden dipilih), dan <strong>Lift</strong> (kekuatan korelasi, nilai &gt; 1 menunjukkan hubungan positif saling mendorong).
                </p>
              </div>
            </div>

            {/* Sliders in Gold Accent */}
            <div className="pt-4 border-t border-[#C50337]/25 grid grid-cols-1 sm:grid-cols-2 gap-6 bg-white p-4 rounded-xl">
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-700 font-bold">Minimum Support (Ambang Batas Frekuensi):</span>
                  <span className="font-mono text-[#B45309] font-extrabold">{Math.round(minSupport * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.02"
                  max="0.4"
                  step="0.01"
                  value={minSupport}
                  onChange={(e) => setMinSupport(parseFloat(e.target.value))}
                  className="w-full accent-[#C50337] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-700 font-bold">Minimum Confidence (Tingkat Keyakinan):</span>
                  <span className="font-mono text-[#B45309] font-extrabold">{Math.round(minConfidence * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="0.9"
                  step="0.05"
                  value={minConfidence}
                  onChange={(e) => setMinConfidence(parseFloat(e.target.value))}
                  className="w-full accent-[#FEB42F] cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Insights & Recommendations Box */}
          <div className="p-6 rounded-2xl bg-gradient-to-r from-rose-50 via-rose-50 to-white border border-[#C50337]/40 space-y-3 shadow-xl">
            <div className="flex items-center gap-2 text-[#B45309] font-bold text-sm">
              <Flame className="w-5 h-5 text-[#C50337]" />
              <span>Insight Cerdas & Rekomendasi Operasional:</span>
            </div>
            <ul className="space-y-2 text-xs text-slate-800">
              {associative.insights.map((insight, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
                  <span>{insight}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Association Rules Table */}
          <div className="glass-panel p-6 rounded-2xl border-[#C50337]/30 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Daftar Kaidah Asosiasi (Apriori Rules)</h3>
                <p className="text-xs text-slate-600/80">Total kaidah terdeteksi: {associative.rules.length}</p>
              </div>
            </div>

            {associative.rules.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left text-slate-700">
                  <thead className="bg-white text-[#B45309] uppercase font-bold text-[10px] tracking-wider border-b border-[#C50337]/30">
                    <tr>
                      <th className="px-4 py-3">Anteseden (Pilihan Awal)</th>
                      <th className="px-4 py-3"></th>
                      <th className="px-4 py-3">Konsekuen (Sering Ikut Dipinjam)</th>
                      <th className="px-4 py-3 text-center">Support (%)</th>
                      <th className="px-4 py-3 text-center">Confidence (%)</th>
                      <th className="px-4 py-3 text-center">Nilai Lift</th>
                      <th className="px-4 py-3">Kekuatan Asosiasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#C50337]/20 font-sans">
                    {associative.rules.map((rule, idx) => (
                      <tr key={idx} className="hover:bg-rose-50">
                        <td className="px-4 py-3.5 font-bold text-slate-900">
                          <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-slate-900 border border-[#C50337]/35">
                            {rule.antecedent}
                          </span>
                        </td>
                        <td className="px-2 py-3.5 text-[#B45309] font-bold">➔</td>
                        <td className="px-4 py-3.5 font-bold text-slate-700">
                          <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-slate-700 border border-[#FEB42F]/40">
                            {rule.consequent}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-center font-bold text-slate-900">
                          {rule.support_percent}%
                        </td>
                        <td className="px-4 py-3.5 font-mono text-center font-extrabold text-[#B45309]">
                          {rule.confidence_percent}%
                        </td>
                        <td className="px-4 py-3.5 font-mono text-center font-extrabold text-slate-700">
                          {rule.lift}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            rule.lift > 1.2
                              ? 'bg-[#C50337]/30 text-slate-700 border border-[#FEB42F]'
                              : rule.lift >= 1.0
                              ? 'bg-[#FEB42F]/20 text-[#B45309] border border-[#FEB42F]/40'
                              : 'bg-slate-100 text-slate-600'
                          }`}>
                            {rule.correlation}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center text-slate-600 text-sm">
                Tidak ada aturan yang memenuhi ambang batas Support dan Confidence yang dipilih. Coba turunkan slider minimum support/confidence.
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
};
