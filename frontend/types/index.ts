export interface Area {
  id: number;
  name: string;
  city: string; // Always "Kathmandu"
  state: string; // Always "Bagmati"
  country: string; // Always "Nepal"
  pincode: string; // Always "44600"
  description?: string;
  is_active: boolean;
  cinema_halls_count: number;
  created_at: string;
  updated_at: string;
}

export interface CinemaHall {
  id: number;
  name: string;
  area: number;
  area_name: string;
  area_city: string;
  phone: string;
  email: string;
  total_halls: number;
  facilities: string;
  extra_facilities?: string;
  all_facilities?: string;
  base_seat_price: string;
  vip_seat_price: string;
  is_active: boolean;
  screens_count: number;
  created_at: string;
  updated_at: string;
}

export interface Screen {
  id: number;
  cinema_hall: number;
  cinema_hall_name: string;
  screen_number: number;
  name: string;
  screen_type: '2D' | '3D' | 'IMAX' | '4DX';
  total_seats: number;
  rows: number;
  columns: number;
  vip_rows?: string;
  column_separation?: number;
  is_active: boolean;
  seats_count: number;
  seat_type_summary?: {
    REGULAR?: number;
    VIP?: number;
  };
  created_at: string;
  updated_at: string;
}

export interface Seat {
  id: number;
  screen: number;
  row: string;
  seat_number: number;
  seat_type: 'REGULAR' | 'VIP';
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

export interface Movie {
  id: number;
  title: string;
  description: string;
  genre: string;
  language: string;
  duration: number;
  release_date: string;
  director: string;
  cast: string;
  rating?: number;
  poster?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Show {
  id: number;
  movie: number;
  movie_title: string;
  screen: number;
  screen_name: string;
  cinema_hall_name: string;
  show_date: string;
  show_time: string;
  base_price: string;
  available_seats: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: number;
  booking_id: string;
  show: number;
  user?: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  seats: number[];
  total_amount: string;
  booking_status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  payment_method?: string;
  booking_date: string;
  updated_at: string;
}

export interface Discount {
  id: number;
  name: string;
  description?: string;
  discount_type: 'PERCENTAGE' | 'FIXED';
  discount_value: string;
  applicable_to: 'ALL' | 'SPECIFIC_SHOW' | 'CINEMA_HALL';
  cinema_hall?: number;
  cinema_hall_name?: string;
  show?: number;
  valid_from: string;
  valid_until: string;
  max_usage?: number;
  current_usage: number;
  is_active: boolean;
  is_currently_valid: boolean;
  created_at: string;
  updated_at: string;
}

export interface SpecialOffer {
  id: number;
  name: string;
  description: string;
  offer_type: 'EARLY_BIRD' | 'WEEKEND' | 'HOLIDAY' | 'STUDENT' | 'SENIOR' | 'GROUP' | 'CUSTOM';
  cinema_hall: number;
  cinema_hall_name: string;
  discount_percentage: string;
  applicable_seat_types?: string;
  valid_from: string;
  valid_until: string;
  min_tickets: number;
  applicable_days?: string;
  applicable_shows: number[];
  terms_and_conditions?: string;
  is_active: boolean;
  is_currently_valid: boolean;
  is_applicable_today: boolean;
  created_at: string;
  updated_at: string;
}
