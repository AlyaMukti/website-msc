import React, { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/react/daygrid';
import timeGridPlugin from '@fullcalendar/react/timegrid';
import interactionPlugin from '@fullcalendar/react/interaction';
import classicThemePlugin from '@fullcalendar/react/themes/classic';
import idLocale from '@fullcalendar/react/locales/id';

import '@fullcalendar/react/skeleton.css';
import '@fullcalendar/react/themes/classic/theme.css';
import '@fullcalendar/react/themes/classic/palette.css';

import { 
  Filter, 
  MapPin, 
  Clock, 
  User, 
  Building2, 
  ShieldAlert, 
  X,
  RefreshCw,
} from 'lucide-react';
import { apiService } from '../services/api';
import type { Venue } from '../types';

interface CalendarViewProps {
  onSelectSlot?: (venueId?: number, date?: string) => void;
  onNavigateToBooking: () => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ onNavigateToBooking }) => {
  const [events, setEvents] = useState<any[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [selectedVenue, setSelectedVenue] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedEvent, setSelectedEvent] = useState<any | null>(null);

  const fetchCalendar = async () => {
    setLoading(true);
    try {
      const data = await apiService.getCalendarEvents({
        venue_id: selectedVenue || undefined,
        status: selectedStatus || undefined,
      });
      // Override colors for MSC Red & Gold theme
      const themedEvents = data.map((ev: any) => {
        if (ev.extendedProps?.status === 'disetujui') {
          return {
            ...ev,
            backgroundColor: '#C50337',
            borderColor: '#C50337',
            textColor: '#FFFFFF',
          };
        } else if (ev.extendedProps?.status === 'menunggu_verifikasi' && ev.extendedProps?.status_label !== 'Belum diisi') {
          return {
            ...ev,
            backgroundColor: '#FEB42F',
            borderColor: '#FEB42F',
            textColor: '#0F172A',
          };
        } else {
          return {
            ...ev,
            backgroundColor: '#E2E8F0',
            borderColor: '#E2E8F0',
            textColor: '#334155',
          };
        }
      });
      setEvents(themedEvents);
    } catch (err) {
      console.error('Failed to load calendar events', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchVenues = async () => {
    try {
      const data = await apiService.getVenues();
      setVenues(data);
    } catch (err) {
      console.error('Failed to load venues', err);
    }
  };

  useEffect(() => {
    fetchVenues();
  }, []);

  useEffect(() => {
    fetchCalendar();
  }, [selectedVenue, selectedStatus]);

  const handleEventClick = (info: any) => {
    setSelectedEvent(info.event.extendedProps);
  };

  return (
    <div className="space-y-6">
      
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Jadwal Lapangan</h1>
          <p className="mt-1 text-sm text-slate-500">
            Jadwal peminjaman lapangan dan fasilitas MSC. Nama dan NIM peminjam disamarkan.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={fetchCalendar}
            disabled={loading}
            title="Muat ulang"
            className="p-2 rounded-md border border-slate-300 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={onNavigateToBooking}
            className="px-4 py-2 rounded-md bg-[#C50337] hover:bg-[#A8022F] text-white text-sm font-medium"
          >
            Ajukan Peminjaman
          </button>
        </div>
      </div>

      {/* Filter Toolbar & Legend */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-[#B45309] text-xs font-bold uppercase tracking-wider">
            <Filter className="w-4 h-4 text-[#B45309]" />
            Filter:
          </div>

          {/* Venue Filter */}
          <select
            value={selectedVenue}
            onChange={(e) => setSelectedVenue(e.target.value)}
            className="bg-white border border-[#C50337]/35 rounded-xl px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#FEB42F] shadow-sm"
          >
            <option value="">Semua Tempat Olahraga</option>
            {venues.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} ({v.category})
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-white border border-[#C50337]/35 rounded-xl px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#FEB42F] shadow-sm"
          >
            <option value="">Semua Status</option>
            <option value="disetujui">Disetujui</option>
            <option value="menunggu_verifikasi">Menunggu Verifikasi</option>
            <option value="selesai">Selesai</option>
          </select>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full bg-[#C50337] inline-block"></span>
            <span className="text-slate-900">Disetujui (Merah MSC)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full bg-[#FEB42F] inline-block"></span>
            <span className="text-slate-700">Menunggu Verifikasi (Kuning)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full bg-slate-200 inline-block"></span>
            <span className="text-slate-700">Selesai / status belum diisi</span>
          </div>
        </div>
      </div>

      {/* Calendar Card */}
      <div className="glass-panel rounded-2xl p-4 sm:p-6 relative min-h-[650px] overflow-x-auto">
        {loading && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex items-center justify-center rounded-2xl">
            <div className="flex items-center gap-3 text-[#B45309] font-bold">
              <RefreshCw className="w-6 h-6 animate-spin text-[#C50337]" />
              <span>Memuat data jadwal MSC...</span>
            </div>
          </div>
        )}

        <FullCalendar
          plugins={[classicThemePlugin, dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay'
          }}
          locale={idLocale}
          events={events}
          eventClick={handleEventClick}
          height="auto"
          dayMaxEvents={3}
          firstDay={1}
          fixedWeekCount={false}
          displayEventEnd={false}
          eventDisplay="block"
          slotMinTime="06:00:00"
          slotMaxTime="24:00:00"
          allDaySlot={false}
          nowIndicator={true}
          eventTimeFormat={{
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
          }}
        />
      </div>

      {/* Event Click Detail Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md animate-fadeIn">
          <div className="bg-white border border-[#C50337]/45 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden p-6 space-y-5 animate-scaleUp">
            
            {/* Modal Header */}
            <div className="flex items-start justify-between">
              <div>
                <span className={`inline-block px-3 py-1 text-xs font-bold rounded-full border mb-2 ${
                  selectedEvent.status === 'disetujui'
                    ? 'bg-[#C50337]/25 text-slate-700 border-[#FEB42F]'
                    : selectedEvent.status === 'menunggu_verifikasi'
                    ? 'bg-[#FEB42F]/20 text-[#B45309] border-[#FEB42F]/40'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}>
                  {selectedEvent.status === 'disetujui' ? 'Disetujui (Resmi)' : selectedEvent.status_label || selectedEvent.status}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {selectedEvent.activity_name}
                </h3>
                <p className="text-xs text-[#B45309] font-mono mt-0.5">
                  Kode Transaksi: {selectedEvent.booking_code}
                </p>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-rose-50 rounded-xl transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content Details */}
            <div className="space-y-3.5 text-sm bg-rose-50 rounded-xl p-4 border border-[#C50337]/25">
              <div className="flex items-center gap-3 text-slate-800">
                <MapPin className="w-4 h-4 text-[#B45309] shrink-0" />
                <div>
                  <span className="font-bold text-slate-900">{selectedEvent.venue_name}</span>
                  <span className="text-xs text-slate-600/80 ml-2">({selectedEvent.venue_category})</span>
                </div>
              </div>

              <div className="flex items-center gap-3 text-slate-800">
                <Clock className="w-4 h-4 text-[#B45309] shrink-0" />
                <span>
                  Waktu: <strong>{selectedEvent.start_time} - {selectedEvent.end_time} WITA</strong> ({selectedEvent.duration_hours} Jam)
                </span>
              </div>

              <div className="flex items-center gap-3 text-slate-800">
                <Building2 className="w-4 h-4 text-[#B45309] shrink-0" />
                <span>Organisasi / Unit: <strong className="text-slate-900">{selectedEvent.organization}</strong></span>
              </div>

              <div className="flex items-center gap-3 text-slate-800">
                <User className="w-4 h-4 text-[#B45309] shrink-0" />
                <span>
                  Penanggung Jawab: <strong className="text-slate-900">{selectedEvent.borrower_name_masked}</strong> 
                  <span className="text-[#B45309] text-xs ml-1 font-mono font-semibold">({selectedEvent.borrower_nim_masked})</span>
                </span>
              </div>
            </div>

            {/* Privacy Shield Banner */}
            <div className="flex items-start gap-2.5 bg-[#C50337]/15 border border-[#C50337]/35 rounded-xl p-3 text-xs text-slate-800">
              <ShieldAlert className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
              <p>
                <strong className="text-[#B45309]">Privasi Terjamin:</strong> Demi keamanan data peminjam MSC, sebagian karakter identitas (NIM & No WA) disamarkan pada tampilan publik.
              </p>
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setSelectedEvent(null)}
                className="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-50 text-slate-700 text-sm font-semibold transition border border-[#C50337]/25"
              >
                Tutup
              </button>
              <button
                onClick={() => {
                  setSelectedEvent(null);
                  onNavigateToBooking();
                }}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#C50337] to-[#9F022B] hover:from-[#df0e46] hover:to-[#C50337] text-white text-sm font-bold shadow-md shadow-[#C50337]/40 border border-[#FEB42F]/40 transition"
              >
                Booking Jadwal Lain
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
