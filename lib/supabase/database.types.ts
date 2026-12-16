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
      public_profiles: {
        Row: { id: string; username: string; display_name: string; created_at: string };
        Insert: { id: string; username: string; display_name: string };
        Update: { username?: string };
        Relationships: [];
      };
      friendships: {
        Row: {
          id: string;
          requester_id: string;
          addressee_id: string;
          status: "pending" | "accepted" | "declined";
          created_at: string;
          responded_at: string | null;
        };
        Insert: {
          requester_id?: string;
          addressee_id: string;
          status?: "pending" | "accepted" | "declined";
          created_at?: string;
          responded_at?: string | null;
        };
        Update: { status?: "accepted" | "declined"; responded_at?: string | null };
        Relationships: [];
      };
      groups: {
        Row: { id: string; name: string; description: string; created_by: string | null; created_at: string };
        Insert: { id?: string; name: string; description?: string; created_by?: string | null; created_at?: string };
        Update: { name?: string; description?: string };
        Relationships: [];
      };
      group_members: {
        Row: {
          group_id: string;
          user_id: string;
          role: GroupRole;
          joined_at: string;
          joined_on: string;
          workload_sharing: WorkloadSharing;
          auto_share_progress: boolean;
        };
        Insert: {
          group_id: string;
          user_id: string;
          role?: GroupRole;
          joined_at?: string;
          joined_on: string;
          workload_sharing?: WorkloadSharing;
          auto_share_progress?: boolean;
        };
        Update: { workload_sharing?: WorkloadSharing; auto_share_progress?: boolean; role?: GroupRole };
        Relationships: [];
      };
      group_invitations: {
        Row: {
          id: string;
          group_id: string;
          inviter_id: string;
          invitee_id: string | null;
          token_hash: string | null;
          status: "pending" | "accepted" | "declined" | "revoked";
          expires_at: string;
          uses: number;
          created_at: string;
          responded_at: string | null;
        };
        Insert: {
          group_id: string;
          inviter_id?: string;
          invitee_id?: string | null;
          token_hash?: string | null;
          expires_at?: string;
        };
        Update: { status?: "declined" | "revoked"; responded_at?: string | null };
        Relationships: [];
      };
      group_messages: {
        Row: {
          id: string;
          group_id: string;
          sender_id: string | null;
          kind: MessageKind;
          body: string;
          payload: Json;
          reply_to: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          group_id: string;
          sender_id?: string | null;
          kind: MessageKind;
          body?: string;
          payload?: Json;
          reply_to?: string | null;
          created_at?: string;
        };
        Update: never;
        Relationships: [];
      };
      message_reactions: {
        Row: { message_id: string; group_id: string; user_id: string; emoji: string; created_at: string };
        Insert: { message_id: string; group_id: string; user_id?: string; emoji: string; created_at?: string };
        Update: never;
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          recipient_id: string;
          kind: NotificationKind;
          group_id: string | null;
          actor_id: string | null;
          payload: Json;
          read_at: string | null;
          created_at: string;
        };
        Insert: { recipient_id: string; kind: NotificationKind; group_id?: string | null; actor_id?: string | null; payload?: Json };
        Update: { read_at?: string | null };
        Relationships: [];
      };
      notification_preferences: {
        Row: NotificationPreferenceRow;
        Insert: Partial<NotificationPreferenceRow>;
        Update: Partial<Omit<NotificationPreferenceRow, "user_id">>;
        Relationships: [];
      };
      nudges: {
        Row: {
          id: string;
          group_id: string;
          sender_id: string;
          recipient_id: string;
          message_index: number;
          sent_on: string;
          created_at: string;
        };
        Insert: { group_id: string; sender_id?: string; recipient_id: string; message_index: number; sent_on: string; created_at?: string };
        Update: never;
        Relationships: [];
      };
      group_streak_repairs: {
        Row: { group_id: string; repaired_on: string; repaired_by: string | null; created_at: string };
        Insert: { group_id: string; repaired_on: string; repaired_by?: string | null; created_at?: string };
        Update: never;
        Relationships: [];
      };
      group_day_marks: {
        Row: { group_id: string; day: string; created_at: string };
        Insert: { group_id: string; day: string };
        Update: never;
        Relationships: [];
      };
      group_wrapped: {
        Row: {
          id: string;
          group_id: string;
          created_by: string | null;
          period_from: string;
          period_to: string;
          data: Json;
          created_at: string;
        };
        Insert: { group_id: string; created_by?: string | null; period_from: string; period_to: string; data: Json };
        Update: never;
        Relationships: [];
      };
      // The app writes these only through the group task functions below.
      group_tasks: {
        Row: {
          id: string;
          group_id: string;
          created_by: string | null;
          title: string;
          description: string;
          due_date: string;
          difficulty: number;
          created_at: string;
        };
        // Only the service role inserts directly (demo seeding); the app goes through create_group_task().
        Insert: {
          group_id: string;
          created_by?: string | null;
          title: string;
          description?: string;
          due_date: string;
          difficulty?: number;
          created_at?: string;
        };
        Update: never;
        Relationships: [];
      };
      group_task_parts: {
        Row: {
          id: string;
          task_id: string;
          group_id: string;
          position: number;
          title: string;
          estimated_minutes: number;
          completed_minutes: number;
          status: GroupTaskPartStatus;
          assignee_id: string | null;
          deadline_id: string | null;
          claimed_at: string | null;
          done_at: string | null;
        };
        Insert: {
          task_id: string;
          group_id: string;
          position: number;
          title: string;
          estimated_minutes: number;
          completed_minutes?: number;
          status?: GroupTaskPartStatus;
          assignee_id?: string | null;
          deadline_id?: string | null;
          claimed_at?: string | null;
          done_at?: string | null;
        };
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      create_group: { Args: { p_name: string; p_description?: string }; Returns: string };
      accept_group_invitation: { Args: { p_invitation: string; p_sharing?: string }; Returns: string };
      preview_group_link: {
        Args: { p_token_hash: string };
        Returns: { group_id: string; group_name: string; inviter_name: string; member_count: number; state: string }[];
      };
      redeem_group_link: { Args: { p_token_hash: string; p_sharing?: string }; Returns: string };
      set_member_role: { Args: { p_group: string; p_user: string; p_role: string }; Returns: null };
      group_member_calendars: {
        Args: { p_group: string };
        Returns: { user_id: string; work_days: number[]; time_zone: string }[];
      };
      group_contributions: {
        Args: { p_group: string; p_from: string; p_to: string };
        Returns: {
          user_id: string;
          day: string;
          contributed: boolean;
          minutes: number | null;
          focus_minutes: number | null;
          focus_sessions: number | null;
          installments: number | null;
        }[];
      };
      mark_group_day_complete: { Args: { p_group: string }; Returns: boolean };
      create_group_task: {
        Args: { p_group: string; p_title: string; p_description: string; p_due: string; p_difficulty: number; p_parts: Json };
        Returns: string;
      };
      add_group_task_part: { Args: { p_task: string; p_title: string; p_minutes: number }; Returns: string };
      remove_group_task_part: { Args: { p_part: string }; Returns: null };
      claim_group_task_part: { Args: { p_part: string; p_title: string; p_description?: string }; Returns: string };
      release_group_task_part: { Args: { p_part: string; p_delete_personal?: boolean }; Returns: null };
      update_group_task: {
        Args: { p_task: string; p_title: string; p_description: string; p_due: string; p_difficulty: number };
        Returns: null;
      };
      update_group_task_part: { Args: { p_part: string; p_title: string; p_minutes: number }; Returns: null };
      sync_my_group_task_part: { Args: { p_part: string; p_title: string }; Returns: null };
      can_manage_group_task: { Args: { p_task: string }; Returns: boolean };
      my_group_invitations: {
        Args: Record<string, never>;
        Returns: { id: string; group_id: string; group_name: string; inviter_id: string; member_count: number; expires_at: string }[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];
export type GroupRole = "owner" | "member";
export type WorkloadSharing = "private" | "basic" | "detailed";
export type MessageKind = "text" | "announcement" | "progress" | "system";
export type NotificationKind =
  | "friend_request"
  | "friend_accepted"
  | "group_invite"
  | "member_joined"
  | "chat"
  | "announcement"
  | "progress"
  | "nudge"
  | "streak"
  | "group_task"
  | "mention";
export type NotificationPreferenceRow = {
  user_id: string;
  friend_requests: boolean;
  invitations: boolean;
  chat: boolean;
  progress: boolean;
  streak: boolean;
  nudges: boolean;
  /** Added by the group tasks migration; absent before it runs. */
  tasks?: boolean;
  updated_at: string;
};
export type GroupTaskPartStatus = "open" | "claimed" | "done";
