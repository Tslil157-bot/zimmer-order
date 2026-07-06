export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      booking_links: {
        Row: {
          active: boolean
          created_at: string
          expires_at: string | null
          id: string
          label: string | null
          owner_id: string
          token: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          expires_at?: string | null
          id?: string
          label?: string | null
          owner_id: string
          token?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          expires_at?: string | null
          id?: string
          label?: string | null
          owner_id?: string
          token?: string
        }
        Relationships: []
      }
      bookings: {
        Row: {
          cancellation_policy_snapshot: string | null
          cc_cleared_at: string | null
          cc_cvv: string | null
          cc_expiry: string | null
          cc_full_number: string | null
          cc_holder_name: string | null
          cc_last4: string | null
          cc_scan_path: string | null
          checkin_date: string | null
          checkout_date: string | null
          created_at: string
          custom_data: Json | null
          guest_address: string | null
          guest_email: string | null
          guest_id_number: string | null
          guest_name: string | null
          guest_phone: string | null
          id: string
          link_id: string | null
          num_guests: number | null
          owner_id: string
          policy_accepted: boolean | null
          signature_data_url: string | null
          status: Database["public"]["Enums"]["booking_status"]
        }
        Insert: {
          cancellation_policy_snapshot?: string | null
          cc_cleared_at?: string | null
          cc_cvv?: string | null
          cc_expiry?: string | null
          cc_full_number?: string | null
          cc_holder_name?: string | null
          cc_last4?: string | null
          cc_scan_path?: string | null
          checkin_date?: string | null
          checkout_date?: string | null
          created_at?: string
          custom_data?: Json | null
          guest_address?: string | null
          guest_email?: string | null
          guest_id_number?: string | null
          guest_name?: string | null
          guest_phone?: string | null
          id?: string
          link_id?: string | null
          num_guests?: number | null
          owner_id: string
          policy_accepted?: boolean | null
          signature_data_url?: string | null
          status?: Database["public"]["Enums"]["booking_status"]
        }
        Update: {
          cancellation_policy_snapshot?: string | null
          cc_cleared_at?: string | null
          cc_cvv?: string | null
          cc_expiry?: string | null
          cc_full_number?: string | null
          cc_holder_name?: string | null
          cc_last4?: string | null
          cc_scan_path?: string | null
          checkin_date?: string | null
          checkout_date?: string | null
          created_at?: string
          custom_data?: Json | null
          guest_address?: string | null
          guest_email?: string | null
          guest_id_number?: string | null
          guest_name?: string | null
          guest_phone?: string | null
          id?: string
          link_id?: string | null
          num_guests?: number | null
          owner_id?: string
          policy_accepted?: boolean | null
          signature_data_url?: string | null
          status?: Database["public"]["Enums"]["booking_status"]
        }
        Relationships: [
          {
            foreignKeyName: "bookings_link_id_fkey"
            columns: ["link_id"]
            isOneToOne: false
            referencedRelation: "booking_links"
            referencedColumns: ["id"]
          },
        ]
      }
      form_fields: {
        Row: {
          created_at: string
          field_group: string
          field_type: string
          id: string
          label: string
          owner_id: string
          position: number
          required: boolean
        }
        Insert: {
          created_at?: string
          field_group?: string
          field_type?: string
          id?: string
          label: string
          owner_id: string
          position?: number
          required?: boolean
        }
        Update: {
          created_at?: string
          field_group?: string
          field_type?: string
          id?: string
          label?: string
          owner_id?: string
          position?: number
          required?: boolean
        }
        Relationships: []
      }
      profiles: {
        Row: {
          cancellation_policy: string | null
          created_at: string
          email: string | null
          id: string
          logo_url: string | null
          owner_name: string | null
          phone: string | null
          regulations: string | null
          standard_fields_config: Json
          updated_at: string
          zimmer_name: string | null
        }
        Insert: {
          cancellation_policy?: string | null
          created_at?: string
          email?: string | null
          id: string
          logo_url?: string | null
          owner_name?: string | null
          phone?: string | null
          regulations?: string | null
          standard_fields_config?: Json
          updated_at?: string
          zimmer_name?: string | null
        }
        Update: {
          cancellation_policy?: string | null
          created_at?: string
          email?: string | null
          id?: string
          logo_url?: string | null
          owner_name?: string | null
          phone?: string | null
          regulations?: string | null
          standard_fields_config?: Json
          updated_at?: string
          zimmer_name?: string | null
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_public_profile: {
        Args: { _owner_id: string }
        Returns: {
          cancellation_policy: string
          id: string
          logo_url: string
          owner_name: string
          regulations: string
          standard_fields_config: Json
          zimmer_name: string
        }[]
      }
    }
    Enums: {
      booking_status:
        | "waiting"
        | "signed"
        | "confirmed"
        | "cancelled"
        | "checked_out"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      booking_status: [
        "waiting",
        "signed",
        "confirmed",
        "cancelled",
        "checked_out",
      ],
    },
  },
} as const
