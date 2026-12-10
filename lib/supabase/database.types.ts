/**
 * Types for the tables in supabase/migrations. Written by hand to match the
 * migration; regenerate with `npx supabase gen types typescript` once the
 * Supabase CLI is linked to the project.
 */
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string;
          weekly_capacity_minutes: number | null;
          work_days: number[];
          time_zone: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name: string;
          weekly_capacity_minutes?: number | null;
          work_days?: number[];
          time_zone?: string;
        };
        Update: {
          display_name?: string;
          weekly_capacity_minutes?: number | null;
          work_days?: number[];
          time_zone?: string;
        };
        Relationships: [];
      };
      deadlines: {
        Row: {
          id: string;
          owner_id: string;
          title: string;
          due_date: string;
          estimated_minutes: number;
          completed_minutes: number;
          version: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id?: string;
          title: string;
          due_date: string;
          estimated_minutes: number;
          completed_minutes?: number;
        };
        Update: {
          title?: string;
          due_date?: string;
          estimated_minutes?: number;
          completed_minutes?: number;
        };
        Relationships: [];
      };
      weekly_capacities: {
        Row: {
          owner_id: string;
          week_start: string;
          capacity_minutes: number;
          updated_at: string;
        };
        Insert: {
          owner_id?: string;
          week_start: string;
          capacity_minutes: number;
        };
        Update: {
          capacity_minutes?: number;
        };
        Relationships: [];
      };
      ai_requests: {
        Row: {
          id: number;
          user_id: string;
          feature: "parse_deadline" | "weekly_brief";
          created_at: string;
        };
        Insert: {
          user_id?: string;
          feature: "parse_deadline" | "weekly_brief";
        };
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
