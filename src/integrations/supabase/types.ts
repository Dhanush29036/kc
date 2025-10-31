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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      activity_feed: {
        Row: {
          activity_type: string
          created_at: string | null
          description: string
          donation_id: string | null
          id: string
          location: string | null
          user_id: string | null
        }
        Insert: {
          activity_type: string
          created_at?: string | null
          description: string
          donation_id?: string | null
          id?: string
          location?: string | null
          user_id?: string | null
        }
        Update: {
          activity_type?: string
          created_at?: string | null
          description?: string
          donation_id?: string | null
          id?: string
          location?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activity_feed_donation_id_fkey"
            columns: ["donation_id"]
            isOneToOne: false
            referencedRelation: "donations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_feed_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      donations: {
        Row: {
          ai_metadata: Json | null
          assigned_volunteer_id: string | null
          blockchain_hash: string | null
          created_at: string | null
          delivery_photo_url: string | null
          delivery_time: string | null
          donor_id: string | null
          estimated_shelf_life_hours: number | null
          food_grade: Database["public"]["Enums"]["food_grade"] | null
          id: string
          item_category: Database["public"]["Enums"]["item_category"]
          item_description: string
          matched_organization_id: string | null
          perishability_score: number | null
          photo_url: string | null
          pickup_address: string
          pickup_city: string
          pickup_latitude: number | null
          pickup_longitude: number | null
          pickup_time: string | null
          quantity: number
          status: Database["public"]["Enums"]["donation_status"] | null
          unit: string
          updated_at: string | null
          verification_code: string | null
        }
        Insert: {
          ai_metadata?: Json | null
          assigned_volunteer_id?: string | null
          blockchain_hash?: string | null
          created_at?: string | null
          delivery_photo_url?: string | null
          delivery_time?: string | null
          donor_id?: string | null
          estimated_shelf_life_hours?: number | null
          food_grade?: Database["public"]["Enums"]["food_grade"] | null
          id?: string
          item_category: Database["public"]["Enums"]["item_category"]
          item_description: string
          matched_organization_id?: string | null
          perishability_score?: number | null
          photo_url?: string | null
          pickup_address: string
          pickup_city: string
          pickup_latitude?: number | null
          pickup_longitude?: number | null
          pickup_time?: string | null
          quantity: number
          status?: Database["public"]["Enums"]["donation_status"] | null
          unit: string
          updated_at?: string | null
          verification_code?: string | null
        }
        Update: {
          ai_metadata?: Json | null
          assigned_volunteer_id?: string | null
          blockchain_hash?: string | null
          created_at?: string | null
          delivery_photo_url?: string | null
          delivery_time?: string | null
          donor_id?: string | null
          estimated_shelf_life_hours?: number | null
          food_grade?: Database["public"]["Enums"]["food_grade"] | null
          id?: string
          item_category?: Database["public"]["Enums"]["item_category"]
          item_description?: string
          matched_organization_id?: string | null
          perishability_score?: number | null
          photo_url?: string | null
          pickup_address?: string
          pickup_city?: string
          pickup_latitude?: number | null
          pickup_longitude?: number | null
          pickup_time?: string | null
          quantity?: number
          status?: Database["public"]["Enums"]["donation_status"] | null
          unit?: string
          updated_at?: string | null
          verification_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "donations_assigned_volunteer_id_fkey"
            columns: ["assigned_volunteer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "donations_donor_id_fkey"
            columns: ["donor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "donations_matched_organization_id_fkey"
            columns: ["matched_organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      impact_metrics: {
        Row: {
          donation_id: string | null
          id: string
          metric_type: string
          recorded_at: string | null
          unit: string
          user_id: string | null
          value: number
        }
        Insert: {
          donation_id?: string | null
          id?: string
          metric_type: string
          recorded_at?: string | null
          unit: string
          user_id?: string | null
          value: number
        }
        Update: {
          donation_id?: string | null
          id?: string
          metric_type?: string
          recorded_at?: string | null
          unit?: string
          user_id?: string | null
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "impact_metrics_donation_id_fkey"
            columns: ["donation_id"]
            isOneToOne: false
            referencedRelation: "donations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "impact_metrics_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          address: string
          capacity: number | null
          city: string
          created_at: string | null
          current_needs: Json | null
          id: string
          latitude: number | null
          longitude: number | null
          name: string
          organization_type: string | null
          priority_score: number | null
          registration_number: string | null
          updated_at: string | null
          user_id: string | null
          verified: boolean | null
        }
        Insert: {
          address: string
          capacity?: number | null
          city: string
          created_at?: string | null
          current_needs?: Json | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          name: string
          organization_type?: string | null
          priority_score?: number | null
          registration_number?: string | null
          updated_at?: string | null
          user_id?: string | null
          verified?: boolean | null
        }
        Update: {
          address?: string
          capacity?: number | null
          city?: string
          created_at?: string | null
          current_needs?: Json | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          name?: string
          organization_type?: string | null
          priority_score?: number | null
          registration_number?: string | null
          updated_at?: string | null
          user_id?: string | null
          verified?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "organizations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          address: string | null
          avatar_url: string | null
          badges: Json | null
          city: string | null
          created_at: string | null
          full_name: string
          id: string
          latitude: number | null
          longitude: number | null
          phone: string | null
          rating: number | null
          role: Database["public"]["Enums"]["user_role"]
          total_contributions: number | null
          updated_at: string | null
          verified: boolean | null
        }
        Insert: {
          address?: string | null
          avatar_url?: string | null
          badges?: Json | null
          city?: string | null
          created_at?: string | null
          full_name: string
          id: string
          latitude?: number | null
          longitude?: number | null
          phone?: string | null
          rating?: number | null
          role?: Database["public"]["Enums"]["user_role"]
          total_contributions?: number | null
          updated_at?: string | null
          verified?: boolean | null
        }
        Update: {
          address?: string | null
          avatar_url?: string | null
          badges?: Json | null
          city?: string | null
          created_at?: string | null
          full_name?: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          phone?: string | null
          rating?: number | null
          role?: Database["public"]["Enums"]["user_role"]
          total_contributions?: number | null
          updated_at?: string | null
          verified?: boolean | null
        }
        Relationships: []
      }
      volunteer_tasks: {
        Row: {
          accepted_at: string | null
          completed_at: string | null
          created_at: string | null
          distance_km: number | null
          donation_id: string | null
          estimated_time_minutes: number | null
          feedback: string | null
          id: string
          rating: number | null
          route_optimization_data: Json | null
          started_at: string | null
          status: string | null
          volunteer_id: string | null
        }
        Insert: {
          accepted_at?: string | null
          completed_at?: string | null
          created_at?: string | null
          distance_km?: number | null
          donation_id?: string | null
          estimated_time_minutes?: number | null
          feedback?: string | null
          id?: string
          rating?: number | null
          route_optimization_data?: Json | null
          started_at?: string | null
          status?: string | null
          volunteer_id?: string | null
        }
        Update: {
          accepted_at?: string | null
          completed_at?: string | null
          created_at?: string | null
          distance_km?: number | null
          donation_id?: string | null
          estimated_time_minutes?: number | null
          feedback?: string | null
          id?: string
          rating?: number | null
          route_optimization_data?: Json | null
          started_at?: string | null
          status?: string | null
          volunteer_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "volunteer_tasks_donation_id_fkey"
            columns: ["donation_id"]
            isOneToOne: false
            referencedRelation: "donations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "volunteer_tasks_volunteer_id_fkey"
            columns: ["volunteer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      donation_status:
        | "pending"
        | "matched"
        | "in_transit"
        | "delivered"
        | "cancelled"
      food_grade: "A" | "B" | "C" | "not_applicable"
      item_category: "food" | "clothes" | "books" | "electronics" | "other"
      user_role: "donor" | "ngo" | "volunteer" | "admin"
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
      donation_status: [
        "pending",
        "matched",
        "in_transit",
        "delivered",
        "cancelled",
      ],
      food_grade: ["A", "B", "C", "not_applicable"],
      item_category: ["food", "clothes", "books", "electronics", "other"],
      user_role: ["donor", "ngo", "volunteer", "admin"],
    },
  },
} as const
