import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Tournament {
  id: string;
  name: string;
  status: 'setup' | 'in_progress' | 'completed';
  created_at: string;
}

export interface Participant {
  id: string;
  tournament_id: string;
  name: string;
  seed_number: number;
  created_at: string;
}

export interface Match {
  id: string;
  tournament_id: string;
  round: number;
  match_number: number;
  player1_id: string | null;
  player2_id: string | null;
  winner_id: string | null;
  player1_score: number;
  player2_score: number;
  created_at: string;
  updated_at: string;
  player1?: Participant;
  player2?: Participant;
  winner?: Participant;
}
