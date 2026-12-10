/**
 * Types for the tables in supabase/migrations. Written by hand to match the
 * migration; regenerate with `npx supabase gen types typescript` once the
 * Supabase CLI is linked to the project.
 */
type AssistantFeatureName =
  | "parse_deadline"
  | "weekly_brief"
  | "analyze_file"
  | "parse_many"
  | "roadmap"
  | "consult";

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
          focus_minutes: number;
          break_minutes: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name: string;
          weekly_capacity_minutes?: number | null;
          work_days?: number[];
          time_zone?: string;
          focus_minutes?: number;
          break_minutes?: number;
        };
        Update: {
          display_name?: string;
          weekly_capacity_minutes?: number | null;
          work_days?: number[];
          time_zone?: string;
          focus_minutes?: number;
          break_minutes?: number;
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
          difficulty: number;
          description: string;
          status: "todo" | "doing" | "done";
          completed_at: string | null;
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
          difficulty?: number;
          description?: string;
          status?: "todo" | "doing" | "done";
          completed_at?: string | null;
        };
        Update: {
          title?: string;
          due_date?: string;
          estimated_minutes?: number;
          completed_minutes?: number;
          difficulty?: number;
          description?: string;
          status?: "todo" | "doing" | "done";
          completed_at?: string | null;
        };
        Relationships: [];
      };
      progress_logs: {
        Row: {
          id: string;
          owner_id: string;
          deadline_id: string | null;
          minutes: number;
          difficulty: number;
          effort_rating: number | null;
          logged_on: string;
          source: "installment" | "focus";
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_id?: string;
          deadline_id: string | null;
          minutes: number;
          difficulty: number;
          effort_rating?: number | null;
          logged_on: string;
          source?: "installment" | "focus";
        };
        Update: {
          effort_rating?: number | null;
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
          feature: AssistantFeatureName;
          created_at: string;
        };
        Insert: {
          user_id?: string;
          feature: AssistantFeatureName;
        };
        Update: never;
        Relationships: [];
      };
      task_steps: {
        Row: {
          id: string;
          owner_id: string;
          deadline_id: string;
          position: number;
          title: string;
          estimated_minutes: number;
          done: boolean;
          done_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_id?: string;
          deadline_id: string;
          position: number;
          title: string;
          estimated_minutes: number;
          done?: boolean;
          done_at?: string | null;
        };
        Update: {
          title?: string;
          done?: boolean;
          done_at?: string | null;
        };
        Relationships: [];
      };
      assistant_messages: {
        Row: {
          id: number;
          owner_id: string;
          role: "user" | "assistant";
          content: string;
          created_at: string;
        };
        Insert: {
          owner_id?: string;
          role: "user" | "assistant";
          content: string;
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
