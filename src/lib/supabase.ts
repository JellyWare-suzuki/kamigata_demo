import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase URL and Anon Key are required');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface HairRecord {
  id: string;
  type: 'model' | 'me';
  memo: string;
  created_at: string;
  updated_at: string;
}

export interface HairImage {
  id: string;
  record_id: string;
  image_url: string;
  position: number;
  created_at: string;
}
