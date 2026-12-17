import axios from 'axios';
import { PROTOTYPE_MODE, prototypeAdapter } from './prototype';
import type { 
  Venue, 
  Equipment, 
  Booking, 
  User, 
  DescriptiveAnalytics, 
  AssociativeAnalytics 
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  ...(PROTOTYPE_MODE ? { adapter: prototypeAdapter } : {}),
  headers: {
    'Accept': 'application/json',
  },
});

// Interceptor to attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('msc_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor to handle 401s gracefully
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // If unauthorized and has token, clear token
      if (localStorage.getItem('msc_token')) {
        localStorage.removeItem('msc_token');
        localStorage.removeItem('msc_user');
      }
    }
    return Promise.reject(error);
  }
);

export const apiService = {
  // Public
  getVenues: async (): Promise<Venue[]> => {
    const res = await api.get('/venues');
    return res.data.data;
  },

  getEquipments: async (): Promise<Equipment[]> => {
    const res = await api.get('/equipments');
    return res.data.data;
  },

  getCalendarEvents: async (params?: { venue_id?: string | number; status?: string }) => {
    const res = await api.get('/calendar', { params });
    return res.data.data;
  },

  checkAvailability: async (data: {
    venue_id?: number | null;
    start_date: string;
    end_date?: string;
    start_time: string;
    end_time: string;
    equipments?: Array<{ equipment_id: number; quantity: number }>;
  }) => {
    const res = await api.post('/check-availability', data);
    return res.data;
  },

  createBooking: async (formData: FormData) => {
    const res = await api.post('/bookings', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  trackBooking: async (code: string): Promise<Booking> => {
    const res = await api.get(`/bookings/track/${encodeURIComponent(code)}`);
    return res.data.data;
  },

  cancelBooking: async (code: string, data: { borrower_nim: string; reason: string }) => {
    const res = await api.post(`/bookings/cancel/${encodeURIComponent(code)}`, data);
    return res.data;
  },

  // Analytics
  getDescriptiveAnalytics: async (): Promise<DescriptiveAnalytics> => {
    const res = await api.get('/analytics/descriptive');
    return res.data.data;
  },

  getAssociativeAnalytics: async (minSupport?: number, minConfidence?: number): Promise<AssociativeAnalytics> => {
    const res = await api.get('/analytics/associative', {
      params: { min_support: minSupport, min_confidence: minConfidence },
    });
    return res.data.data;
  },

  // Auth
  login: async (credentials: { username: string; password: string }): Promise<{ token: string; user: User }> => {
    const res = await api.post('/auth/login', credentials);
    return res.data;
  },

  getMe: async (): Promise<{ user: User }> => {
    const res = await api.get('/auth/me');
    return res.data;
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      localStorage.removeItem('msc_token');
      localStorage.removeItem('msc_user');
    }
  },

  // Admin Operations
  adminGetBookings: async (params?: { status?: string; letter_status?: string; search?: string; venue_id?: number; date?: string }): Promise<Booking[]> => {
    const res = await api.get('/admin/bookings', { params });
    return res.data.data;
  },

  adminGetBookingDetail: async (id: number): Promise<Booking> => {
    const res = await api.get(`/admin/bookings/${id}`);
    return res.data.data;
  },

  adminVerifyBooking: async (id: number, action: 'approve' | 'reject', adminNotes?: string) => {
    const res = await api.post(`/admin/bookings/${id}/verify`, { action, admin_notes: adminNotes });
    return res.data;
  },

  adminUpdateLetterStatus: async (id: number, letterStatus: string, adminNotes?: string) => {
    const res = await api.post(`/admin/bookings/${id}/letter-status`, { letter_status: letterStatus, admin_notes: adminNotes });
    return res.data;
  },

  adminUpdateStatus: async (id: number, status: string, adminNotes?: string) => {
    const res = await api.post(`/admin/bookings/${id}/status`, { status, admin_notes: adminNotes });
    return res.data;
  },

  adminDeleteBooking: async (id: number) => {
    const res = await api.delete(`/admin/bookings/${id}`);
    return res.data;
  },

  // Venues CRUD
  adminGetVenues: async (): Promise<Venue[]> => {
    const res = await api.get('/admin/venues');
    return res.data.data;
  },

  adminCreateVenue: async (data: Partial<Venue>) => {
    const res = await api.post('/admin/venues', data);
    return res.data;
  },

  adminUpdateVenue: async (id: number, data: Partial<Venue>) => {
    const res = await api.put(`/admin/venues/${id}`, data);
    return res.data;
  },

  adminDeleteVenue: async (id: number) => {
    const res = await api.delete(`/admin/venues/${id}`);
    return res.data;
  },

  // Equipments CRUD
  adminGetEquipments: async (): Promise<Equipment[]> => {
    const res = await api.get('/admin/equipments');
    return res.data.data;
  },

  adminCreateEquipment: async (data: Partial<Equipment>) => {
    const res = await api.post('/admin/equipments', data);
    return res.data;
  },

  adminUpdateEquipment: async (id: number, data: Partial<Equipment>) => {
    const res = await api.put(`/admin/equipments/${id}`, data);
    return res.data;
  },

  adminDeleteEquipment: async (id: number) => {
    const res = await api.delete(`/admin/equipments/${id}`);
    return res.data;
  },
};

export default api;
