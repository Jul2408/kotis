export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          phone: string;
          email: string | null;
          city: string;
          cobac_number: string;
          kyc_level: number;
          avatar_url: string | null;
          monthly_savings_target: number;
          is_frozen: boolean;
          daily_deposit_limit: number;
          role: "user" | "admin" | "super_admin";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          phone: string;
          email?: string | null;
          city?: string;
          cobac_number?: string;
          kyc_level?: number;
          avatar_url?: string | null;
          monthly_savings_target?: number;
          is_frozen?: boolean;
          daily_deposit_limit?: number;
          role?: "user" | "admin" | "super_admin";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          phone?: string;
          email?: string | null;
          city?: string;
          cobac_number?: string;
          kyc_level?: number;
          avatar_url?: string | null;
          monthly_savings_target?: number;
          is_frozen?: boolean;
          daily_deposit_limit?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      dossiers: {
        Row: {
          id: string;
          user_id: string;
          slug: string;
          title: string;
          category: string;
          description: string | null;
          color: string;
          target_amount: number;
          current_amount: number;
          due_date: string | null;
          badge: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          slug: string;
          title: string;
          category: string;
          description?: string | null;
          color?: string;
          target_amount: number;
          current_amount?: number;
          due_date?: string | null;
          badge?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          category?: string;
          description?: string | null;
          color?: string;
          target_amount?: number;
          current_amount?: number;
          due_date?: string | null;
          badge?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      tirelires: {
        Row: {
          id: string;
          dossier_id: string;
          user_id: string;
          slug: string;
          name: string;
          target_amount: number;
          current_amount: number;
          monthly_auto: number;
          due_date: string | null;
          status: "active" | "completed" | "locked";
          lock_date: string | null;
          savings_mode: "flexible" | "objectif" | "bloquee";
          interest_rate: number;
          last_deposit_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          dossier_id: string;
          user_id: string;
          slug: string;
          name: string;
          target_amount: number;
          current_amount?: number;
          monthly_auto?: number;
          due_date?: string | null;
          status?: "active" | "completed" | "locked";
          lock_date?: string | null;
          savings_mode?: "flexible" | "objectif" | "bloquee";
          interest_rate?: number;
          last_deposit_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          target_amount?: number;
          current_amount?: number;
          monthly_auto?: number;
          due_date?: string | null;
          status?: "active" | "completed" | "locked";
          lock_date?: string | null;
          savings_mode?: "flexible" | "objectif" | "bloquee";
          interest_rate?: number;
          last_deposit_at?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      transactions: {
        Row: {
          id: string;
          user_id: string;
          tirelire_id: string | null;
          dossier_id: string | null;
          type: "deposit" | "withdrawal" | "escrow" | "tontine" | "yield";
          title: string;
          amount: number;
          channel: "mtn" | "orange" | "wave" | "sequestre";
          reference: string;
          status: "confirmed" | "pending" | "rejected" | "failed";
          operator_ref: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          tirelire_id?: string | null;
          dossier_id?: string | null;
          type: "deposit" | "withdrawal" | "escrow" | "tontine" | "yield";
          title: string;
          amount: number;
          channel: "mtn" | "orange" | "wave" | "sequestre";
          reference: string;
          status?: "confirmed" | "pending" | "rejected" | "failed";
          operator_ref?: string | null;
          created_at?: string;
        };
        Update: {
          status?: "confirmed" | "pending" | "rejected" | "failed";
          operator_ref?: string | null;
        };
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: "ussd" | "quorum" | "sms" | "security" | "reminder" | "yield";
          title: string;
          message: string;
          is_read: boolean;
          metadata: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: "ussd" | "quorum" | "sms" | "security" | "reminder" | "yield";
          title: string;
          message: string;
          is_read?: boolean;
          metadata?: Json | null;
          created_at?: string;
        };
        Update: {
          is_read?: boolean;
        };
        Relationships: [];
      };
      push_subscriptions: {
        Row: {
          id: string;
          user_id: string;
          endpoint: string;
          p256dh: string;
          auth: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          endpoint: string;
          p256dh: string;
          auth: string;
          created_at?: string;
        };
        Update: {
          p256dh?: string;
          auth?: string;
        };
        Relationships: [];
      };
      salons: {
        Row: {
          id: string;
          code: string;
          name: string;
          admin_id: string;
          notaire_id: string | null;
          target_amount: number;
          current_amount: number;
          status: "active" | "locked" | "executed" | "rejected";
          created_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          name: string;
          admin_id: string;
          notaire_id?: string | null;
          target_amount: number;
          current_amount?: number;
          status?: "active" | "locked" | "executed" | "rejected";
          created_at?: string;
        };
        Update: {
          current_amount?: number;
          status?: "active" | "locked" | "executed" | "rejected";
        };
        Relationships: [];
      };
      salon_members: {
        Row: {
          id: string;
          salon_id: string;
          user_id: string | null;
          name: string;
          phone: string;
          role: "admin" | "membre" | "notaire";
          contribution: number;
          status: "scelle" | "en_attente";
          joined_at: string;
        };
        Insert: {
          id?: string;
          salon_id: string;
          user_id?: string | null;
          name: string;
          phone: string;
          role?: "admin" | "membre" | "notaire";
          contribution?: number;
          status?: "scelle" | "en_attente";
          joined_at?: string;
        };
        Update: {
          contribution?: number;
          status?: "scelle" | "en_attente";
        };
        Relationships: [];
      };
      salon_votes: {
        Row: {
          id: string;
          salon_id: string;
          member_id: string;
          vote: "approve" | "reject" | "pending";
          voted_at: string;
        };
        Insert: {
          id?: string;
          salon_id: string;
          member_id: string;
          vote: "approve" | "reject" | "pending";
          voted_at?: string;
        };
        Update: {
          vote?: "approve" | "reject" | "pending";
          voted_at?: string;
        };
        Relationships: [];
      };
      savings_reminders: {
        Row: {
          id: string;
          user_id: string;
          tirelire_id: string;
          reminder_type: "deadline" | "missed_payment" | "milestone";
          trigger_days_before: number;
          is_active: boolean;
          last_sent_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          tirelire_id: string;
          reminder_type: "deadline" | "missed_payment" | "milestone";
          trigger_days_before?: number;
          is_active?: boolean;
          last_sent_at?: string | null;
          created_at?: string;
        };
        Update: {
          is_active?: boolean;
          last_sent_at?: string | null;
        };
        Relationships: [];
      };
      tontine_rounds: {
        Row: {
          id: string;
          salon_id: string;
          round_number: number;
          beneficiary_name: string;
          beneficiary_phone: string;
          due_date: string;
          amount: number;
          status: "scheduled" | "paid" | "late";
          created_at: string;
        };
        Insert: {
          id?: string;
          salon_id: string;
          round_number: number;
          beneficiary_name: string;
          beneficiary_phone: string;
          due_date: string;
          amount: number;
          status?: "scheduled" | "paid" | "late";
          created_at?: string;
        };
        Update: {
          status?: "scheduled" | "paid" | "late";
        };
        Relationships: [];
      };
      user_sessions: {
        Row: {
          id: string;
          user_id: string;
          session_key: string;
          device_label: string;
          device_type: string;
          location: string;
          ip_address: string | null;
          last_active_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          session_key: string;
          device_label: string;
          device_type?: string;
          location?: string;
          ip_address?: string | null;
          last_active_at?: string;
          created_at?: string;
        };
        Update: {
          device_label?: string;
          device_type?: string;
          location?: string;
          ip_address?: string | null;
          last_active_at?: string;
        };
        Relationships: [];
      };
      support_tickets: {
        Row: {
          id: string;
          user_id: string;
          reference: string;
          category: "depot" | "retrait" | "tontine" | "kyc" | "securite" | "autre";
          transaction_ref: string | null;
          subject: string;
          message: string;
          status: "open" | "in_progress" | "resolved" | "closed";
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          reference: string;
          category: "depot" | "retrait" | "tontine" | "kyc" | "securite" | "autre";
          transaction_ref?: string | null;
          subject: string;
          message: string;
          status?: "open" | "in_progress" | "resolved" | "closed";
          created_at?: string;
        };
        Update: {
          status?: "open" | "in_progress" | "resolved" | "closed";
        };
        Relationships: [];
      };
      audit_logs: {
        Row: {
          id: string;
          user_id: string | null;
          action: string;
          resource: string;
          metadata: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          action: string;
          resource: string;
          metadata?: Json | null;
          created_at?: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      rpc_deposit_tirelire: {
        Args: { p_tirelire_id: string; p_amount: number; p_channel: string; p_reference: string };
        Returns: Json;
      };
      rpc_withdraw_tirelire: {
        Args: { p_tirelire_id: string; p_amount: number; p_channel: string; p_reference: string };
        Returns: Json;
      };
      rpc_transfer_tirelire: {
        Args: { p_from_tirelire_id: string; p_to_tirelire_id: string; p_amount: number; p_reference: string };
        Returns: Json;
      };
      rpc_refund_failed_withdrawal: {
        Args: { p_user_id: string; p_tirelire_id: string; p_amount: number; p_reference: string };
        Returns: Json;
      };
      rpc_confirm_campay_deposit: {
        Args: { p_reference: string; p_operator_ref: string; p_paid_amount: number; p_currency?: string };
        Returns: Json;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
