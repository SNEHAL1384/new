/*
  # UrbanSense Initial Database Schema

  1. New Tables
    - `profiles` - User profile information linked to Supabase auth
      - `id` (uuid, primary key, references auth.users)
      - `full_name` (text)
      - `created_at` (timestamptz)
    
    - `uploads` - File upload tracking
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to profiles)
      - `filename` (text)
      - `file_url` (text)
      - `file_type` (text)
      - `rows_count` (integer)
      - `status` (text, default 'processed')
      - `created_at` (timestamptz)
    
    - `traffic_metrics` - Processed traffic analytics
      - `id` (uuid, primary key)
      - `upload_id` (uuid, foreign key to uploads)
      - `summary` (jsonb, stores aggregated statistics)
      - `created_at` (timestamptz)
    
    - `waste_reports` - Waste management reports
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to profiles)
      - `title` (text)
      - `category` (text, check constraint for valid categories)
      - `description` (text)
      - `address` (text)
      - `city` (text)
      - `status` (text, default 'Open')
      - `ai_advice` (text)
      - `created_at` (timestamptz)
    
    - `weather_queries` - Weather data queries
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to profiles)
      - `city` (text)
      - `lat` (double precision)
      - `lon` (double precision)
      - `raw` (jsonb, raw API response)
      - `ai_summary` (text)
      - `created_at` (timestamptz)
    
    - `air_quality_logs` - Air quality measurements
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to profiles)
      - `city` (text)
      - `lat` (double precision)
      - `lon` (double precision)
      - `source` (text, API source used)
      - `raw` (jsonb, raw API response)
      - `ai_summary` (text)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Users can only access their own data via auth.uid()
    - Profiles table synced with Supabase auth users

  3. Storage
    - Create 'uploads' bucket for file storage (private access)
</*/

-- Create profiles table linked to Supabase auth
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create uploads table for file tracking
CREATE TABLE IF NOT EXISTS uploads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  filename text NOT NULL,
  file_url text NOT NULL,
  file_type text NOT NULL,
  rows_count integer DEFAULT 0,
  status text DEFAULT 'processed',
  created_at timestamptz DEFAULT now()
);

-- Create traffic_metrics table for processed analytics
CREATE TABLE IF NOT EXISTS traffic_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  upload_id uuid NOT NULL REFERENCES uploads(id) ON DELETE CASCADE,
  summary jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Create waste_reports table
CREATE TABLE IF NOT EXISTS waste_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  category text NOT NULL CHECK (category IN ('Organic', 'Recyclable', 'E-Waste', 'Hazardous', 'Other')),
  description text NOT NULL,
  address text NOT NULL,
  city text NOT NULL,
  status text DEFAULT 'Open',
  ai_advice text,
  created_at timestamptz DEFAULT now()
);

-- Create weather_queries table
CREATE TABLE IF NOT EXISTS weather_queries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  city text NOT NULL,
  lat double precision,
  lon double precision,
  raw jsonb NOT NULL DEFAULT '{}',
  ai_summary text,
  created_at timestamptz DEFAULT now()
);

-- Create air_quality_logs table
CREATE TABLE IF NOT EXISTS air_quality_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  city text NOT NULL,
  lat double precision,
  lon double precision,
  source text NOT NULL,
  raw jsonb NOT NULL DEFAULT '{}',
  ai_summary text,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE uploads ENABLE ROW LEVEL SECURITY;
ALTER TABLE traffic_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE waste_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE weather_queries ENABLE ROW LEVEL SECURITY;
ALTER TABLE air_quality_logs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for profiles
CREATE POLICY "Users can read own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Create RLS policies for uploads
CREATE POLICY "Users can read own uploads"
  ON uploads
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own uploads"
  ON uploads
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own uploads"
  ON uploads
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete own uploads"
  ON uploads
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Create RLS policies for traffic_metrics
CREATE POLICY "Users can read own traffic metrics"
  ON traffic_metrics
  FOR SELECT
  TO authenticated
  USING (upload_id IN (SELECT id FROM uploads WHERE user_id = auth.uid()));

CREATE POLICY "Users can insert own traffic metrics"
  ON traffic_metrics
  FOR INSERT
  TO authenticated
  WITH CHECK (upload_id IN (SELECT id FROM uploads WHERE user_id = auth.uid()));

CREATE POLICY "Users can update own traffic metrics"
  ON traffic_metrics
  FOR UPDATE
  TO authenticated
  USING (upload_id IN (SELECT id FROM uploads WHERE user_id = auth.uid()));

-- Create RLS policies for waste_reports
CREATE POLICY "Users can read own waste reports"
  ON waste_reports
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own waste reports"
  ON waste_reports
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own waste reports"
  ON waste_reports
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete own waste reports"
  ON waste_reports
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Create RLS policies for weather_queries
CREATE POLICY "Users can read own weather queries"
  ON weather_queries
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own weather queries"
  ON weather_queries
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Create RLS policies for air_quality_logs
CREATE POLICY "Users can read own air quality logs"
  ON air_quality_logs
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own air quality logs"
  ON air_quality_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Create storage bucket for file uploads
INSERT INTO storage.buckets (id, name, public) 
VALUES ('uploads', 'uploads', false)
ON CONFLICT (id) DO NOTHING;

-- Create storage policy for uploads bucket
CREATE POLICY "Users can upload own files"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'uploads' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can read own files"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (bucket_id = 'uploads' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete own files"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'uploads' AND auth.uid()::text = (storage.foldername(name))[1]);