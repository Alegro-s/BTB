import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://yizsenqlaccpsqdcaixw.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlpenNlbnFsYWNjcHNxZGNhaXh3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI5NzU5OTYsImV4cCI6MjA4ODU1MTk5Nn0.8Y869GC1DxcQk5qSd8OHfJGbC444EIIWHuIYsqHhTWk';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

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