export interface User {
  id: string;
  telegram_id?: number;
  email?: string;
  phone?: string;
  full_name: string;
  avatar_url?: string;
  role: 'barista' | 'user';
  experience_years: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Barista {
  user_id: string;
  full_name: string;
  avatar_url?: string;
  experience_years: number;
  latitude: number;
  longitude: number;
  address: string;
  last_seen: string;
}

export interface Location {
  id: string;
  user_id: string;
  latitude: number;
  longitude: number;
  address: string;
  place_name?: string;
  is_active: boolean;
  created_at: string;
}

export interface Shift {
  id: string;
  user_id: string;
  shift_date: string;
  check_in_time?: string;
  check_out_time?: string;
  location_address?: string;
  location_latitude?: number;
  location_longitude?: number;
  status: 'checked_in' | 'checked_out';
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface ApiError {
  message: string;
  status?: number;
}