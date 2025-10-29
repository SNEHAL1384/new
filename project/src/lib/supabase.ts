import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string
          created_at: string
        }
        Insert: {
          id: string
          full_name: string
          created_at?: string
        }
        Update: {
          id?: string
          full_name?: string
          created_at?: string
        }
      }
      uploads: {
        Row: {
          id: string
          user_id: string
          filename: string
          file_url: string
          file_type: string
          rows_count: number
          status: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          filename: string
          file_url: string
          file_type: string
          rows_count?: number
          status?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          filename?: string
          file_url?: string
          file_type?: string
          rows_count?: number
          status?: string
          created_at?: string
        }
      }
      traffic_metrics: {
        Row: {
          id: string
          upload_id: string
          summary: any
          created_at: string
        }
        Insert: {
          id?: string
          upload_id: string
          summary: any
          created_at?: string
        }
        Update: {
          id?: string
          upload_id?: string
          summary?: any
          created_at?: string
        }
      }
      waste_reports: {
        Row: {
          id: string
          user_id: string
          title: string
          category: string
          description: string
          address: string
          city: string
          status: string
          ai_advice: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          category: string
          description: string
          address: string
          city: string
          status?: string
          ai_advice?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          category?: string
          description?: string
          address?: string
          city?: string
          status?: string
          ai_advice?: string | null
          created_at?: string
        }
      }
      weather_queries: {
        Row: {
          id: string
          user_id: string
          city: string
          lat: number | null
          lon: number | null
          raw: any
          ai_summary: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          city: string
          lat?: number | null
          lon?: number | null
          raw: any
          ai_summary?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          city?: string
          lat?: number | null
          lon?: number | null
          raw?: any
          ai_summary?: string | null
          created_at?: string
        }
      }
      air_quality_logs: {
        Row: {
          id: string
          user_id: string
          city: string
          lat: number | null
          lon: number | null
          source: string
          raw: any
          ai_summary: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          city: string
          lat?: number | null
          lon?: number | null
          source: string
          raw: any
          ai_summary?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          city?: string
          lat?: number | null
          lon?: number | null
          source?: string
          raw?: any
          ai_summary?: string | null
          created_at?: string
        }
      }
    }
  }
}