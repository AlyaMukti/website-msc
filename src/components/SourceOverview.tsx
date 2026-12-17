import { ExternalLink, ChevronDown } from 'lucide-react';
import source from '../data/msc2026.json';

const count = (status: string) => source.bookings.filter(b => b.source_status === status).length;

const stats = [
  { label: 'Total pengajuan', value: source.bookings.length, color: 'text-slate-900' },
  { label: 'Disetujui', value: count('Disetujui'), color: 'text-emerald-700' },
  { label: 'Tidak disetujui', value: count('Tidak disetujui'), color: 'text-red-700' },
  { label: 'Menunggu', value: count('Menunggu'), color: 'text-amber-700' },
  { label: 'Belum diisi', value: count(''), color: 'text-slate-500' },
];

const practices = [
  ['Voli, catur, tenis meja', 'Kamis sore', 'Lapangan MIPA 1'],
  ['Basket', 'Selasa malam', 'Lapangan MIPA 1'],
  ['Badminton', 'Minggu malam', 'Tidak dicantumkan'],
  ['Futsal', 'Jumat malam', 'Lapangan Full Colour'],
  ['E-sport', 'Sabtu malam', 'Online'],
];

const snapshotDate = new Date(source.snapshot_date + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

export function SourceOverview() {
  return (
    <section className="mb-8 rounded-lg border border-slate-200 bg-white text-sm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 p-5 border-b border-slate-200">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Data Peminjaman MSC 2026</h2>
        </div>
        <a
          href={source.source_url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 self-start shrink-0 px-3 py-1.5 rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50"
        >
          Buka spreadsheet
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Status summary */}
      <dl className="grid grid-cols-2 sm:grid-cols-5 divide-slate-200 border-b border-slate-200 sm:divide-x">
        {stats.map((s, i) => (
          <div key={s.label} className={`px-5 py-4 ${i === 0 ? 'col-span-2 sm:col-span-1' : ''}`}>
            <dt className="text-xs text-slate-500">{s.label}</dt>
            <dd className={`mt-1 text-2xl font-semibold tabular-nums ${s.color}`}>{s.value}</dd>
          </div>
        ))}
      </dl>

      {/* Rules, fees and routine practice */}
      <details className="group">
        <summary className="flex items-center justify-between cursor-pointer list-none px-5 py-3 font-medium text-slate-700 hover:bg-slate-50 [&::-webkit-details-marker]:hidden">
          Ketentuan, tarif, dan jadwal latihan rutin
          <ChevronDown className="w-4 h-4 text-slate-400 transition-transform group-open:rotate-180" />
        </summary>

        <div className="grid gap-6 px-5 pb-5 pt-2 md:grid-cols-2 text-slate-700">
          <div className="space-y-4">
            <div>
              <h3 className="font-medium text-slate-900">Ketentuan peminjaman</h3>
              <ul className="mt-2 space-y-1.5 list-disc pl-5">
                <li>Hubungi Sekretaris MSC 2026, Abdul Latif (081255468806), paling lambat H-3.</li>
                <li>Konfirmasi jika batal, saat mengambil, dan saat mengembalikan inventaris.</li>
                <li>Lapangan dan barang tidak bisa dipinjam saat latihan rutin MSC.</li>
                <li>Biaya pemeliharaan Lapangan MIPA 1 atau MIPA 2: Rp5.000 per penggunaan.</li>
                <li>Pembayaran inventaris ke Rifka Nurhaifa (085348812373), BNI 1906841530.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-slate-900">Latihan rutin</h3>
              <table className="mt-2 w-full text-left">
                <tbody className="divide-y divide-slate-100">
                  {practices.map(([sport, time, place]) => (
                    <tr key={sport}>
                      <td className="py-1.5 pr-3">{sport}</td>
                      <td className="py-1.5 pr-3 text-slate-500">{time}</td>
                      <td className="py-1.5 text-slate-500">{place}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-2 text-xs text-slate-500">Jam pasti tidak dicantumkan dan bisa berubah, jadi tetap konfirmasi ke sekretaris.</p>
            </div>
          </div>

          <div>
            <h3 className="font-medium text-slate-900">Tarif inventaris</h3>
            <table className="mt-2 w-full text-left">
              <tbody className="divide-y divide-slate-100">
                {source.equipments.map(e => (
                  <tr key={e.id}>
                    <td className="py-1.5 pr-3">{e.name}</td>
                    <td className="py-1.5 text-right tabular-nums">Rp{e.rental_fee.toLocaleString('id-ID')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-xs text-slate-500">HT dan tandu maksimal 3 hari. Jumlah stok tidak dicantumkan di sumber; stok 1 per jenis hanya asumsi simulasi.</p>
          </div>
        </div>
      </details>
    </section>
  );
}
