export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      orders: {
        Row: {
          id: string
          restaurant_id: string
          order_number: string
          order_type: string
          table_id: string | null
          session_id: string | null
          customer_id: string | null
          staff_id: string | null
          guest_count: number | null
          status: string
          payment_status: string
          subtotal: number
          discount_amount: number
          discount_percent: number | null
          discount_reason: string | null
          service_charge: number | null
          tax_amount: number
          total_amount: number
          paid_amount: number
          delivery_address: Json | null
          delivery_fee: number | null
          delivery_notes: string | null
          notes: string | null
          kitchen_notes: string | null
          confirmed_at: string | null
          preparing_at: string | null
          ready_at: string | null
          served_at: string | null
          completed_at: string | null
          cancelled_at: string | null
          cancellation_reason: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          restaurant_id: string
          order_number: string
          order_type: string
          table_id?: string | null
          session_id?: string | null
          customer_id?: string | null
          staff_id?: string | null
          guest_count?: number | null
          status?: string
          payment_status?: string
          subtotal?: number
          discount_amount?: number
          discount_percent?: number | null
          discount_reason?: string | null
          service_charge?: number | null
          tax_amount?: number
          total_amount?: number
          paid_amount?: number
          delivery_address?: Json | null
          delivery_fee?: number | null
          delivery_notes?: string | null
          notes?: string | null
          kitchen_notes?: string | null
          confirmed_at?: string | null
          preparing_at?: string | null
          ready_at?: string | null
          served_at?: string | null
          completed_at?: string | null
          cancelled_at?: string | null
          cancellation_reason?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          restaurant_id?: string
          order_number?: string
          order_type?: string
          table_id?: string | null
          session_id?: string | null
          customer_id?: string | null
          staff_id?: string | null
          guest_count?: number | null
          status?: string
          payment_status?: string
          subtotal?: number
          discount_amount?: number
          discount_percent?: number | null
          discount_reason?: string | null
          service_charge?: number | null
          tax_amount?: number
          total_amount?: number
          paid_amount?: number
          delivery_address?: Json | null
          delivery_fee?: number | null
          delivery_notes?: string | null
          notes?: string | null
          kitchen_notes?: string | null
          confirmed_at?: string | null
          preparing_at?: string | null
          ready_at?: string | null
          served_at?: string | null
          completed_at?: string | null
          cancelled_at?: string | null
          cancellation_reason?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          menu_item_id: string
          kot_id: string | null
          item_name: string
          quantity: number
          unit_price: number
          total_price: number
          addons: Json | null
          addons_total: number | null
          notes: string | null
          status: string
          serve_status: string | null
          served_qty: number | null
          sent_to_kitchen_at: string | null
          ready_at: string | null
          served_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          order_id: string
          menu_item_id: string
          kot_id?: string | null
          item_name: string
          quantity?: number
          unit_price: number
          total_price: number
          addons?: Json | null
          addons_total?: number | null
          notes?: string | null
          status?: string
          serve_status?: string | null
          served_qty?: number | null
          sent_to_kitchen_at?: string | null
          ready_at?: string | null
          served_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          menu_item_id?: string
          kot_id?: string | null
          item_name?: string
          quantity?: number
          unit_price?: number
          total_price?: number
          addons?: Json | null
          addons_total?: number | null
          notes?: string | null
          status?: string
          serve_status?: string | null
          served_qty?: number | null
          sent_to_kitchen_at?: string | null
          ready_at?: string | null
          served_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      kot: {
        Row: {
          id: string
          restaurant_id: string
          order_id: string
          department_id: string | null
          kot_number: string
          status: string
          priority: string
          notes: string | null
          created_by: string | null
          sent_to_kitchen_at: string | null
          acknowledged_at: string | null
          acknowledged_by: string | null
          started_at: string | null
          completed_at: string | null
          completed_by: string | null
          served_at: string | null
          served_by: string | null
          printed_at: string | null
          cancelled_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          restaurant_id: string
          order_id: string
          department_id?: string | null
          kot_number: string
          status?: string
          priority?: string
          notes?: string | null
          created_by?: string | null
          sent_to_kitchen_at?: string | null
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          started_at?: string | null
          completed_at?: string | null
          completed_by?: string | null
          served_at?: string | null
          served_by?: string | null
          printed_at?: string | null
          cancelled_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          restaurant_id?: string
          order_id?: string
          department_id?: string | null
          kot_number?: string
          status?: string
          priority?: string
          notes?: string | null
          created_by?: string | null
          sent_to_kitchen_at?: string | null
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          started_at?: string | null
          completed_at?: string | null
          completed_by?: string | null
          served_at?: string | null
          served_by?: string | null
          printed_at?: string | null
          cancelled_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          id: string
          restaurant_id: string
          order_id: string
          payment_method: string
          amount: number
          tender_amount: number | null
          change_amount: number | null
          tip_amount: number | null
          reference_number: string | null
          provider_transaction_id: string | null
          received_by: string | null
          notes: string | null
          status: string
          paid_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          restaurant_id: string
          order_id: string
          payment_method: string
          amount: number
          tender_amount?: number | null
          change_amount?: number | null
          tip_amount?: number | null
          reference_number?: string | null
          provider_transaction_id?: string | null
          received_by?: string | null
          notes?: string | null
          status?: string
          paid_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          restaurant_id?: string
          order_id?: string
          payment_method?: string
          amount?: number
          tender_amount?: number | null
          change_amount?: number | null
          tip_amount?: number | null
          reference_number?: string | null
          provider_transaction_id?: string | null
          received_by?: string | null
          notes?: string | null
          status?: string
          paid_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      tables: {
        Row: {
          id: string
          restaurant_id: string
          table_number: number
          name: string | null
          capacity: number
          status: string
          space_id: string | null
          qr_code_url: string | null
          qr_code_token: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          restaurant_id: string
          table_number: number
          name?: string | null
          capacity?: number
          status?: string
          space_id?: string | null
          qr_code_url?: string | null
          qr_code_token?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          restaurant_id?: string
          table_number?: number
          name?: string | null
          capacity?: number
          status?: string
          space_id?: string | null
          qr_code_url?: string | null
          qr_code_token?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      table_sessions: {
        Row: {
          id: string
          restaurant_id: string
          table_id: string
          status: string | null
          guest_count: number | null
          notes: string | null
          started_at: string | null
          ended_at: string | null
          closed_by: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          restaurant_id: string
          table_id: string
          status?: string | null
          guest_count?: number | null
          notes?: string | null
          started_at?: string | null
          ended_at?: string | null
          closed_by?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          restaurant_id?: string
          table_id?: string
          status?: string | null
          guest_count?: number | null
          notes?: string | null
          started_at?: string | null
          ended_at?: string | null
          closed_by?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      menu_items: {
        Row: {
          id: string
          restaurant_id: string
          category_id: string
          name: string
          description: string | null
          price: number
          is_available: boolean
          is_featured: boolean
          is_veg: boolean
          is_vegan: boolean
          is_gluten_free: boolean
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          restaurant_id: string
          category_id: string
          name: string
          description?: string | null
          price: number
          is_available?: boolean
          is_featured?: boolean
          is_veg?: boolean
          is_vegan?: boolean
          is_gluten_free?: boolean
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          restaurant_id?: string
          category_id?: string
          name?: string
          description?: string | null
          price?: number
          is_available?: boolean
          is_featured?: boolean
          is_veg?: boolean
          is_vegan?: boolean
          is_gluten_free?: boolean
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      menu_categories: {
        Row: {
          id: string
          restaurant_id: string
          name: string
          description: string | null
          icon: string | null
          color: string | null
          is_active: boolean
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          restaurant_id: string
          name: string
          description?: string | null
          icon?: string | null
          color?: string | null
          is_active?: boolean
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          restaurant_id?: string
          name?: string
          description?: string | null
          icon?: string | null
          color?: string | null
          is_active?: boolean
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      restaurants: {
        Row: {
          id: string
          owner_id: string
          name: string
          slug: string
          email: string | null
          phone: string | null
          address: string | null
          city: string | null
          logo_url: string | null
          cover_image_url: string | null
          currency: string
          timezone: string
          tax_rate: number
          is_vat_registered: boolean
          pan_number: string | null
          vat_number: string | null
          opening_hours: Json
          settings: Json
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          owner_id: string
          name: string
          slug: string
          email?: string | null
          phone?: string | null
          address?: string | null
          city?: string | null
          logo_url?: string | null
          cover_image_url?: string | null
          currency?: string
          timezone?: string
          tax_rate?: number
          is_vat_registered?: boolean
          pan_number?: string | null
          vat_number?: string | null
          opening_hours?: Json
          settings?: Json
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          owner_id?: string
          name?: string
          slug?: string
          email?: string | null
          phone?: string | null
          address?: string | null
          city?: string | null
          logo_url?: string | null
          cover_image_url?: string | null
          currency?: string
          timezone?: string
          tax_rate?: number
          is_vat_registered?: boolean
          pan_number?: string | null
          vat_number?: string | null
          opening_hours?: Json
          settings?: Json
          status?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      staff: {
        Row: {
          id: string
          restaurant_id: string
          role_id: string
          user_id: string | null
          email: string | null
          phone: string | null
          display_name: string | null
          pin_hash: string | null
          status: string
          department: string | null
          joined_at: string
          last_login_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          restaurant_id: string
          role_id: string
          user_id?: string | null
          email?: string | null
          phone?: string | null
          display_name?: string | null
          pin_hash?: string | null
          status?: string
          department?: string | null
          joined_at?: string
          last_login_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          restaurant_id?: string
          role_id?: string
          user_id?: string | null
          email?: string | null
          phone?: string | null
          display_name?: string | null
          pin_hash?: string | null
          status?: string
          department?: string | null
          joined_at?: string
          last_login_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      customers: {
        Row: {
          id: string
          restaurant_id: string
          name: string
          email: string | null
          phone: string | null
          address: string | null
          notes: string | null
          total_orders: number
          total_spent: number
          loyalty_points: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          restaurant_id: string
          name: string
          email?: string | null
          phone?: string | null
          address?: string | null
          notes?: string | null
          total_orders?: number
          total_spent?: number
          loyalty_points?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          restaurant_id?: string
          name?: string
          email?: string | null
          phone?: string | null
          address?: string | null
          notes?: string | null
          total_orders?: number
          total_spent?: number
          loyalty_points?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      departments: {
        Row: {
          id: string
          restaurant_id: string
          name: string
          description: string | null
          is_active: boolean
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          restaurant_id: string
          name: string
          description?: string | null
          is_active?: boolean
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          restaurant_id?: string
          name?: string
          description?: string | null
          is_active?: boolean
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_order: {
        Args: {
          p_restaurant_id: string
          p_table_id?: string
          p_order_type?: string
          p_items?: Json
          p_customer_id?: string
          p_notes?: string
          p_staff_id?: string
          p_user_id?: string
        }
        Returns: Json
      }
      process_payment: {
        Args: {
          p_restaurant_id: string
          p_order_id: string
          p_payment_method: string
          p_amount: number
          p_tender_amount?: number
          p_change_amount?: number
          p_reference_number?: string
          p_provider_transaction_id?: string
          p_notes?: string
          p_staff_id?: string
          p_user_id?: string
          p_tip_amount?: number
          p_mark_order_completed?: boolean
        }
        Returns: Json
      }
      confirm_qr_order: {
        Args: {
          p_order_id: string
          p_staff_id?: string
          p_user_id?: string
        }
        Returns: Json
      }
      update_order_status: {
        Args: {
          p_order_id: string
          p_status: string
          p_staff_id?: string
          p_user_id?: string
        }
        Returns: Json
      }
      cancel_order: {
        Args: {
          p_order_id: string
          p_reason: string
          p_staff_id?: string
          p_user_id?: string
          p_restaurant_id?: string
          p_refund_required?: boolean
        }
        Returns: Json
      }
      start_table_session: {
        Args: {
          p_restaurant_id: string
          p_table_id: string
          p_guest_count?: number
          p_staff_id?: string
          p_user_id?: string
        }
        Returns: Json
      }
      close_table_session: {
        Args: {
          p_session_id: string
          p_staff_id?: string
          p_user_id?: string
        }
        Returns: Json
      }
      get_active_session_for_table: {
        Args: {
          p_table_id: string
        }
        Returns: string | null
      }
      generate_order_number: {
        Args: {
          p_restaurant_id: string
        }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// Type aliases for convenience
export type Order = Database["public"]["Tables"]["orders"]["Row"]
export type OrderInsert = Database["public"]["Tables"]["orders"]["Insert"]
export type OrderUpdate = Database["public"]["Tables"]["orders"]["Update"]
export type OrderItem = Database["public"]["Tables"]["order_items"]["Row"]
export type OrderItemInsert = Database["public"]["Tables"]["order_items"]["Insert"]
export type OrderItemUpdate = Database["public"]["Tables"]["order_items"]["Update"]
export type KOT = Database["public"]["Tables"]["kot"]["Row"]
export type KOTInsert = Database["public"]["Tables"]["kot"]["Insert"]
export type KOTUpdate = Database["public"]["Tables"]["kot"]["Update"]
export type Payment = Database["public"]["Tables"]["payments"]["Row"]
export type PaymentInsert = Database["public"]["Tables"]["payments"]["Insert"]
export type Table = Database["public"]["Tables"]["tables"]["Row"]
export type TableSession = Database["public"]["Tables"]["table_sessions"]["Row"]
export type MenuItem = Database["public"]["Tables"]["menu_items"]["Row"]
export type MenuCategory = Database["public"]["Tables"]["menu_categories"]["Row"]
export type Restaurant = Database["public"]["Tables"]["restaurants"]["Row"]
export type Staff = Database["public"]["Tables"]["staff"]["Row"]
export type Customer = Database["public"]["Tables"]["customers"]["Row"]
export type Department = Database["public"]["Tables"]["departments"]["Row"]

// Status types
export type OrderStatus = "pending" | "confirmed" | "preparing" | "ready" | "served" | "completed" | "cancelled"
export type PaymentStatus = "unpaid" | "partial" | "paid" | "refunded"
export type KOTStatus = "pending" | "sent_to_kitchen" | "acknowledged" | "preparing" | "completed" | "served" | "cancelled"
export type PaymentMethod = "cash" | "card" | "esewa" | "khalti" | "fonepay" | "bank_transfer" | "qr" | "wallet" | "credit" | "other"
export type OrderType = "dine_in" | "takeaway" | "delivery"
export type ServeStatus = "NOT_SERVED" | "PARTIALLY_SERVED" | "SERVED"
