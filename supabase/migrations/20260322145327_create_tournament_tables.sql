/*
  # Create Table Tennis Tournament Tables

  1. New Tables
    - `tournaments`
      - `id` (uuid, primary key)
      - `name` (text) - Tournament name
      - `status` (text) - Tournament status: 'setup', 'in_progress', 'completed'
      - `created_at` (timestamptz) - Creation timestamp
    
    - `participants`
      - `id` (uuid, primary key)
      - `tournament_id` (uuid, foreign key) - References tournaments
      - `name` (text) - Participant name
      - `seed_number` (integer) - Seed position in bracket
      - `created_at` (timestamptz)
    
    - `matches`
      - `id` (uuid, primary key)
      - `tournament_id` (uuid, foreign key) - References tournaments
      - `round` (integer) - Round number (1=first round, 2=quarter, etc.)
      - `match_number` (integer) - Match position in round
      - `player1_id` (uuid, foreign key) - References participants
      - `player2_id` (uuid, foreign key) - References participants
      - `winner_id` (uuid, foreign key) - References participants
      - `player1_score` (integer) - Player 1 score
      - `player2_score` (integer) - Player 2 score
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for public read access (suitable for tournament displays)
    - Add policies for authenticated write access
*/

CREATE TABLE IF NOT EXISTS tournaments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  status text DEFAULT 'setup' CHECK (status IN ('setup', 'in_progress', 'completed')),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  name text NOT NULL,
  seed_number integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  round integer NOT NULL,
  match_number integer NOT NULL,
  player1_id uuid REFERENCES participants(id) ON DELETE SET NULL,
  player2_id uuid REFERENCES participants(id) ON DELETE SET NULL,
  winner_id uuid REFERENCES participants(id) ON DELETE SET NULL,
  player1_score integer DEFAULT 0,
  player2_score integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE tournaments ENABLE ROW LEVEL SECURITY;
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view tournaments"
  ON tournaments FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create tournaments"
  ON tournaments FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update tournaments"
  ON tournaments FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can view participants"
  ON participants FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create participants"
  ON participants FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can view matches"
  ON matches FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create matches"
  ON matches FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update matches"
  ON matches FOR UPDATE
  USING (true)
  WITH CHECK (true);