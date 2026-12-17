import seed from '../data/msc2026.json';
import { AxiosError } from 'axios';
import type { AxiosAdapter } from 'axios';
export const PROTOTYPE_MODE = import.meta.env.VITE_DATA_MODE !== 'api';
const KEY = 'msc_prototype_2026_v2';
// Saved browser state is only reused while it was built from the current snapshot of the Sheets data.
const SEED_SIG = seed.snapshot_date + ':' + JSON.stringify(seed.bookings).length;
type Row = Record<string, any>;
type State = {
    bookings: Row[];
    venues: Row[];
    equipments: Row[];
};
const fresh = (): State => structuredClone({ bookings: seed.bookings, venues: seed.venues, equipments: seed.equipments });
function read(): State {
    try {
        localStorage.removeItem('msc_prototype_2026_v1');
        const saved = localStorage.getItem(KEY);
        if (saved) {
            const { sig, ...s } = JSON.parse(saved);
            if (sig === SEED_SIG)
                return s;
        }
    }
    catch { /* Original data remains usable if storage is unavailable. */ }
    return fresh();
}
function save(s: State) { try {
    localStorage.setItem(KEY, JSON.stringify({ sig: SEED_SIG, ...s }));
}
catch {
    throw new Error('Penyimpanan browser penuh atau tidak tersedia. Perubahan belum disimpan.');
} }
const labels: Row = { disetujui: 'Disetujui', ditolak: 'Tidak disetujui', menunggu_verifikasi: 'Menunggu verifikasi', selesai: 'Selesai', dibatalkan: 'Dibatalkan' };
// Rows whose approval column is empty in the sheet are queued for verification but labelled as in the sheet.
const statusLabel = (b: Row) => b.source_values && !b.source_status && b.status === 'menunggu_verifikasi' ? 'Belum diisi' : labels[b.status];
const active = (b: Row) => ['disetujui', 'menunggu_verifikasi'].includes(b.status);
const valid = (s: State) => s.bookings.filter(b => !['ditolak', 'dibatalkan'].includes(b.status));
const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const day = (d: string) => new Date(d + 'T00:00:00Z').getUTCDay();
const mask = (s: string) => s && s !== '-' ? s.slice(0, Math.min(4, Math.ceil(s.length / 2))) + '****' : '-';
function detail(s: State, b: Row) { const v = s.venues.find(v => v.id === b.venue_id); return { ...b, venue_name: v?.name || (b.source_values ? b.source_values[7] || 'Tempat tidak diisi' : 'Tidak Pinjam Lapangan'), venue_location: v?.location, venue_category: v?.category, borrower_nim_masked: mask(b.borrower_nim), borrower_phone_masked: mask(b.borrower_phone), borrower_email_masked: mask(b.borrower_email) }; }
function overlap(b: Row, q: Row) { return b.start_date <= (q.end_date || q.start_date) && b.end_date >= q.start_date && minutes(b.start_time) < minutes(q.end_time) && minutes(b.end_time) > minutes(q.start_time); }
function peakBooked(list: Row[], id: number, q: Row) {
    let peak = 0;
    for (let date = q.start_date; date <= (q.end_date || q.start_date); date = new Date(Date.parse(date) + 86400000).toISOString().slice(0, 10)) {
        const changes: [
            number,
            number
        ][] = [];
        for (const b of list.filter(b => b.start_date <= date && b.end_date >= date)) {
            const qty = (b.equipments || []).filter((x: Row) => x.equipment_id === id).reduce((n: number, x: Row) => n + x.quantity, 0);
            if (qty) {
                changes.push([Math.max(minutes(q.start_time), minutes(b.start_time)), qty], [Math.min(minutes(q.end_time), minutes(b.end_time)), -qty]);
            }
        }
        changes.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
        let used = 0;
        for (const [, delta] of changes) {
            used += delta;
            peak = Math.max(peak, used);
        }
    }
    return peak;
}
function availability(s: State, q: Row, exclude?: number) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(q.start_date || '') || !q.start_time || !q.end_time || (q.end_date && q.end_date < q.start_date) || minutes(q.end_time) <= minutes(q.start_time))
        throw new Error('Periksa tanggal dan jam peminjaman.');
    const list = s.bookings.filter(b => b.id !== exclude && active(b) && overlap(b, q));
    const v = s.venues.find(v => v.id === Number(q.venue_id));
    const conflict = list.find(b => b.venue_id === Number(q.venue_id));
    const quantities: Row = {};
    for (const x of q.equipments || [])
        quantities[x.equipment_id] = (quantities[x.equipment_id] || 0) + Number(x.quantity);
    const equipments = Object.entries(quantities).map(([id, quantity]) => { const e = s.equipments.find(e => e.id === Number(id)); const booked = peakBooked(list, Number(id), q); const remaining = e ? Math.max(0, e.total_stock - booked) : 0; const days = (Date.parse(q.end_date || q.start_date) - Date.parse(q.start_date)) / 86400000 + 1; const available = !!e && e.status === 'tersedia' && e.condition_status === 'baik' && Number.isInteger(quantity) && quantity > 0 && quantity <= remaining && (!e.max_borrow_days || days <= e.max_borrow_days); return { equipment_id: Number(id), equipment_name: e?.name || 'Alat tidak ditemukan', requested_qty: quantity, total_stock: e?.total_stock || 0, booked_qty: booked, remaining_stock: remaining, is_available: available, message: available ? 'Tersedia (stok simulasi).' : !e ? 'Alat tidak ditemukan.' : e.status !== 'tersedia' ? 'Alat sedang tidak dapat dipinjam / rusak.' : e.max_borrow_days && days > e.max_borrow_days ? `Maksimal ${e.max_borrow_days} hari.` : 'Stok tidak mencukupi.' }; });
    return { status: 'success', is_available: (!q.venue_id || !!v && v.status === 'tersedia' && !conflict) && equipments.every(e => e.is_available), venue: { venue_id: q.venue_id, venue_name: v?.name, is_available: !q.venue_id || !!v && v.status === 'tersedia' && !conflict, conflict: conflict ? { conflicting_booking_code: conflict.booking_code, activity_name: conflict.activity_name, time: conflict.start_time + ' - ' + conflict.end_time, status: conflict.status } : null, message: conflict ? 'Bentrok dengan ' + conflict.activity_name : q.venue_id && (!v || v.status !== 'tersedia') ? 'Lapangan tidak tersedia.' : 'Tidak ada bentrok pada data prototipe.' }, equipments };
}
function descriptive(s: State) {
    const bs = valid(s), n = bs.length, durations = bs.map(b => b.duration_hours), avg = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
    const venues: Row[] = s.venues.map(v => ({ ...v, total_bookings: bs.filter(b => b.venue_id === v.id).length, total_hours: bs.filter(b => b.venue_id === v.id).reduce((n, b) => n + b.duration_hours, 0) })).sort((a, b) => b.total_bookings - a.total_bookings);
    const equipments: Row[] = s.equipments.map(e => { const entries = bs.flatMap(b => b.equipments || []).filter(x => x.equipment_id === e.id); return { ...e, borrow_frequency: entries.length, total_quantity_borrowed: entries.reduce((n, x) => n + x.quantity, 0) }; }).sort((a, b) => b.total_quantity_borrowed - a.total_quantity_borrowed);
    const slots = [{ name: 'Pagi (06:00 - 11:00)', icon: 'sunrise', count: 0 }, { name: 'Siang (11:00 - 15:00)', icon: 'sun', count: 0 }, { name: 'Sore (15:00 - 18:00)', icon: 'sunset', count: 0 }, { name: 'Malam / dini hari', icon: 'moon', count: 0 }];
    bs.forEach(b => { const h = minutes(b.start_time) / 60; slots[h >= 6 && h < 11 ? 0 : h >= 11 && h < 15 ? 1 : h >= 15 && h < 18 ? 2 : 3].count++; });
    return { summary: { total_transactions: s.bookings.length, avg_duration_hours: Math.round(avg(durations) * 100) / 100, min_duration_hours: n ? Math.min(...durations) : 0, max_duration_hours: n ? Math.max(...durations) : 0, busiest_slot: [...slots].sort((a, b) => b.count - a.count)[0].name, top_venue: venues[0]?.name || '-', top_equipment: equipments[0]?.name || '-' }, venues, equipments, status_distribution: Object.entries(labels).map(([key, label]) => { const count = s.bookings.filter(b => b.status === key).length; return { status_key: key, label, count, percentage: s.bookings.length ? count / s.bookings.length * 100 : 0 }; }), busiest_days: ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'].map((name, i) => { const entries = bs.filter(b => day(b.start_date) === i); return { day_num: i + 1, day_name: name, count: entries.length, avg_duration: avg(entries.map(b => b.duration_hours)) }; }), time_slots: slots, duration_buckets: [{ label: '≤ 1 Jam', count: durations.filter(d => d <= 1).length }, { label: '> 1–2 Jam', count: durations.filter(d => d > 1 && d <= 2).length }, { label: '> 2–3 Jam', count: durations.filter(d => d > 2 && d <= 3).length }, { label: '> 3 Jam', count: durations.filter(d => d > 3).length }] };
}
function associative(s: State, support = 0.05, confidence = 0.25) {
    const baskets = valid(s).map(b => [...(b.venue_id ? ['Tempat: ' + s.venues.find(v => v.id === b.venue_id)?.name] : []), ...(b.equipments || []).map((e: Row) => 'Alat: ' + e.equipment_name)]);
    const total = baskets.length, counts: Row = {}, pairs: Row = {};
    for (const basket of baskets) {
        const items = [...new Set<string>(basket)];
        items.forEach(x => counts[x] = (counts[x] || 0) + 1);
        for (const a of items)
            for (const b of items)
                if (a !== b) {
                    const key = JSON.stringify([a, b]);
                    pairs[key] = (pairs[key] || 0) + 1;
                }
    }
    const rules = Object.entries(pairs).flatMap(([key, value]) => { const [a, b] = JSON.parse(key), count = Number(value), sup = count / total, conf = count / counts[a], lift = conf / (counts[b] / total); return sup >= support && conf >= confidence ? [{ antecedent: a, consequent: b, pair_count: count, support: sup, support_percent: sup * 100, confidence: conf, confidence_percent: conf * 100, lift: Math.round(lift * 100) / 100, correlation: lift > 1 ? 'Asosiasi positif' : lift < 1 ? 'Asosiasi negatif' : 'Independen' }] : []; }).sort((a, b) => b.confidence - a.confidence);
    return { total_transactions: total, rules, item_frequencies: Object.entries(counts).map(([item, count]) => ({ item, count, support: Number(count) / total, support_percent: Number(count) / total * 100 })).filter(i => i.support >= support), insights: [`Analisis ${total} transaksi yang tidak ditolak/dibatalkan; ${rules.length} aturan pasangan ditemukan.`, 'Alat historis di luar inventaris tetap ditampilkan pada rincian sumber, tetapi tidak dihitung sebagai stok inventaris.'] };
}
const demoUser = { id: 1, username: 'admin', name: 'Admin MSC', email: '', role: 'admin' };
export const prototypeAdapter: AxiosAdapter = async (config) => {
    try {
        const s = read(), path = (config.url || '').split('?')[0], method = config.method || 'get', p = config.params || {};
        const d: Row = config.data instanceof FormData ? Object.fromEntries(config.data.entries()) : typeof config.data === 'string' ? JSON.parse(config.data) : config.data || {};
        const ok = (data: unknown) => ({ status: 'success', data });
        let result: any;
        const fail = (m: string): never => { throw new Error(m); };
        const booking = (id: number) => s.bookings.find(b => b.id === id) || fail('Transaksi tidak ditemukan.');
        if (path === '/auth/login') {
            if (d.username !== 'admin' || d.password !== 'admin123')
                fail('Username atau password salah.');
            result = { status: 'success', token: 'msc-prototype-demo', user: demoUser };
        }
        else if (path === '/auth/me') {
            if (localStorage.getItem('msc_token') !== 'msc-prototype-demo')
                fail('Silakan masuk ke akun demo.');
            result = { user: demoUser };
        }
        else if (path === '/auth/logout')
            result = { message: 'Sesi demo berakhir.' };
        else if (path.startsWith('/admin/') && localStorage.getItem('msc_token') !== 'msc-prototype-demo')
            fail('Silakan masuk ke akun demo.');
        else if (path === '/venues')
            result = ok(s.venues.filter(v => v.status !== 'nonaktif'));
        else if (path === '/equipments')
            result = ok(s.equipments.filter(e => e.status !== 'habis'));
        else if (path === '/calendar')
            result = ok(s.bookings.filter(b => !['ditolak', 'dibatalkan'].includes(b.status) && (!p.venue_id || b.venue_id === Number(p.venue_id)) && (!p.status || b.status === p.status)).flatMap(b => { const events = []; const x = detail(s, b); for (let date = b.start_date; date <= b.end_date; date = new Date(Date.parse(date) + 86400000).toISOString().slice(0, 10)) {
                const end = b.end_time === '24:00' ? new Date(Date.parse(date) + 86400000).toISOString().slice(0, 10) + 'T00:00:00' : date + 'T' + b.end_time;
                events.push({ id: b.id + '-' + date, title: [x.venue_name, b.activity_name].filter(Boolean).join(' - '), start: date + 'T' + b.start_time, end, extendedProps: { activity_name: b.activity_name, booking_code: b.booking_code, borrower_name_masked: mask(b.borrower_name), borrower_nim_masked: mask(b.borrower_nim), organization: b.organization, venue_id: b.venue_id, venue_name: x.venue_name, venue_category: x.venue_category, start_time: b.start_time, end_time: b.end_time, duration_hours: b.duration_hours, status: b.status, status_label: statusLabel(b) } });
            } return events; }));
        else if (path === '/check-availability')
            result = availability(s, d);
        else if (path === '/bookings' && method === 'post') {
            const eq = typeof d.equipments === 'string' ? JSON.parse(d.equipments) : d.equipments || [];
            const q = { ...d, venue_id: d.venue_id ? Number(d.venue_id) : null, equipments: eq };
            if (!q.venue_id && !eq.length)
                fail('Pilih tempat atau alat yang dipinjam.');
            for (const key of ['borrower_name', 'borrower_nim', 'borrower_phone', 'organization', 'activity_name'])
                if (!String(d[key] || '').trim())
                    fail('Lengkapi data pengajuan.');
            const check = availability(s, q);
            if (!check.is_available)
                fail([check.venue.message, ...check.equipments.filter(e => !e.is_available).map(e => e.message)].join(' '));
            const file = d.letter_file;
            if (file?.size)
                fail('Unggah surat belum tersedia dalam prototipe. Kosongkan berkas untuk melanjutkan simulasi.');
            const id = Math.max(0, ...s.bookings.map(b => b.id)) + 1, code = 'MSC-' + new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Makassar' }).replaceAll('-', '') + '-' + crypto.randomUUID().slice(0, 8).toUpperCase();
            const b = { ...q, id, booking_code: code, status: 'menunggu_verifikasi', letter_status: 'belum_diserahkan', created_at: new Date().toISOString(), duration_hours: ((Date.parse(d.end_date || d.start_date) - Date.parse(d.start_date)) / 86400000 + 1) * (minutes(d.end_time) - minutes(d.start_time)) / 60, equipments: eq.map((e: Row) => ({ ...e, equipment_name: s.equipments.find(x => x.id === e.equipment_id)?.name, unit: s.equipments.find(x => x.id === e.equipment_id)?.unit })) };
            s.bookings.push(b);
            save(s);
            result = ok(b);
        }
        else if (path.startsWith('/bookings/track/')) {
            const b = s.bookings.find(b => b.booking_code === decodeURIComponent(path.split('/').pop()!)) || fail('Kode transaksi tidak ditemukan.');
            result = ok(detail(s, b));
        }
        else if (path.startsWith('/bookings/cancel/')) {
            const b = s.bookings.find(b => b.booking_code === decodeURIComponent(path.split('/').pop()!)) || fail('Kode transaksi tidak ditemukan.');
            if (!d.borrower_nim || ![b.borrower_nim, b.borrower_email].filter(Boolean).includes(d.borrower_nim))
                fail('NIM/email harus cocok.');
            if (b.status !== 'menunggu_verifikasi')
                fail('Hanya pengajuan menunggu verifikasi dapat dibatalkan.');
            b.status = 'dibatalkan';
            b.cancellation_reason = d.reason;
            save(s);
            result = ok(b);
        }
        else if (path === '/analytics/descriptive')
            result = ok(descriptive(s));
        else if (path === '/analytics/associative')
            result = ok(associative(s, Number(p.min_support ?? 0.05), Number(p.min_confidence ?? 0.25)));
        if (path.startsWith('/admin/') && result === undefined) {
            const [, , resource, idText, action] = path.split('/');
            const id = Number(idText);
            if (resource === 'bookings') {
                if (!idText)
                    result = ok(s.bookings.filter(b => (!p.status || b.status === p.status) && (!p.letter_status || b.letter_status === p.letter_status) && (!p.venue_id || b.venue_id === Number(p.venue_id)) && (!p.date || b.start_date <= p.date && b.end_date >= p.date) && (!p.search || [b.booking_code, b.borrower_name, b.borrower_nim, b.organization, b.activity_name, b.source_equipment].join(' ').toLowerCase().includes(p.search.toLowerCase()))).sort((a, b) => b.id - a.id).map(b => detail(s, b)));
                else {
                    const b = booking(id);
                    if (method === 'delete') {
                        s.bookings = s.bookings.filter(x => x.id !== id);
                        save(s);
                        result = ok(null);
                    }
                    else if (method === 'post') {
                        const status = action === 'verify' ? (d.action === 'approve' ? 'disetujui' : d.action === 'reject' ? 'ditolak' : fail('Aksi tidak valid.')) : action === 'status' ? d.status : undefined;
                        if (status === 'disetujui') {
                            const c = availability(s, b, b.id);
                            if (!c.is_available)
                                fail('Tidak dapat menyetujui: jadwal atau alat tidak tersedia.');
                        }
                        if (status) {
                            if (!labels[status])
                                fail('Status tidak valid.');
                            b.status = status;
                        }
                        else if (action === 'letter-status')
                            b.letter_status = d.letter_status;
                        else
                            fail('Aksi tidak tersedia.');
                        b.admin_notes = d.admin_notes || b.admin_notes;
                        save(s);
                        result = ok(detail(s, b));
                    }
                    else
                        result = ok(detail(s, b));
                }
            }
            else if (resource === 'venues' || resource === 'equipments') {
                const list = s[resource];
                if (method === 'get')
                    result = ok(idText ? list.find(x => x.id === id) : list);
                else if (method === 'post') {
                    const item = { ...d, id: Math.max(0, ...list.map(x => x.id)) + 1, code: 'demo_' + Date.now() };
                    list.push(item);
                    save(s);
                    result = ok(item);
                }
                else if (method === 'put') {
                    const item = list.find(x => x.id === id) || fail('Data tidak ditemukan.');
                    Object.assign(item, d);
                    save(s);
                    result = ok(item);
                }
                else if (method === 'delete') {
                    if (s.bookings.some(b => resource === 'venues' ? b.venue_id === id : b.equipments?.some((e: Row) => e.equipment_id === id)))
                        fail('Data dipakai pada riwayat. Ubah status untuk menonaktifkan.');
                    s[resource] = list.filter(x => x.id !== id);
                    save(s);
                    result = ok(null);
                }
            }
        }
        if (result === undefined)
            fail('Fitur ini belum tersedia di prototipe.');
        return { data: result, status: 200, statusText: 'OK', headers: {}, config };
    }
    catch (error) {
        const message = error instanceof Error ? error.message : 'Gagal memproses simulasi.';
        throw new AxiosError(message, 'ERR_PROTOTYPE', config, undefined, { data: { message }, status: 400, statusText: 'Prototype validation', headers: {}, config });
    }
};
