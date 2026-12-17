export interface Venue {
  id: number;
  name: string;
  code: string;
  category: 'Indoor' | 'Outdoor';
  capacity: number;
  location: string;
  description?: string;
  rules?: string;
  image_url?: string;
  rental_fee: number;
  status: 'tersedia' | 'maintenance' | 'nonaktif';
  total_bookings?: number;
  total_hours?: number;
}

export interface Equipment {
  id: number;
  name: string;
  code: string;
  category: string;
  total_stock: number;
  unit: string;
  rental_fee: number;
  max_borrow_days: number;
  condition_status: 'baik' | 'perlu_perbaikan' | 'rusak';
  description?: string;
  image_url?: string;
  status: 'tersedia' | 'maintenance' | 'habis';
  borrow_frequency?: number;
  total_quantity_borrowed?: number;
}

export interface BookingEquipment {
  id?: number;
  booking_id?: number;
  equipment_id: number;
  equipment_name?: string;
  equipment_category?: string;
  quantity: number;
  unit?: string;
  notes?: string;
}

export interface Booking {
  id: number;
  booking_code: string;
  borrower_name: string;
  borrower_name_masked?: string;
  borrower_nim: string;
  borrower_nim_masked?: string;
  borrower_phone: string;
  borrower_phone_masked?: string;
  borrower_email: string;
  borrower_email_masked?: string;
  organization: string;
  activity_name: string;
  activity_purpose: string;
  venue_id?: number | null;
  venue_name?: string;
  venue_location?: string;
  venue_category?: string;
  start_date: string;
  end_date: string;
  start_time: string;
  end_time: string;
  duration_hours: number;
  letter_status: 'tidak_tercatat' | 'belum_diserahkan' | 'sudah_diunggah' | 'terverifikasi' | 'ditolak';
  letter_file?: string | null;
  status: 'menunggu_verifikasi' | 'disetujui' | 'ditolak' | 'selesai' | 'dibatalkan';
  admin_notes?: string | null;
  verified_by?: number | null;
  verifier_name?: string | null;
  verified_at?: string | null;
  cancellation_reason?: string | null;
  cancelled_at?: string | null;
  created_at: string;
  updated_at?: string;
  equipments?: BookingEquipment[];
}

export interface User {
  id: number;
  username: string;
  name: string;
  email: string;
  role: 'admin' | 'staff';
}

export interface DescriptiveAnalytics {
  summary: {
    total_transactions: number;
    avg_duration_hours: number;
    min_duration_hours: number;
    max_duration_hours: number;
    busiest_slot: string;
    top_venue: string;
    top_equipment: string;
  };
  venues: Array<{
    id: string | number;
    name: string;
    category: string;
    total_bookings: string | number;
    total_hours: string | number;
  }>;
  equipments: Array<{
    id: string | number;
    name: string;
    category: string;
    total_stock: string | number;
    unit: string;
    borrow_frequency: string | number;
    total_quantity_borrowed: string | number;
  }>;
  status_distribution: Array<{
    status_key: string;
    label: string;
    count: number;
    percentage: number;
  }>;
  busiest_days: Array<{
    day_num: number;
    day_name: string;
    count: number;
    avg_duration: number;
  }>;
  time_slots: Array<{
    name: string;
    count: number;
    icon: string;
  }>;
  duration_buckets: Array<{
    label: string;
    count: number;
  }>;
}

export interface AssociationRule {
  antecedent: string;
  consequent: string;
  pair_count: number;
  support: number;
  support_percent: number;
  confidence: number;
  confidence_percent: number;
  lift: number;
  correlation: string;
}

export interface AssociativeAnalytics {
  total_transactions: number;
  rules: AssociationRule[];
  item_frequencies: Array<{
    item: string;
    count: number;
    support: number;
    support_percent: number;
  }>;
  insights: string[];
}
