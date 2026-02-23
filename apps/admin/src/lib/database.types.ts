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
      account_heads: {
        Row: {
          account_type: string
          code: string
          created_at: string | null
          current_balance: number | null
          description: string | null
          id: string
          is_active: boolean | null
          is_system: boolean | null
          name: string
          name_nepali: string | null
          opening_balance: number | null
          parent_id: string | null
          restaurant_id: string
          sort_order: number | null
          updated_at: string | null
        }
        Insert: {
          account_type: string
          code: string
          created_at?: string | null
          current_balance?: number | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          is_system?: boolean | null
          name: string
          name_nepali?: string | null
          opening_balance?: number | null
          parent_id?: string | null
          restaurant_id: string
          sort_order?: number | null
          updated_at?: string | null
        }
        Update: {
          account_type?: string
          code?: string
          created_at?: string | null
          current_balance?: number | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          is_system?: boolean | null
          name?: string
          name_nepali?: string | null
          opening_balance?: number | null
          parent_id?: string | null
          restaurant_id?: string
          sort_order?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "account_heads_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "account_heads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_heads_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      activity_logs: {
        Row: {
          action: string
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          ip_address: unknown
          metadata: Json | null
          new_data: Json | null
          old_data: Json | null
          restaurant_id: string
          staff_id: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          new_data?: Json | null
          old_data?: Json | null
          restaurant_id: string
          staff_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          new_data?: Json | null
          old_data?: Json | null
          restaurant_id?: string
          staff_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activity_logs_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_logs_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "admin_users_view"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_audit_logs: {
        Row: {
          action: string
          admin_user_id: string
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          ip_address: unknown
          new_data: Json | null
          old_data: Json | null
          organization_id: string | null
          reason: string | null
          restaurant_id: string | null
          user_agent: string | null
        }
        Insert: {
          action: string
          admin_user_id: string
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          ip_address?: unknown
          new_data?: Json | null
          old_data?: Json | null
          organization_id?: string | null
          reason?: string | null
          restaurant_id?: string | null
          user_agent?: string | null
        }
        Update: {
          action?: string
          admin_user_id?: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          ip_address?: unknown
          new_data?: Json | null
          old_data?: Json | null
          organization_id?: string | null
          reason?: string | null
          restaurant_id?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "admin_audit_logs_admin_user_id_fkey"
            columns: ["admin_user_id"]
            isOneToOne: false
            referencedRelation: "admin_users_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_audit_logs_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_auth_rate_limits: {
        Row: {
          attempt_count: number | null
          blocked_until: string | null
          created_at: string | null
          id: string
          identifier: string
          last_attempt: string | null
        }
        Insert: {
          attempt_count?: number | null
          blocked_until?: string | null
          created_at?: string | null
          id?: string
          identifier: string
          last_attempt?: string | null
        }
        Update: {
          attempt_count?: number | null
          blocked_until?: string | null
          created_at?: string | null
          id?: string
          identifier?: string
          last_attempt?: string | null
        }
        Relationships: []
      }
      admin_notifications: {
        Row: {
          action_label: string | null
          action_url: string | null
          created_at: string | null
          expires_at: string | null
          id: string
          is_read: boolean | null
          message: string
          metadata: Json | null
          read_at: string | null
          target_user_id: string | null
          title: string
          type: string
        }
        Insert: {
          action_label?: string | null
          action_url?: string | null
          created_at?: string | null
          expires_at?: string | null
          id?: string
          is_read?: boolean | null
          message: string
          metadata?: Json | null
          read_at?: string | null
          target_user_id?: string | null
          title: string
          type?: string
        }
        Update: {
          action_label?: string | null
          action_url?: string | null
          created_at?: string | null
          expires_at?: string | null
          id?: string
          is_read?: boolean | null
          message?: string
          metadata?: Json | null
          read_at?: string | null
          target_user_id?: string | null
          title?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_notifications_target_user_id_fkey"
            columns: ["target_user_id"]
            isOneToOne: false
            referencedRelation: "admin_users_view"
            referencedColumns: ["id"]
          },
        ]
      }
      analytics_events: {
        Row: {
          created_at: string | null
          event_date: string | null
          event_type: string
          id: string
          properties: Json | null
          restaurant_id: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          event_date?: string | null
          event_type: string
          id?: string
          properties?: Json | null
          restaurant_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          event_date?: string | null
          event_type?: string
          id?: string
          properties?: Json | null
          restaurant_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "analytics_events_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "analytics_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "admin_users_view"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string
          id: string
          ip_address: unknown
          metadata: Json | null
          new_data: Json | null
          old_data: Json | null
          organization_id: string | null
          record_id: string | null
          restaurant_id: string | null
          table_name: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          new_data?: Json | null
          old_data?: Json | null
          organization_id?: string | null
          record_id?: string | null
          restaurant_id?: string | null
          table_name?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          new_data?: Json | null
          old_data?: Json | null
          organization_id?: string | null
          record_id?: string | null
          restaurant_id?: string | null
          table_name?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "admin_users_view"
            referencedColumns: ["id"]
          },
        ]
      }
      auth_rate_limits: {
        Row: {
          attempt_count: number | null
          identifier: string
          last_attempt: string | null
          locked_until: string | null
        }
        Insert: {
          attempt_count?: number | null
          identifier: string
          last_attempt?: string | null
          locked_until?: string | null
        }
        Update: {
          attempt_count?: number | null
          identifier?: string
          last_attempt?: string | null
          locked_until?: string | null
        }
        Relationships: []
      }
      custom_domain_verifications: {
        Row: {
          created_at: string | null
          domain: string
          expires_at: string | null
          id: string
          verification_method: string | null
          verification_token: string
          verified_at: string | null
          website_id: string
        }
        Insert: {
          created_at?: string | null
          domain: string
          expires_at?: string | null
          id?: string
          verification_method?: string | null
          verification_token: string
          verified_at?: string | null
          website_id: string
        }
        Update: {
          created_at?: string | null
          domain?: string
          expires_at?: string | null
          id?: string
          verification_method?: string | null
          verification_token?: string
          verified_at?: string | null
          website_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "custom_domain_verifications_website_id_fkey"
            columns: ["website_id"]
            isOneToOne: false
            referencedRelation: "dine_link_websites"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          address: string | null
          anniversary: string | null
          created_at: string
          date_of_birth: string | null
          email: string | null
          id: string
          last_order_at: string | null
          loyalty_points: number
          name: string
          notes: string | null
          phone: string | null
          preferences: Json | null
          restaurant_id: string
          tags: string[] | null
          total_orders: number
          total_spent: number
          updated_at: string
        }
        Insert: {
          address?: string | null
          anniversary?: string | null
          created_at?: string
          date_of_birth?: string | null
          email?: string | null
          id?: string
          last_order_at?: string | null
          loyalty_points?: number
          name: string
          notes?: string | null
          phone?: string | null
          preferences?: Json | null
          restaurant_id: string
          tags?: string[] | null
          total_orders?: number
          total_spent?: number
          updated_at?: string
        }
        Update: {
          address?: string | null
          anniversary?: string | null
          created_at?: string
          date_of_birth?: string | null
          email?: string | null
          id?: string
          last_order_at?: string | null
          loyalty_points?: number
          name?: string
          notes?: string | null
          phone?: string | null
          preferences?: Json | null
          restaurant_id?: string
          tags?: string[] | null
          total_orders?: number
          total_spent?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "customers_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_summaries: {
        Row: {
          average_order_value: number | null
          cancelled_orders: number
          card_payments: number
          cash_payments: number
          created_at: string
          credit_payments: number
          customers_served: number
          delivery_orders: number
          digital_payments: number
          dine_in_orders: number
          discounts: number
          gross_sales: number
          hourly_sales: Json | null
          id: string
          net_sales: number
          restaurant_id: string
          service_charges: number
          summary_date: string
          table_turnover_rate: number | null
          takeaway_orders: number
          tax_collected: number
          top_items: Json | null
          total_expenses: number
          total_orders: number
          updated_at: string
        }
        Insert: {
          average_order_value?: number | null
          cancelled_orders?: number
          card_payments?: number
          cash_payments?: number
          created_at?: string
          credit_payments?: number
          customers_served?: number
          delivery_orders?: number
          digital_payments?: number
          dine_in_orders?: number
          discounts?: number
          gross_sales?: number
          hourly_sales?: Json | null
          id?: string
          net_sales?: number
          restaurant_id: string
          service_charges?: number
          summary_date: string
          table_turnover_rate?: number | null
          takeaway_orders?: number
          tax_collected?: number
          top_items?: Json | null
          total_expenses?: number
          total_orders?: number
          updated_at?: string
        }
        Update: {
          average_order_value?: number | null
          cancelled_orders?: number
          card_payments?: number
          cash_payments?: number
          created_at?: string
          credit_payments?: number
          customers_served?: number
          delivery_orders?: number
          digital_payments?: number
          dine_in_orders?: number
          discounts?: number
          gross_sales?: number
          hourly_sales?: Json | null
          id?: string
          net_sales?: number
          restaurant_id?: string
          service_charges?: number
          summary_date?: string
          table_turnover_rate?: number | null
          takeaway_orders?: number
          tax_collected?: number
          top_items?: Json | null
          total_expenses?: number
          total_orders?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_summaries_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      day_closures: {
        Row: {
          bank_payments: number | null
          bank_receipts: number | null
          cancelled_orders: number | null
          card_receipts: number | null
          cash_difference: number | null
          cash_payments: number | null
          cash_receipts: number | null
          closed_at: string | null
          closed_by: string | null
          closing_bank: number | null
          closing_cash: number | null
          closing_counter: number | null
          closing_digital: number | null
          closure_date: string
          completed_orders: number | null
          created_at: string | null
          credit_sales: number | null
          delivery_orders: number | null
          difference_reason: string | null
          digital_receipts: number | null
          dine_in_orders: number | null
          id: string
          notes: string | null
          opening_bank: number | null
          opening_cash: number | null
          opening_counter: number | null
          opening_digital: number | null
          physical_cash_count: number | null
          restaurant_id: string
          status: string | null
          takeaway_orders: number | null
          total_expenses: number | null
          total_orders: number | null
          total_payments: number | null
          total_receipts: number | null
          total_sales: number | null
          total_service_charge: number | null
          total_vat_collected: number | null
          updated_at: string | null
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          bank_payments?: number | null
          bank_receipts?: number | null
          cancelled_orders?: number | null
          card_receipts?: number | null
          cash_difference?: number | null
          cash_payments?: number | null
          cash_receipts?: number | null
          closed_at?: string | null
          closed_by?: string | null
          closing_bank?: number | null
          closing_cash?: number | null
          closing_counter?: number | null
          closing_digital?: number | null
          closure_date: string
          completed_orders?: number | null
          created_at?: string | null
          credit_sales?: number | null
          delivery_orders?: number | null
          difference_reason?: string | null
          digital_receipts?: number | null
          dine_in_orders?: number | null
          id?: string
          notes?: string | null
          opening_bank?: number | null
          opening_cash?: number | null
          opening_counter?: number | null
          opening_digital?: number | null
          physical_cash_count?: number | null
          restaurant_id: string
          status?: string | null
          takeaway_orders?: number | null
          total_expenses?: number | null
          total_orders?: number | null
          total_payments?: number | null
          total_receipts?: number | null
          total_sales?: number | null
          total_service_charge?: number | null
          total_vat_collected?: number | null
          updated_at?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          bank_payments?: number | null
          bank_receipts?: number | null
          cancelled_orders?: number | null
          card_receipts?: number | null
          cash_difference?: number | null
          cash_payments?: number | null
          cash_receipts?: number | null
          closed_at?: string | null
          closed_by?: string | null
          closing_bank?: number | null
          closing_cash?: number | null
          closing_counter?: number | null
          closing_digital?: number | null
          closure_date?: string
          completed_orders?: number | null
          created_at?: string | null
          credit_sales?: number | null
          delivery_orders?: number | null
          difference_reason?: string | null
          digital_receipts?: number | null
          dine_in_orders?: number | null
          id?: string
          notes?: string | null
          opening_bank?: number | null
          opening_cash?: number | null
          opening_counter?: number | null
          opening_digital?: number | null
          physical_cash_count?: number | null
          restaurant_id?: string
          status?: string | null
          takeaway_orders?: number | null
          total_expenses?: number | null
          total_orders?: number | null
          total_payments?: number | null
          total_receipts?: number | null
          total_sales?: number | null
          total_service_charge?: number | null
          total_vat_collected?: number | null
          updated_at?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "day_closures_closed_by_fkey"
            columns: ["closed_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "day_closures_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "day_closures_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      departments: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          printer_id: string | null
          restaurant_id: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          printer_id?: string | null
          restaurant_id: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          printer_id?: string | null
          restaurant_id?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "departments_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      device_registrations: {
        Row: {
          created_at: string
          device_id: string
          device_name: string | null
          device_type: string | null
          id: string
          is_active: boolean
          last_sync_at: string | null
          push_token: string | null
          restaurant_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          device_id: string
          device_name?: string | null
          device_type?: string | null
          id?: string
          is_active?: boolean
          last_sync_at?: string | null
          push_token?: string | null
          restaurant_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          device_id?: string
          device_name?: string | null
          device_type?: string | null
          id?: string
          is_active?: boolean
          last_sync_at?: string | null
          push_token?: string | null
          restaurant_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "device_registrations_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "device_registrations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "admin_users_view"
            referencedColumns: ["id"]
          },
        ]
      }
      dine_link_blocks: {
        Row: {
          block_type: string
          content: Json
          created_at: string | null
          grid_column: string
          grid_row: string
          id: string
          is_visible: boolean | null
          mobile_grid_column: string | null
          mobile_grid_row: string | null
          mobile_order: number | null
          settings: Json | null
          sort_order: number | null
          updated_at: string | null
          website_id: string
        }
        Insert: {
          block_type: string
          content?: Json
          created_at?: string | null
          grid_column?: string
          grid_row?: string
          id?: string
          is_visible?: boolean | null
          mobile_grid_column?: string | null
          mobile_grid_row?: string | null
          mobile_order?: number | null
          settings?: Json | null
          sort_order?: number | null
          updated_at?: string | null
          website_id: string
        }
        Update: {
          block_type?: string
          content?: Json
          created_at?: string | null
          grid_column?: string
          grid_row?: string
          id?: string
          is_visible?: boolean | null
          mobile_grid_column?: string | null
          mobile_grid_row?: string | null
          mobile_order?: number | null
          settings?: Json | null
          sort_order?: number | null
          updated_at?: string | null
          website_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dine_link_blocks_website_id_fkey"
            columns: ["website_id"]
            isOneToOne: false
            referencedRelation: "dine_link_websites"
            referencedColumns: ["id"]
          },
        ]
      }
      dine_link_websites: {
        Row: {
          created_at: string | null
          custom_domain: string | null
          custom_domain_verified: boolean | null
          favicon_url: string | null
          grid_layout: Json | null
          id: string
          is_published: boolean | null
          logo_url: string | null
          meta_description: string | null
          meta_title: string | null
          og_image_url: string | null
          restaurant_id: string
          restaurant_name: string | null
          seo_description: string | null
          seo_title: string | null
          show_branding: boolean | null
          site_title: string | null
          slug: string
          subdomain: string | null
          tagline: string | null
          theme: Json | null
          updated_at: string | null
          use_restaurant_theme: boolean | null
        }
        Insert: {
          created_at?: string | null
          custom_domain?: string | null
          custom_domain_verified?: boolean | null
          favicon_url?: string | null
          grid_layout?: Json | null
          id?: string
          is_published?: boolean | null
          logo_url?: string | null
          meta_description?: string | null
          meta_title?: string | null
          og_image_url?: string | null
          restaurant_id: string
          restaurant_name?: string | null
          seo_description?: string | null
          seo_title?: string | null
          show_branding?: boolean | null
          site_title?: string | null
          slug: string
          subdomain?: string | null
          tagline?: string | null
          theme?: Json | null
          updated_at?: string | null
          use_restaurant_theme?: boolean | null
        }
        Update: {
          created_at?: string | null
          custom_domain?: string | null
          custom_domain_verified?: boolean | null
          favicon_url?: string | null
          grid_layout?: Json | null
          id?: string
          is_published?: boolean | null
          logo_url?: string | null
          meta_description?: string | null
          meta_title?: string | null
          og_image_url?: string | null
          restaurant_id?: string
          restaurant_name?: string | null
          seo_description?: string | null
          seo_title?: string | null
          show_branding?: boolean | null
          site_title?: string | null
          slug?: string
          subdomain?: string | null
          tagline?: string | null
          theme?: Json | null
          updated_at?: string | null
          use_restaurant_theme?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "dine_link_websites_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: true
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      email_otp_verifications: {
        Row: {
          attempts: number | null
          created_at: string
          email: string
          expires_at: string
          id: string
          max_attempts: number | null
          otp_code: string
          purpose: string
          updated_at: string
          user_id: string | null
          verified_at: string | null
        }
        Insert: {
          attempts?: number | null
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          max_attempts?: number | null
          otp_code: string
          purpose?: string
          updated_at?: string
          user_id?: string | null
          verified_at?: string | null
        }
        Update: {
          attempts?: number | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          max_attempts?: number | null
          otp_code?: string
          purpose?: string
          updated_at?: string
          user_id?: string | null
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_otp_verifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "admin_users_view"
            referencedColumns: ["id"]
          },
        ]
      }
      expenses: {
        Row: {
          amount: number
          approved_at: string | null
          approved_by: string | null
          category: string
          created_at: string
          description: string
          expense_date: string
          id: string
          invoice_number: string | null
          notes: string | null
          paid_at: string | null
          receipt_url: string | null
          rejection_reason: string | null
          restaurant_id: string
          status: string
          submitted_by: string | null
          updated_at: string
          vendor_name: string | null
        }
        Insert: {
          amount: number
          approved_at?: string | null
          approved_by?: string | null
          category: string
          created_at?: string
          description: string
          expense_date?: string
          id?: string
          invoice_number?: string | null
          notes?: string | null
          paid_at?: string | null
          receipt_url?: string | null
          rejection_reason?: string | null
          restaurant_id: string
          status?: string
          submitted_by?: string | null
          updated_at?: string
          vendor_name?: string | null
        }
        Update: {
          amount?: number
          approved_at?: string | null
          approved_by?: string | null
          category?: string
          created_at?: string
          description?: string
          expense_date?: string
          id?: string
          invoice_number?: string | null
          notes?: string | null
          paid_at?: string | null
          receipt_url?: string | null
          rejection_reason?: string | null
          restaurant_id?: string
          status?: string
          submitted_by?: string | null
          updated_at?: string
          vendor_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "expenses_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_submitted_by_fkey"
            columns: ["submitted_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      export_logs: {
        Row: {
          completed_at: string | null
          created_at: string
          date_from: string | null
          date_to: string | null
          download_count: number
          error_message: string | null
          export_type: string
          file_expires_at: string | null
          file_name: string | null
          file_size_bytes: number | null
          file_url: string | null
          filters: Json | null
          format: string
          id: string
          last_downloaded_at: string | null
          organization_id: string
          restaurant_id: string | null
          started_at: string | null
          status: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          date_from?: string | null
          date_to?: string | null
          download_count?: number
          error_message?: string | null
          export_type: string
          file_expires_at?: string | null
          file_name?: string | null
          file_size_bytes?: number | null
          file_url?: string | null
          filters?: Json | null
          format: string
          id?: string
          last_downloaded_at?: string | null
          organization_id: string
          restaurant_id?: string | null
          started_at?: string | null
          status?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          date_from?: string | null
          date_to?: string | null
          download_count?: number
          error_message?: string | null
          export_type?: string
          file_expires_at?: string | null
          file_name?: string | null
          file_size_bytes?: number | null
          file_url?: string | null
          filters?: Json | null
          format?: string
          id?: string
          last_downloaded_at?: string | null
          organization_id?: string
          restaurant_id?: string | null
          started_at?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "export_logs_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "export_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "admin_users_view"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_items: {
        Row: {
          barcode: string | null
          category: string
          cost_per_unit: number
          created_at: string
          current_stock: number
          expiry_date: string | null
          id: string
          last_purchase_price: number | null
          last_restocked_at: string | null
          max_stock_level: number | null
          min_stock_level: number
          name: string
          reorder_point: number | null
          reorder_quantity: number | null
          restaurant_id: string
          sku: string | null
          status: string
          storage_location: string | null
          subcategory: string | null
          supplier_id: string | null
          track_expiry: boolean
          unit: string
          updated_at: string
        }
        Insert: {
          barcode?: string | null
          category: string
          cost_per_unit?: number
          created_at?: string
          current_stock?: number
          expiry_date?: string | null
          id?: string
          last_purchase_price?: number | null
          last_restocked_at?: string | null
          max_stock_level?: number | null
          min_stock_level?: number
          name: string
          reorder_point?: number | null
          reorder_quantity?: number | null
          restaurant_id: string
          sku?: string | null
          status?: string
          storage_location?: string | null
          subcategory?: string | null
          supplier_id?: string | null
          track_expiry?: boolean
          unit: string
          updated_at?: string
        }
        Update: {
          barcode?: string | null
          category?: string
          cost_per_unit?: number
          created_at?: string
          current_stock?: number
          expiry_date?: string | null
          id?: string
          last_purchase_price?: number | null
          last_restocked_at?: string | null
          max_stock_level?: number | null
          min_stock_level?: number
          name?: string
          reorder_point?: number | null
          reorder_quantity?: number | null
          restaurant_id?: string
          sku?: string | null
          status?: string
          storage_location?: string | null
          subcategory?: string | null
          supplier_id?: string | null
          track_expiry?: boolean
          unit?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_items_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_items_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_settings: {
        Row: {
          created_at: string | null
          footer_text: string | null
          header_text: string | null
          id: string
          invoice_number_current: number | null
          invoice_number_start: number | null
          invoice_prefix: string | null
          logo_url: string | null
          paper_size: string | null
          primary_color: string | null
          restaurant_id: string
          secondary_color: string | null
          show_logo: boolean | null
          show_payment_info: boolean | null
          show_qr_code: boolean | null
          show_tax_breakdown: boolean | null
          template_type: string | null
          terms_and_conditions: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          footer_text?: string | null
          header_text?: string | null
          id?: string
          invoice_number_current?: number | null
          invoice_number_start?: number | null
          invoice_prefix?: string | null
          logo_url?: string | null
          paper_size?: string | null
          primary_color?: string | null
          restaurant_id: string
          secondary_color?: string | null
          show_logo?: boolean | null
          show_payment_info?: boolean | null
          show_qr_code?: boolean | null
          show_tax_breakdown?: boolean | null
          template_type?: string | null
          terms_and_conditions?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          footer_text?: string | null
          header_text?: string | null
          id?: string
          invoice_number_current?: number | null
          invoice_number_start?: number | null
          invoice_prefix?: string | null
          logo_url?: string | null
          paper_size?: string | null
          primary_color?: string | null
          restaurant_id?: string
          secondary_color?: string | null
          show_logo?: boolean | null
          show_payment_info?: boolean | null
          show_qr_code?: boolean | null
          show_tax_breakdown?: boolean | null
          template_type?: string | null
          terms_and_conditions?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invoice_settings_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: true
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          created_at: string
          currency: string
          discount_amount: number
          due_date: string
          id: string
          invoice_date: string
          invoice_number: string
          line_items: Json
          metadata: Json
          notes: string | null
          organization_id: string
          paid_at: string | null
          payment_method: string | null
          payment_provider: string | null
          provider_invoice_id: string | null
          provider_payment_id: string | null
          status: string
          subscription_id: string | null
          subtotal: number
          tax_amount: number
          total_amount: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          currency?: string
          discount_amount?: number
          due_date: string
          id?: string
          invoice_date?: string
          invoice_number: string
          line_items?: Json
          metadata?: Json
          notes?: string | null
          organization_id: string
          paid_at?: string | null
          payment_method?: string | null
          payment_provider?: string | null
          provider_invoice_id?: string | null
          provider_payment_id?: string | null
          status?: string
          subscription_id?: string | null
          subtotal?: number
          tax_amount?: number
          total_amount?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string
          discount_amount?: number
          due_date?: string
          id?: string
          invoice_date?: string
          invoice_number?: string
          line_items?: Json
          metadata?: Json
          notes?: string | null
          organization_id?: string
          paid_at?: string | null
          payment_method?: string | null
          payment_provider?: string | null
          provider_invoice_id?: string | null
          provider_payment_id?: string | null
          status?: string
          subscription_id?: string | null
          subtotal?: number
          tax_amount?: number
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      journal_voucher_entries: {
        Row: {
          account_id: string | null
          account_name: string
          account_type: string
          created_at: string | null
          credit_amount: number | null
          debit_amount: number | null
          id: string
          narration: string | null
          sort_order: number | null
          voucher_id: string
        }
        Insert: {
          account_id?: string | null
          account_name: string
          account_type: string
          created_at?: string | null
          credit_amount?: number | null
          debit_amount?: number | null
          id?: string
          narration?: string | null
          sort_order?: number | null
          voucher_id: string
        }
        Update: {
          account_id?: string | null
          account_name?: string
          account_type?: string
          created_at?: string | null
          credit_amount?: number | null
          debit_amount?: number | null
          id?: string
          narration?: string | null
          sort_order?: number | null
          voucher_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "journal_voucher_entries_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "account_heads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_voucher_entries_voucher_id_fkey"
            columns: ["voucher_id"]
            isOneToOne: false
            referencedRelation: "journal_vouchers"
            referencedColumns: ["id"]
          },
        ]
      }
      journal_vouchers: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          created_at: string | null
          created_by: string | null
          description: string
          id: string
          notes: string | null
          posted_at: string | null
          reference_id: string | null
          reference_type: string | null
          restaurant_id: string
          status: string
          total_credit: number
          total_debit: number
          updated_at: string | null
          voucher_date: string
          voucher_number: string
          voucher_type: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string | null
          created_by?: string | null
          description: string
          id?: string
          notes?: string | null
          posted_at?: string | null
          reference_id?: string | null
          reference_type?: string | null
          restaurant_id: string
          status?: string
          total_credit?: number
          total_debit?: number
          updated_at?: string | null
          voucher_date?: string
          voucher_number: string
          voucher_type: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string
          id?: string
          notes?: string | null
          posted_at?: string | null
          reference_id?: string | null
          reference_type?: string | null
          restaurant_id?: string
          status?: string
          total_credit?: number
          total_debit?: number
          updated_at?: string | null
          voucher_date?: string
          voucher_number?: string
          voucher_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "journal_vouchers_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_vouchers_cancelled_by_fkey"
            columns: ["cancelled_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_vouchers_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_vouchers_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      jwt_secrets: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean | null
          restaurant_id: string | null
          rotated_at: string | null
          secret: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          restaurant_id?: string | null
          rotated_at?: string | null
          secret?: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          restaurant_id?: string | null
          rotated_at?: string | null
          secret?: string
        }
        Relationships: [
          {
            foreignKeyName: "jwt_secrets_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      kot: {
        Row: {
          acknowledged_at: string | null
          acknowledged_by: string | null
          completed_at: string | null
          completed_by: string | null
          created_at: string
          created_by: string | null
          department_id: string | null
          device_id: string | null
          id: string
          is_synced: boolean | null
          kot_number: string
          last_synced_at: string | null
          local_id: string | null
          notes: string | null
          order_id: string
          printed_at: string | null
          priority: string
          restaurant_id: string
          sent_to_kitchen_at: string | null
          served_at: string | null
          served_by: string | null
          started_at: string | null
          status: string
          updated_at: string
        }
        Insert: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          created_by?: string | null
          department_id?: string | null
          device_id?: string | null
          id?: string
          is_synced?: boolean | null
          kot_number: string
          last_synced_at?: string | null
          local_id?: string | null
          notes?: string | null
          order_id: string
          printed_at?: string | null
          priority?: string
          restaurant_id: string
          sent_to_kitchen_at?: string | null
          served_at?: string | null
          served_by?: string | null
          started_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          created_by?: string | null
          department_id?: string | null
          device_id?: string | null
          id?: string
          is_synced?: boolean | null
          kot_number?: string
          last_synced_at?: string | null
          local_id?: string | null
          notes?: string | null
          order_id?: string
          printed_at?: string | null
          priority?: string
          restaurant_id?: string
          sent_to_kitchen_at?: string | null
          served_at?: string | null
          served_by?: string | null
          started_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "kot_acknowledged_by_fkey"
            columns: ["acknowledged_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kot_completed_by_fkey"
            columns: ["completed_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kot_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kot_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kot_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kot_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kot_served_by_fkey"
            columns: ["served_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      kot_settings: {
        Row: {
          auto_print: boolean | null
          copies_count: number | null
          created_at: string | null
          font_size: string | null
          id: string
          kot_number_current: number | null
          kot_number_start: number | null
          kot_prefix: string | null
          paper_size: string | null
          print_on_order: boolean | null
          print_on_update: boolean | null
          restaurant_id: string
          route_by_category: boolean | null
          show_cooking_instructions: boolean | null
          show_customer_info: boolean | null
          show_order_time: boolean | null
          show_table_info: boolean | null
          show_waiter_name: boolean | null
          updated_at: string | null
        }
        Insert: {
          auto_print?: boolean | null
          copies_count?: number | null
          created_at?: string | null
          font_size?: string | null
          id?: string
          kot_number_current?: number | null
          kot_number_start?: number | null
          kot_prefix?: string | null
          paper_size?: string | null
          print_on_order?: boolean | null
          print_on_update?: boolean | null
          restaurant_id: string
          route_by_category?: boolean | null
          show_cooking_instructions?: boolean | null
          show_customer_info?: boolean | null
          show_order_time?: boolean | null
          show_table_info?: boolean | null
          show_waiter_name?: boolean | null
          updated_at?: string | null
        }
        Update: {
          auto_print?: boolean | null
          copies_count?: number | null
          created_at?: string | null
          font_size?: string | null
          id?: string
          kot_number_current?: number | null
          kot_number_start?: number | null
          kot_prefix?: string | null
          paper_size?: string | null
          print_on_order?: boolean | null
          print_on_update?: boolean | null
          restaurant_id?: string
          route_by_category?: boolean | null
          show_cooking_instructions?: boolean | null
          show_customer_info?: boolean | null
          show_order_time?: boolean | null
          show_table_info?: boolean | null
          show_waiter_name?: boolean | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kot_settings_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: true
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      login_audit: {
        Row: {
          created_at: string | null
          error_reason: string | null
          event_type: string | null
          id: string
          ip_address: string | null
          restaurant_id: string | null
          staff_id: string | null
        }
        Insert: {
          created_at?: string | null
          error_reason?: string | null
          event_type?: string | null
          id?: string
          ip_address?: string | null
          restaurant_id?: string | null
          staff_id?: string | null
        }
        Update: {
          created_at?: string | null
          error_reason?: string | null
          event_type?: string | null
          id?: string
          ip_address?: string | null
          restaurant_id?: string | null
          staff_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "login_audit_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "login_audit_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      menu_addons: {
        Row: {
          category: string | null
          created_at: string
          id: string
          is_active: boolean
          name: string
          price: number
          restaurant_id: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          price?: number
          restaurant_id: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          price?: number
          restaurant_id?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "menu_addons_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      menu_categories: {
        Row: {
          available_days: number[] | null
          available_from: string | null
          available_until: string | null
          color: string | null
          created_at: string
          department_id: string | null
          description: string | null
          icon: string | null
          id: string
          image_url: string | null
          is_active: boolean
          name: string
          restaurant_id: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          available_days?: number[] | null
          available_from?: string | null
          available_until?: string | null
          color?: string | null
          created_at?: string
          department_id?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name: string
          restaurant_id: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          available_days?: number[] | null
          available_from?: string | null
          available_until?: string | null
          color?: string | null
          created_at?: string
          department_id?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name?: string
          restaurant_id?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "menu_categories_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "menu_categories_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      menu_item_addons: {
        Row: {
          addon_id: string
          created_at: string
          id: string
          is_default: boolean
          is_required: boolean
          max_quantity: number | null
          menu_item_id: string
          price_override: number | null
        }
        Insert: {
          addon_id: string
          created_at?: string
          id?: string
          is_default?: boolean
          is_required?: boolean
          max_quantity?: number | null
          menu_item_id: string
          price_override?: number | null
        }
        Update: {
          addon_id?: string
          created_at?: string
          id?: string
          is_default?: boolean
          is_required?: boolean
          max_quantity?: number | null
          menu_item_id?: string
          price_override?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "menu_item_addons_addon_id_fkey"
            columns: ["addon_id"]
            isOneToOne: false
            referencedRelation: "menu_addons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "menu_item_addons_menu_item_id_fkey"
            columns: ["menu_item_id"]
            isOneToOne: false
            referencedRelation: "menu_items"
            referencedColumns: ["id"]
          },
        ]
      }
      menu_items: {
        Row: {
          allergens: string[] | null
          available_from: string | null
          available_until: string | null
          calories: number | null
          category_id: string
          cost_price: number | null
          created_at: string
          description: string | null
          id: string
          inventory_item_id: string | null
          is_available: boolean
          is_featured: boolean
          is_gluten_free: boolean
          is_veg: boolean
          is_vegan: boolean
          name: string
          nutrition_info: Json | null
          prep_time_minutes: number | null
          price: number
          restaurant_id: string
          short_code: string | null
          sort_order: number
          spice_level: string | null
          track_inventory: boolean
          updated_at: string
        }
        Insert: {
          allergens?: string[] | null
          available_from?: string | null
          available_until?: string | null
          calories?: number | null
          category_id: string
          cost_price?: number | null
          created_at?: string
          description?: string | null
          id?: string
          inventory_item_id?: string | null
          is_available?: boolean
          is_featured?: boolean
          is_gluten_free?: boolean
          is_veg?: boolean
          is_vegan?: boolean
          name: string
          nutrition_info?: Json | null
          prep_time_minutes?: number | null
          price: number
          restaurant_id: string
          short_code?: string | null
          sort_order?: number
          spice_level?: string | null
          track_inventory?: boolean
          updated_at?: string
        }
        Update: {
          allergens?: string[] | null
          available_from?: string | null
          available_until?: string | null
          calories?: number | null
          category_id?: string
          cost_price?: number | null
          created_at?: string
          description?: string | null
          id?: string
          inventory_item_id?: string | null
          is_available?: boolean
          is_featured?: boolean
          is_gluten_free?: boolean
          is_veg?: boolean
          is_vegan?: boolean
          name?: string
          nutrition_info?: Json | null
          prep_time_minutes?: number | null
          price?: number
          restaurant_id?: string
          short_code?: string | null
          sort_order?: number
          spice_level?: string | null
          track_inventory?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "menu_items_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "menu_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "menu_items_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          created_at: string | null
          desktop_notifications: boolean | null
          email_inventory: boolean | null
          email_marketing: boolean | null
          email_new_orders: boolean | null
          email_order_updates: boolean | null
          email_payments: boolean | null
          email_staff: boolean | null
          id: string
          notification_sound: boolean | null
          push_inventory: boolean | null
          push_new_orders: boolean | null
          push_order_updates: boolean | null
          push_payments: boolean | null
          push_staff: boolean | null
          restaurant_id: string
          sms_critical: boolean | null
          sms_new_orders: boolean | null
          sms_payments: boolean | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          desktop_notifications?: boolean | null
          email_inventory?: boolean | null
          email_marketing?: boolean | null
          email_new_orders?: boolean | null
          email_order_updates?: boolean | null
          email_payments?: boolean | null
          email_staff?: boolean | null
          id?: string
          notification_sound?: boolean | null
          push_inventory?: boolean | null
          push_new_orders?: boolean | null
          push_order_updates?: boolean | null
          push_payments?: boolean | null
          push_staff?: boolean | null
          restaurant_id: string
          sms_critical?: boolean | null
          sms_new_orders?: boolean | null
          sms_payments?: boolean | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          desktop_notifications?: boolean | null
          email_inventory?: boolean | null
          email_marketing?: boolean | null
          email_new_orders?: boolean | null
          email_order_updates?: boolean | null
          email_payments?: boolean | null
          email_staff?: boolean | null
          id?: string
          notification_sound?: boolean | null
          push_inventory?: boolean | null
          push_new_orders?: boolean | null
          push_order_updates?: boolean | null
          push_payments?: boolean | null
          push_staff?: boolean | null
          restaurant_id?: string
          sms_critical?: boolean | null
          sms_new_orders?: boolean | null
          sms_payments?: boolean | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notification_preferences_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "admin_users_view"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          action_data: Json | null
          action_url: string | null
          created_at: string
          expires_at: string | null
          id: string
          is_read: boolean
          link_path: string | null
          message: string
          metadata: Json | null
          priority: string
          read_at: string | null
          recipient_role: string | null
          restaurant_id: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          action_data?: Json | null
          action_url?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          is_read?: boolean
          link_path?: string | null
          message: string
          metadata?: Json | null
          priority?: string
          read_at?: string | null
          recipient_role?: string | null
          restaurant_id?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          action_data?: Json | null
          action_url?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          is_read?: boolean
          link_path?: string | null
          message?: string
          metadata?: Json | null
          priority?: string
          read_at?: string | null
          recipient_role?: string | null
          restaurant_id?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "admin_users_view"
            referencedColumns: ["id"]
          },
        ]
      }
      order_delivery_tracking: {
        Row: {
          created_at: string | null
          delivered_at: string | null
          delivered_by: string | null
          delivery_time_seconds: number | null
          id: string
          order_id: string
          picked_up_at: string | null
          picked_up_by: string | null
          release_reason: string | null
          released_at: string | null
          released_by: string | null
          restaurant_id: string
          status: string
          updated_at: string | null
          wait_time_seconds: number | null
        }
        Insert: {
          created_at?: string | null
          delivered_at?: string | null
          delivered_by?: string | null
          delivery_time_seconds?: number | null
          id?: string
          order_id: string
          picked_up_at?: string | null
          picked_up_by?: string | null
          release_reason?: string | null
          released_at?: string | null
          released_by?: string | null
          restaurant_id: string
          status: string
          updated_at?: string | null
          wait_time_seconds?: number | null
        }
        Update: {
          created_at?: string | null
          delivered_at?: string | null
          delivered_by?: string | null
          delivery_time_seconds?: number | null
          id?: string
          order_id?: string
          picked_up_at?: string | null
          picked_up_by?: string | null
          release_reason?: string | null
          released_at?: string | null
          released_by?: string | null
          restaurant_id?: string
          status?: string
          updated_at?: string | null
          wait_time_seconds?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "order_delivery_tracking_delivered_by_fkey"
            columns: ["delivered_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_delivery_tracking_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_delivery_tracking_picked_up_by_fkey"
            columns: ["picked_up_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_delivery_tracking_released_by_fkey"
            columns: ["released_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_delivery_tracking_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          addons: Json | null
          addons_total: number | null
          cancelled_at: string | null
          created_at: string
          id: string
          item_name: string
          kot_id: string | null
          menu_item_id: string
          notes: string | null
          order_id: string
          quantity: number
          ready_at: string | null
          sent_to_kitchen_at: string | null
          serve_status: string | null
          served_at: string | null
          served_qty: number | null
          status: string
          total_price: number
          unit_price: number
          updated_at: string
        }
        Insert: {
          addons?: Json | null
          addons_total?: number | null
          cancelled_at?: string | null
          created_at?: string
          id?: string
          item_name: string
          kot_id?: string | null
          menu_item_id: string
          notes?: string | null
          order_id: string
          quantity?: number
          ready_at?: string | null
          sent_to_kitchen_at?: string | null
          serve_status?: string | null
          served_at?: string | null
          served_qty?: number | null
          status?: string
          total_price: number
          unit_price: number
          updated_at?: string
        }
        Update: {
          addons?: Json | null
          addons_total?: number | null
          cancelled_at?: string | null
          created_at?: string
          id?: string
          item_name?: string
          kot_id?: string | null
          menu_item_id?: string
          notes?: string | null
          order_id?: string
          quantity?: number
          ready_at?: string | null
          sent_to_kitchen_at?: string | null
          serve_status?: string | null
          served_at?: string | null
          served_qty?: number | null
          status?: string
          total_price?: number
          unit_price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_items_kot_id_fkey"
            columns: ["kot_id"]
            isOneToOne: false
            referencedRelation: "kot"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_menu_item_id_fkey"
            columns: ["menu_item_id"]
            isOneToOne: false
            referencedRelation: "menu_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_rate_limits: {
        Row: {
          created_at: string | null
          id: string
          identifier: string
          request_count: number | null
          restaurant_id: string
          window_start: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          identifier: string
          request_count?: number | null
          restaurant_id: string
          window_start?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          identifier?: string
          request_count?: number | null
          restaurant_id?: string
          window_start?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_rate_limits_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          assigned_rider_id: string | null
          cancellation_reason: string | null
          cancelled_at: string | null
          completed_at: string | null
          confirmed_at: string | null
          created_at: string
          customer_id: string | null
          delivery_address: Json | null
          delivery_fee: number | null
          delivery_notes: string | null
          device_id: string | null
          discount_amount: number
          discount_percent: number | null
          discount_reason: string | null
          guest_count: number | null
          id: string
          invoice_number: string | null
          is_synced: boolean | null
          kitchen_notes: string | null
          last_synced_at: string | null
          local_id: string | null
          notes: string | null
          order_number: string
          order_type: string
          paid_amount: number
          payment_status: string
          preparing_at: string | null
          ready_at: string | null
          restaurant_id: string
          served_at: string | null
          service_charge: number | null
          session_id: string | null
          staff_id: string | null
          status: string
          subtotal: number
          table_id: string | null
          tax_amount: number
          total_amount: number
          updated_at: string
          user_id: string | null
        }
        Insert: {
          assigned_rider_id?: string | null
          cancellation_reason?: string | null
          cancelled_at?: string | null
          completed_at?: string | null
          confirmed_at?: string | null
          created_at?: string
          customer_id?: string | null
          delivery_address?: Json | null
          delivery_fee?: number | null
          delivery_notes?: string | null
          device_id?: string | null
          discount_amount?: number
          discount_percent?: number | null
          discount_reason?: string | null
          guest_count?: number | null
          id?: string
          invoice_number?: string | null
          is_synced?: boolean | null
          kitchen_notes?: string | null
          last_synced_at?: string | null
          local_id?: string | null
          notes?: string | null
          order_number: string
          order_type: string
          paid_amount?: number
          payment_status?: string
          preparing_at?: string | null
          ready_at?: string | null
          restaurant_id: string
          served_at?: string | null
          service_charge?: number | null
          session_id?: string | null
          staff_id?: string | null
          status?: string
          subtotal?: number
          table_id?: string | null
          tax_amount?: number
          total_amount?: number
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          assigned_rider_id?: string | null
          cancellation_reason?: string | null
          cancelled_at?: string | null
          completed_at?: string | null
          confirmed_at?: string | null
          created_at?: string
          customer_id?: string | null
          delivery_address?: Json | null
          delivery_fee?: number | null
          delivery_notes?: string | null
          device_id?: string | null
          discount_amount?: number
          discount_percent?: number | null
          discount_reason?: string | null
          guest_count?: number | null
          id?: string
          invoice_number?: string | null
          is_synced?: boolean | null
          kitchen_notes?: string | null
          last_synced_at?: string | null
          local_id?: string | null
          notes?: string | null
          order_number?: string
          order_type?: string
          paid_amount?: number
          payment_status?: string
          preparing_at?: string | null
          ready_at?: string | null
          restaurant_id?: string
          served_at?: string | null
          service_charge?: number | null
          session_id?: string | null
          staff_id?: string | null
          status?: string
          subtotal?: number
          table_id?: string | null
          tax_amount?: number
          total_amount?: number
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_assigned_rider_id_fkey"
            columns: ["assigned_rider_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "table_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "tables"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "admin_users_view"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_methods: {
        Row: {
          account_name: string | null
          account_number: string | null
          bank_name: string | null
          branch_name: string | null
          created_at: string | null
          display_order: number | null
          id: number
          instructions: string | null
          is_active: boolean | null
          method: string
          qr_code_url: string | null
          swift_code: string | null
          updated_at: string | null
        }
        Insert: {
          account_name?: string | null
          account_number?: string | null
          bank_name?: string | null
          branch_name?: string | null
          created_at?: string | null
          display_order?: number | null
          id?: number
          instructions?: string | null
          is_active?: boolean | null
          method: string
          qr_code_url?: string | null
          swift_code?: string | null
          updated_at?: string | null
        }
        Update: {
          account_name?: string | null
          account_number?: string | null
          bank_name?: string | null
          branch_name?: string | null
          created_at?: string | null
          display_order?: number | null
          id?: number
          instructions?: string | null
          is_active?: boolean | null
          method?: string
          qr_code_url?: string | null
          swift_code?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          change_amount: number | null
          created_at: string
          id: string
          notes: string | null
          order_id: string
          paid_at: string | null
          payment_method: string
          provider_response: Json | null
          provider_transaction_id: string | null
          received_by: string | null
          reference_number: string | null
          restaurant_id: string
          status: string
          tender_amount: number | null
          updated_at: string
        }
        Insert: {
          amount: number
          change_amount?: number | null
          created_at?: string
          id?: string
          notes?: string | null
          order_id: string
          paid_at?: string | null
          payment_method: string
          provider_response?: Json | null
          provider_transaction_id?: string | null
          received_by?: string | null
          reference_number?: string | null
          restaurant_id: string
          status?: string
          tender_amount?: number | null
          updated_at?: string
        }
        Update: {
          amount?: number
          change_amount?: number | null
          created_at?: string
          id?: string
          notes?: string | null
          order_id?: string
          paid_at?: string | null
          payment_method?: string
          provider_response?: Json | null
          provider_transaction_id?: string | null
          received_by?: string | null
          reference_number?: string | null
          restaurant_id?: string
          status?: string
          tender_amount?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_received_by_fkey"
            columns: ["received_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_settings: {
        Row: {
          category: string | null
          created_at: string | null
          description: string | null
          id: string
          is_sensitive: boolean | null
          key: string
          updated_at: string | null
          updated_by: string | null
          value: Json
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_sensitive?: boolean | null
          key: string
          updated_at?: string | null
          updated_by?: string | null
          value: Json
        }
        Update: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_sensitive?: boolean | null
          key?: string
          updated_at?: string | null
          updated_by?: string | null
          value?: Json
        }
        Relationships: [
          {
            foreignKeyName: "platform_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "admin_users_view"
            referencedColumns: ["id"]
          },
        ]
      }
      printer_configurations: {
        Row: {
          bluetooth_mac: string | null
          connection_type: string | null
          created_at: string | null
          department_id: string | null
          id: string
          ip_address: string | null
          is_active: boolean | null
          is_default: boolean | null
          max_characters_per_line: number | null
          name: string
          paper_width: number | null
          port: number | null
          printer_type: string
          restaurant_id: string
          settings: Json | null
          supports_color: boolean | null
          updated_at: string | null
          usb_path: string | null
        }
        Insert: {
          bluetooth_mac?: string | null
          connection_type?: string | null
          created_at?: string | null
          department_id?: string | null
          id?: string
          ip_address?: string | null
          is_active?: boolean | null
          is_default?: boolean | null
          max_characters_per_line?: number | null
          name: string
          paper_width?: number | null
          port?: number | null
          printer_type: string
          restaurant_id: string
          settings?: Json | null
          supports_color?: boolean | null
          updated_at?: string | null
          usb_path?: string | null
        }
        Update: {
          bluetooth_mac?: string | null
          connection_type?: string | null
          created_at?: string | null
          department_id?: string | null
          id?: string
          ip_address?: string | null
          is_active?: boolean | null
          is_default?: boolean | null
          max_characters_per_line?: number | null
          name?: string
          paper_width?: number | null
          port?: number | null
          printer_type?: string
          restaurant_id?: string
          settings?: Json | null
          supports_color?: boolean | null
          updated_at?: string | null
          usb_path?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "printer_configurations_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "printer_configurations_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          created_at: string
          description: string | null
          features: Json | null
          icon_url: string | null
          id: string
          is_active: boolean
          name: string
          slug: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          features?: Json | null
          icon_url?: string | null
          id?: string
          is_active?: boolean
          name: string
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          features?: Json | null
          icon_url?: string | null
          id?: string
          is_active?: boolean
          name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
          is_super_admin: boolean | null
          phone: string | null
          preferences: Json | null
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          is_super_admin?: boolean | null
          phone?: string | null
          preferences?: Json | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          is_super_admin?: boolean | null
          phone?: string | null
          preferences?: Json | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "admin_users_view"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_invoice_items: {
        Row: {
          created_at: string | null
          discount_amount: number | null
          id: string
          inventory_item_id: string | null
          invoice_id: string
          item_code: string | null
          item_name: string
          notes: string | null
          quantity: number
          tax_amount: number | null
          total_amount: number
          unit: string
          unit_price: number
        }
        Insert: {
          created_at?: string | null
          discount_amount?: number | null
          id?: string
          inventory_item_id?: string | null
          invoice_id: string
          item_code?: string | null
          item_name: string
          notes?: string | null
          quantity: number
          tax_amount?: number | null
          total_amount: number
          unit?: string
          unit_price: number
        }
        Update: {
          created_at?: string | null
          discount_amount?: number | null
          id?: string
          inventory_item_id?: string | null
          invoice_id?: string
          item_code?: string | null
          item_name?: string
          notes?: string | null
          quantity?: number
          tax_amount?: number | null
          total_amount?: number
          unit?: string
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "purchase_invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "purchase_invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_invoices: {
        Row: {
          attachment_url: string | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string | null
          created_by: string | null
          discount_amount: number | null
          discount_percent: number | null
          due_amount: number | null
          due_date: string | null
          id: string
          invoice_date: string
          invoice_number: string
          notes: string | null
          paid_amount: number | null
          payment_status: string | null
          restaurant_id: string
          shipping_amount: number | null
          status: string | null
          subtotal: number
          supplier_address: string | null
          supplier_id: string | null
          supplier_invoice_number: string | null
          supplier_name: string
          supplier_pan: string | null
          supplier_phone: string | null
          tax_amount: number | null
          tax_percent: number | null
          total_amount: number
          updated_at: string | null
        }
        Insert: {
          attachment_url?: string | null
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string | null
          created_by?: string | null
          discount_amount?: number | null
          discount_percent?: number | null
          due_amount?: number | null
          due_date?: string | null
          id?: string
          invoice_date?: string
          invoice_number: string
          notes?: string | null
          paid_amount?: number | null
          payment_status?: string | null
          restaurant_id: string
          shipping_amount?: number | null
          status?: string | null
          subtotal?: number
          supplier_address?: string | null
          supplier_id?: string | null
          supplier_invoice_number?: string | null
          supplier_name: string
          supplier_pan?: string | null
          supplier_phone?: string | null
          tax_amount?: number | null
          tax_percent?: number | null
          total_amount?: number
          updated_at?: string | null
        }
        Update: {
          attachment_url?: string | null
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string | null
          created_by?: string | null
          discount_amount?: number | null
          discount_percent?: number | null
          due_amount?: number | null
          due_date?: string | null
          id?: string
          invoice_date?: string
          invoice_number?: string
          notes?: string | null
          paid_amount?: number | null
          payment_status?: string | null
          restaurant_id?: string
          shipping_amount?: number | null
          status?: string | null
          subtotal?: number
          supplier_address?: string | null
          supplier_id?: string | null
          supplier_invoice_number?: string | null
          supplier_name?: string
          supplier_pan?: string | null
          supplier_phone?: string | null
          tax_amount?: number | null
          tax_percent?: number | null
          total_amount?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchase_invoices_cancelled_by_fkey"
            columns: ["cancelled_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_invoices_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_invoices_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_invoices_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_order_items: {
        Row: {
          created_at: string
          id: string
          inventory_item_id: string
          notes: string | null
          purchase_order_id: string
          quantity_ordered: number
          quantity_received: number | null
          total_price: number
          unit_price: number
        }
        Insert: {
          created_at?: string
          id?: string
          inventory_item_id: string
          notes?: string | null
          purchase_order_id: string
          quantity_ordered: number
          quantity_received?: number | null
          total_price: number
          unit_price: number
        }
        Update: {
          created_at?: string
          id?: string
          inventory_item_id?: string
          notes?: string | null
          purchase_order_id?: string
          quantity_ordered?: number
          quantity_received?: number | null
          total_price?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "purchase_order_items_inventory_item_id_fkey"
            columns: ["inventory_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_order_items_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_orders: {
        Row: {
          created_at: string
          created_by: string | null
          discount_amount: number | null
          expected_date: string | null
          id: string
          notes: string | null
          order_date: string
          paid_amount: number | null
          payment_status: string
          po_number: string
          received_by: string | null
          received_date: string | null
          restaurant_id: string
          status: string
          subtotal: number
          supplier_id: string
          tax_amount: number
          terms: string | null
          total_amount: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          discount_amount?: number | null
          expected_date?: string | null
          id?: string
          notes?: string | null
          order_date?: string
          paid_amount?: number | null
          payment_status?: string
          po_number: string
          received_by?: string | null
          received_date?: string | null
          restaurant_id: string
          status?: string
          subtotal?: number
          supplier_id: string
          tax_amount?: number
          terms?: string | null
          total_amount?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          discount_amount?: number | null
          expected_date?: string | null
          id?: string
          notes?: string | null
          order_date?: string
          paid_amount?: number | null
          payment_status?: string
          po_number?: string
          received_by?: string | null
          received_date?: string | null
          restaurant_id?: string
          status?: string
          subtotal?: number
          supplier_id?: string
          tax_amount?: number
          terms?: string | null
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_orders_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_received_by_fkey"
            columns: ["received_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          created_at: string | null
          endpoint: string
          id: string
          keys: Json
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          endpoint: string
          id?: string
          keys: Json
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          endpoint?: string
          id?: string
          keys?: Json
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "admin_users_view"
            referencedColumns: ["id"]
          },
        ]
      }
      receipts: {
        Row: {
          amount: number
          bank_name: string | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          cheque_date: string | null
          cheque_number: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          id: string
          notes: string | null
          party_address: string | null
          party_name: string | null
          party_phone: string | null
          party_type: string | null
          payment_method: string
          receipt_date: string
          receipt_number: string
          receipt_type: string
          received_by: string | null
          reference_number: string | null
          related_expense_id: string | null
          related_invoice_id: string | null
          related_order_id: string | null
          restaurant_id: string
          status: string | null
          updated_at: string | null
        }
        Insert: {
          amount: number
          bank_name?: string | null
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          cheque_date?: string | null
          cheque_number?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          notes?: string | null
          party_address?: string | null
          party_name?: string | null
          party_phone?: string | null
          party_type?: string | null
          payment_method: string
          receipt_date?: string
          receipt_number: string
          receipt_type: string
          received_by?: string | null
          reference_number?: string | null
          related_expense_id?: string | null
          related_invoice_id?: string | null
          related_order_id?: string | null
          restaurant_id: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          amount?: number
          bank_name?: string | null
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          cheque_date?: string | null
          cheque_number?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          notes?: string | null
          party_address?: string | null
          party_name?: string | null
          party_phone?: string | null
          party_type?: string | null
          payment_method?: string
          receipt_date?: string
          receipt_number?: string
          receipt_type?: string
          received_by?: string | null
          reference_number?: string | null
          related_expense_id?: string | null
          related_invoice_id?: string | null
          related_order_id?: string | null
          restaurant_id?: string
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "receipts_cancelled_by_fkey"
            columns: ["cancelled_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receipts_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receipts_received_by_fkey"
            columns: ["received_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receipts_related_expense_id_fkey"
            columns: ["related_expense_id"]
            isOneToOne: false
            referencedRelation: "expenses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receipts_related_order_id_fkey"
            columns: ["related_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receipts_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      recipe_ingredients: {
        Row: {
          created_at: string | null
          id: string
          inventory_item_id: string
          quantity: number
          recipe_id: string
          restaurant_id: string
          unit: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          inventory_item_id: string
          quantity: number
          recipe_id: string
          restaurant_id: string
          unit?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          inventory_item_id?: string
          quantity?: number
          recipe_id?: string
          restaurant_id?: string
          unit?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "recipe_ingredients_inventory_item_id_fkey"
            columns: ["inventory_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_ingredients_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_ingredients_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      recipes: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          menu_item_id: string | null
          name: string
          restaurant_id: string
          updated_at: string | null
          yield_quantity: number | null
          yield_unit: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          menu_item_id?: string | null
          name?: string
          restaurant_id: string
          updated_at?: string | null
          yield_quantity?: number | null
          yield_unit?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          menu_item_id?: string | null
          name?: string
          restaurant_id?: string
          updated_at?: string | null
          yield_quantity?: number | null
          yield_unit?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "recipes_menu_item_id_fkey"
            columns: ["menu_item_id"]
            isOneToOne: false
            referencedRelation: "menu_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipes_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      restaurant_invoices: {
        Row: {
          created_at: string
          customer_address: string | null
          customer_name: string | null
          customer_pan: string | null
          customer_phone: string | null
          discount_amount: number | null
          fiscal_year: string
          generated_by: string | null
          id: string
          invoice_date: string
          invoice_number: string
          items: Json
          order_id: string
          payment_method: string | null
          payment_status: string
          printed_at: string | null
          restaurant_id: string
          service_charge: number | null
          subtotal: number
          tax_amount: number
          tax_rate: number
          taxable_amount: number
          total_amount: number
          void_reason: string | null
          voided_at: string | null
        }
        Insert: {
          created_at?: string
          customer_address?: string | null
          customer_name?: string | null
          customer_pan?: string | null
          customer_phone?: string | null
          discount_amount?: number | null
          fiscal_year: string
          generated_by?: string | null
          id?: string
          invoice_date?: string
          invoice_number: string
          items: Json
          order_id: string
          payment_method?: string | null
          payment_status: string
          printed_at?: string | null
          restaurant_id: string
          service_charge?: number | null
          subtotal: number
          tax_amount: number
          tax_rate: number
          taxable_amount: number
          total_amount: number
          void_reason?: string | null
          voided_at?: string | null
        }
        Update: {
          created_at?: string
          customer_address?: string | null
          customer_name?: string | null
          customer_pan?: string | null
          customer_phone?: string | null
          discount_amount?: number | null
          fiscal_year?: string
          generated_by?: string | null
          id?: string
          invoice_date?: string
          invoice_number?: string
          items?: Json
          order_id?: string
          payment_method?: string | null
          payment_status?: string
          printed_at?: string | null
          restaurant_id?: string
          service_charge?: number | null
          subtotal?: number
          tax_amount?: number
          tax_rate?: number
          taxable_amount?: number
          total_amount?: number
          void_reason?: string | null
          voided_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "restaurant_invoices_generated_by_fkey"
            columns: ["generated_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "restaurant_invoices_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "restaurant_invoices_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      restaurants: {
        Row: {
          address: string | null
          city: string | null
          cover_image_url: string | null
          created_at: string
          currency: string
          email: string | null
          id: string
          invoice_footer: string | null
          invoice_prefix: string
          is_vat_registered: boolean
          kot_prefix: string
          logo_url: string | null
          name: string
          opening_hours: Json
          owner_id: string
          pan_number: string | null
          phone: string | null
          settings: Json
          slug: string
          status: string
          tax_rate: number
          theme: Json | null
          theme_color: string | null
          timezone: string
          updated_at: string
          vat_number: string | null
        }
        Insert: {
          address?: string | null
          city?: string | null
          cover_image_url?: string | null
          created_at?: string
          currency?: string
          email?: string | null
          id?: string
          invoice_footer?: string | null
          invoice_prefix?: string
          is_vat_registered?: boolean
          kot_prefix?: string
          logo_url?: string | null
          name: string
          opening_hours?: Json
          owner_id: string
          pan_number?: string | null
          phone?: string | null
          settings?: Json
          slug: string
          status?: string
          tax_rate?: number
          theme?: Json | null
          theme_color?: string | null
          timezone?: string
          updated_at?: string
          vat_number?: string | null
        }
        Update: {
          address?: string | null
          city?: string | null
          cover_image_url?: string | null
          created_at?: string
          currency?: string
          email?: string | null
          id?: string
          invoice_footer?: string | null
          invoice_prefix?: string
          is_vat_registered?: boolean
          kot_prefix?: string
          logo_url?: string | null
          name?: string
          opening_hours?: Json
          owner_id?: string
          pan_number?: string | null
          phone?: string | null
          settings?: Json
          slug?: string
          status?: string
          tax_rate?: number
          theme?: Json | null
          theme_color?: string | null
          timezone?: string
          updated_at?: string
          vat_number?: string | null
        }
        Relationships: []
      }
      restro_link_analytics: {
        Row: {
          created_at: string | null
          event_type: string
          id: string
          metadata: Json | null
          restaurant_id: string | null
          source: string | null
          subdomain: string | null
        }
        Insert: {
          created_at?: string | null
          event_type: string
          id?: string
          metadata?: Json | null
          restaurant_id?: string | null
          source?: string | null
          subdomain?: string | null
        }
        Update: {
          created_at?: string | null
          event_type?: string
          id?: string
          metadata?: Json | null
          restaurant_id?: string | null
          source?: string | null
          subdomain?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "restro_link_analytics_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      restro_link_settings: {
        Row: {
          created_at: string | null
          id: string
          restaurant_id: string
          settings: Json
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          restaurant_id: string
          settings?: Json
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          restaurant_id?: string
          settings?: Json
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "restro_link_settings_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: true
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      retention_queue: {
        Row: {
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          download_expires_at: string | null
          download_requested_at: string | null
          download_url: string | null
          extended_until: string | null
          extension_invoice_id: string | null
          extension_requested_at: string | null
          final_warning_sent_at: string | null
          first_warning_sent_at: string | null
          grace_period_ends_at: string
          id: string
          organization_id: string
          record_count: number
          record_ids: string[]
          restaurant_id: string | null
          scheduled_delete_at: string
          second_warning_sent_at: string | null
          status: string
          table_name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          download_expires_at?: string | null
          download_requested_at?: string | null
          download_url?: string | null
          extended_until?: string | null
          extension_invoice_id?: string | null
          extension_requested_at?: string | null
          final_warning_sent_at?: string | null
          first_warning_sent_at?: string | null
          grace_period_ends_at: string
          id?: string
          organization_id: string
          record_count: number
          record_ids: string[]
          restaurant_id?: string | null
          scheduled_delete_at: string
          second_warning_sent_at?: string | null
          status?: string
          table_name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          download_expires_at?: string | null
          download_requested_at?: string | null
          download_url?: string | null
          extended_until?: string | null
          extension_invoice_id?: string | null
          extension_requested_at?: string | null
          final_warning_sent_at?: string | null
          first_warning_sent_at?: string | null
          grace_period_ends_at?: string
          id?: string
          organization_id?: string
          record_count?: number
          record_ids?: string[]
          restaurant_id?: string | null
          scheduled_delete_at?: string
          second_warning_sent_at?: string | null
          status?: string
          table_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "retention_queue_extension_invoice_id_fkey"
            columns: ["extension_invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "retention_queue_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          color: string
          created_at: string
          description: string | null
          id: string
          is_default: boolean
          is_system: boolean
          name: string
          permissions: Json
          restaurant_id: string | null
          updated_at: string
        }
        Insert: {
          color?: string
          created_at?: string
          description?: string | null
          id?: string
          is_default?: boolean
          is_system?: boolean
          name: string
          permissions?: Json
          restaurant_id?: string | null
          updated_at?: string
        }
        Update: {
          color?: string
          created_at?: string
          description?: string | null
          id?: string
          is_default?: boolean
          is_system?: boolean
          name?: string
          permissions?: Json
          restaurant_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "roles_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      spaces: {
        Row: {
          capacity: number | null
          created_at: string
          description: string | null
          floor_number: number | null
          id: string
          is_active: boolean
          name: string
          restaurant_id: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          capacity?: number | null
          created_at?: string
          description?: string | null
          floor_number?: number | null
          id?: string
          is_active?: boolean
          name: string
          restaurant_id: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          capacity?: number | null
          created_at?: string
          description?: string | null
          floor_number?: number | null
          id?: string
          is_active?: boolean
          name?: string
          restaurant_id?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "spaces_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      staff: {
        Row: {
          created_at: string
          department: string | null
          display_name: string | null
          email: string | null
          email_verified: boolean | null
          emergency_contact: string | null
          employment_type: string | null
          failed_login_attempts: number | null
          hourly_rate: number | null
          id: string
          joined_at: string
          last_login_at: string | null
          locked_until: string | null
          permission_overrides: Json | null
          phone: string | null
          pin_hash: string | null
          restaurant_id: string
          role_id: string
          status: string
          terminated_at: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          department?: string | null
          display_name?: string | null
          email?: string | null
          email_verified?: boolean | null
          emergency_contact?: string | null
          employment_type?: string | null
          failed_login_attempts?: number | null
          hourly_rate?: number | null
          id?: string
          joined_at?: string
          last_login_at?: string | null
          locked_until?: string | null
          permission_overrides?: Json | null
          phone?: string | null
          pin_hash?: string | null
          restaurant_id: string
          role_id: string
          status?: string
          terminated_at?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          department?: string | null
          display_name?: string | null
          email?: string | null
          email_verified?: boolean | null
          emergency_contact?: string | null
          employment_type?: string | null
          failed_login_attempts?: number | null
          hourly_rate?: number | null
          id?: string
          joined_at?: string
          last_login_at?: string | null
          locked_until?: string | null
          permission_overrides?: Json | null
          phone?: string | null
          pin_hash?: string | null
          restaurant_id?: string
          role_id?: string
          status?: string
          terminated_at?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "staff_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "admin_users_view"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_invitations: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          created_at: string | null
          expires_at: string
          id: string
          invited_by: string | null
          last_resend_at: string | null
          pin_code: string | null
          resend_count: number | null
          restaurant_id: string
          status: string
          suggested_department: string | null
          suggested_email: string | null
          suggested_employment_type: string | null
          suggested_hourly_rate: number | null
          suggested_name: string | null
          suggested_role_id: string | null
          token: string
          token_hash: string | null
          updated_at: string | null
          used_at: string | null
        }
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string | null
          expires_at: string
          id?: string
          invited_by?: string | null
          last_resend_at?: string | null
          pin_code?: string | null
          resend_count?: number | null
          restaurant_id: string
          status?: string
          suggested_department?: string | null
          suggested_email?: string | null
          suggested_employment_type?: string | null
          suggested_hourly_rate?: number | null
          suggested_name?: string | null
          suggested_role_id?: string | null
          token: string
          token_hash?: string | null
          updated_at?: string | null
          used_at?: string | null
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string | null
          expires_at?: string
          id?: string
          invited_by?: string | null
          last_resend_at?: string | null
          pin_code?: string | null
          resend_count?: number | null
          restaurant_id?: string
          status?: string
          suggested_department?: string | null
          suggested_email?: string | null
          suggested_employment_type?: string | null
          suggested_hourly_rate?: number | null
          suggested_name?: string | null
          suggested_role_id?: string | null
          token?: string
          token_hash?: string | null
          updated_at?: string | null
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "staff_invitations_accepted_by_fkey"
            columns: ["accepted_by"]
            isOneToOne: false
            referencedRelation: "admin_users_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_invitations_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "admin_users_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_invitations_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_invitations_suggested_role_id_fkey"
            columns: ["suggested_role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_refresh_tokens: {
        Row: {
          created_at: string | null
          device_info: Json | null
          expires_at: string
          id: string
          revoked_at: string | null
          staff_id: string | null
          token_hash: string
        }
        Insert: {
          created_at?: string | null
          device_info?: Json | null
          expires_at: string
          id?: string
          revoked_at?: string | null
          staff_id?: string | null
          token_hash: string
        }
        Update: {
          created_at?: string | null
          device_info?: Json | null
          expires_at?: string
          id?: string
          revoked_at?: string | null
          staff_id?: string | null
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_refresh_tokens_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_shifts: {
        Row: {
          created_at: string | null
          end_time: string | null
          id: string
          notes: string | null
          restaurant_id: string
          staff_id: string
          start_time: string
          status: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          end_time?: string | null
          id?: string
          notes?: string | null
          restaurant_id: string
          staff_id: string
          start_time?: string
          status?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          end_time?: string | null
          id?: string
          notes?: string | null
          restaurant_id?: string
          staff_id?: string
          start_time?: string
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "staff_shifts_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_shifts_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_movements: {
        Row: {
          created_at: string
          id: string
          inventory_item_id: string
          new_stock: number
          notes: string | null
          previous_stock: number
          quantity: number
          reason: string | null
          recorded_by: string | null
          reference_id: string | null
          reference_type: string | null
          restaurant_id: string
          total_cost: number | null
          type: string
          unit_cost: number | null
        }
        Insert: {
          created_at?: string
          id?: string
          inventory_item_id: string
          new_stock: number
          notes?: string | null
          previous_stock: number
          quantity: number
          reason?: string | null
          recorded_by?: string | null
          reference_id?: string | null
          reference_type?: string | null
          restaurant_id: string
          total_cost?: number | null
          type: string
          unit_cost?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          inventory_item_id?: string
          new_stock?: number
          notes?: string | null
          previous_stock?: number
          quantity?: number
          reason?: string | null
          recorded_by?: string | null
          reference_id?: string | null
          reference_type?: string | null
          restaurant_id?: string
          total_cost?: number | null
          type?: string
          unit_cost?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_movements_inventory_item_id_fkey"
            columns: ["inventory_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_payments: {
        Row: {
          amount: number
          approved_at: string | null
          approved_by: string | null
          billing_period_end: string | null
          billing_period_start: string | null
          created_at: string | null
          currency: string | null
          id: string
          notes: string | null
          payment_method: string
          payment_proof_url: string | null
          plan_id: number | null
          rejection_reason: string | null
          restaurant_id: string | null
          status: string | null
          subscription_id: string | null
          transaction_id: string | null
          updated_at: string | null
        }
        Insert: {
          amount: number
          approved_at?: string | null
          approved_by?: string | null
          billing_period_end?: string | null
          billing_period_start?: string | null
          created_at?: string | null
          currency?: string | null
          id?: string
          notes?: string | null
          payment_method: string
          payment_proof_url?: string | null
          plan_id?: number | null
          rejection_reason?: string | null
          restaurant_id?: string | null
          status?: string | null
          subscription_id?: string | null
          transaction_id?: string | null
          updated_at?: string | null
        }
        Update: {
          amount?: number
          approved_at?: string | null
          approved_by?: string | null
          billing_period_end?: string | null
          billing_period_start?: string | null
          created_at?: string | null
          currency?: string | null
          id?: string
          notes?: string | null
          payment_method?: string
          payment_proof_url?: string | null
          plan_id?: number | null
          rejection_reason?: string | null
          restaurant_id?: string | null
          status?: string | null
          subscription_id?: string | null
          transaction_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "subscription_payments_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscription_payments_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscription_payments_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscription_payments_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_plans: {
        Row: {
          api_access: boolean
          billing_period_days: number | null
          created_at: string
          currency: string
          custom_branding: boolean
          data_access_grace_days: number | null
          data_retention_days: number
          description: string | null
          dine_link_access: boolean | null
          display_name: string
          domain_routing_available: boolean | null
          domain_routing_fee: number | null
          export_formats: string[]
          features: Json | null
          id: number
          insights_level: string | null
          is_active: boolean
          is_unlimited: boolean | null
          max_addons: number | null
          max_categories: number | null
          max_customers: number | null
          max_menu_items: number
          max_orders_per_month: number
          max_restaurants: number
          max_spaces: number | null
          max_staff_per_restaurant: number
          max_tables: number | null
          monthly_report_email: boolean | null
          multi_restaurant_staff: boolean
          name: string
          offline_mode: string
          price_bimonthly: number | null
          price_monthly: number
          price_yearly: number
          priority_support: boolean
          product_id: string | null
          sort_order: number
          trial_days: number | null
          updated_at: string
        }
        Insert: {
          api_access?: boolean
          billing_period_days?: number | null
          created_at?: string
          currency?: string
          custom_branding?: boolean
          data_access_grace_days?: number | null
          data_retention_days?: number
          description?: string | null
          dine_link_access?: boolean | null
          display_name: string
          domain_routing_available?: boolean | null
          domain_routing_fee?: number | null
          export_formats?: string[]
          features?: Json | null
          id?: never
          insights_level?: string | null
          is_active?: boolean
          is_unlimited?: boolean | null
          max_addons?: number | null
          max_categories?: number | null
          max_customers?: number | null
          max_menu_items?: number
          max_orders_per_month?: number
          max_restaurants?: number
          max_spaces?: number | null
          max_staff_per_restaurant?: number
          max_tables?: number | null
          monthly_report_email?: boolean | null
          multi_restaurant_staff?: boolean
          name: string
          offline_mode?: string
          price_bimonthly?: number | null
          price_monthly?: number
          price_yearly?: number
          priority_support?: boolean
          product_id?: string | null
          sort_order?: number
          trial_days?: number | null
          updated_at?: string
        }
        Update: {
          api_access?: boolean
          billing_period_days?: number | null
          created_at?: string
          currency?: string
          custom_branding?: boolean
          data_access_grace_days?: number | null
          data_retention_days?: number
          description?: string | null
          dine_link_access?: boolean | null
          display_name?: string
          domain_routing_available?: boolean | null
          domain_routing_fee?: number | null
          export_formats?: string[]
          features?: Json | null
          id?: never
          insights_level?: string | null
          is_active?: boolean
          is_unlimited?: boolean | null
          max_addons?: number | null
          max_categories?: number | null
          max_customers?: number | null
          max_menu_items?: number
          max_orders_per_month?: number
          max_restaurants?: number
          max_spaces?: number | null
          max_staff_per_restaurant?: number
          max_tables?: number | null
          monthly_report_email?: boolean | null
          multi_restaurant_staff?: boolean
          name?: string
          offline_mode?: string
          price_bimonthly?: number | null
          price_monthly?: number
          price_yearly?: number
          priority_support?: boolean
          product_id?: string | null
          sort_order?: number
          trial_days?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscription_plans_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          auto_renew: boolean
          billing_cycle: string
          cancel_at_period_end: boolean
          cancellation_reason: string | null
          cancelled_at: string | null
          created_at: string
          current_month_orders: number
          current_period_end: string
          current_period_start: string
          data_access_expires_at: string | null
          id: string
          last_report_sent_at: string | null
          payment_method: string | null
          payment_proof_url: string | null
          plan_id: number
          product_id: string | null
          rejection_reason: string | null
          restaurant_id: string | null
          status: string
          transaction_id: string | null
          trial_ends_at: string | null
          updated_at: string
          usage_reset_at: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          auto_renew?: boolean
          billing_cycle?: string
          cancel_at_period_end?: boolean
          cancellation_reason?: string | null
          cancelled_at?: string | null
          created_at?: string
          current_month_orders?: number
          current_period_end: string
          current_period_start?: string
          data_access_expires_at?: string | null
          id?: string
          last_report_sent_at?: string | null
          payment_method?: string | null
          payment_proof_url?: string | null
          plan_id: number
          product_id?: string | null
          rejection_reason?: string | null
          restaurant_id?: string | null
          status?: string
          transaction_id?: string | null
          trial_ends_at?: string | null
          updated_at?: string
          usage_reset_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          auto_renew?: boolean
          billing_cycle?: string
          cancel_at_period_end?: boolean
          cancellation_reason?: string | null
          cancelled_at?: string | null
          created_at?: string
          current_month_orders?: number
          current_period_end?: string
          current_period_start?: string
          data_access_expires_at?: string | null
          id?: string
          last_report_sent_at?: string | null
          payment_method?: string | null
          payment_proof_url?: string | null
          plan_id?: number
          product_id?: string | null
          rejection_reason?: string | null
          restaurant_id?: string | null
          status?: string
          transaction_id?: string | null
          trial_ends_at?: string | null
          updated_at?: string
          usage_reset_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          address: string | null
          categories: string[] | null
          city: string | null
          code: string | null
          contact_person: string | null
          created_at: string
          credit_limit: number | null
          current_balance: number | null
          email: string | null
          id: string
          is_active: boolean
          name: string
          notes: string | null
          pan_number: string | null
          payment_terms: string | null
          phone: string | null
          restaurant_id: string
          updated_at: string
        }
        Insert: {
          address?: string | null
          categories?: string[] | null
          city?: string | null
          code?: string | null
          contact_person?: string | null
          created_at?: string
          credit_limit?: number | null
          current_balance?: number | null
          email?: string | null
          id?: string
          is_active?: boolean
          name: string
          notes?: string | null
          pan_number?: string | null
          payment_terms?: string | null
          phone?: string | null
          restaurant_id: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          categories?: string[] | null
          city?: string | null
          code?: string | null
          contact_person?: string | null
          created_at?: string
          credit_limit?: number | null
          current_balance?: number | null
          email?: string | null
          id?: string
          is_active?: boolean
          name?: string
          notes?: string | null
          pan_number?: string | null
          payment_terms?: string | null
          phone?: string | null
          restaurant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "suppliers_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          assigned_to: string | null
          category: string
          closed_at: string | null
          created_at: string | null
          created_by: string | null
          description: string
          id: string
          metadata: Json | null
          priority: string
          resolved_at: string | null
          restaurant_id: string | null
          status: string
          subject: string
          ticket_number: string
          updated_at: string | null
        }
        Insert: {
          assigned_to?: string | null
          category?: string
          closed_at?: string | null
          created_at?: string | null
          created_by?: string | null
          description: string
          id?: string
          metadata?: Json | null
          priority?: string
          resolved_at?: string | null
          restaurant_id?: string | null
          status?: string
          subject: string
          ticket_number: string
          updated_at?: string | null
        }
        Update: {
          assigned_to?: string | null
          category?: string
          closed_at?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string
          id?: string
          metadata?: Json | null
          priority?: string
          resolved_at?: string | null
          restaurant_id?: string | null
          status?: string
          subject?: string
          ticket_number?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "support_tickets_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "admin_users_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_tickets_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "admin_users_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_tickets_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      sync_queue: {
        Row: {
          conflict_data: Json | null
          conflict_resolution: string | null
          created_at: string
          device_id: string
          error_message: string | null
          id: string
          local_timestamp: string
          operation_type: string
          payload: Json
          processed_at: string | null
          record_id: string | null
          restaurant_id: string
          retry_count: number | null
          server_timestamp: string | null
          status: string
          table_name: string
        }
        Insert: {
          conflict_data?: Json | null
          conflict_resolution?: string | null
          created_at?: string
          device_id: string
          error_message?: string | null
          id?: string
          local_timestamp: string
          operation_type: string
          payload: Json
          processed_at?: string | null
          record_id?: string | null
          restaurant_id: string
          retry_count?: number | null
          server_timestamp?: string | null
          status?: string
          table_name: string
        }
        Update: {
          conflict_data?: Json | null
          conflict_resolution?: string | null
          created_at?: string
          device_id?: string
          error_message?: string | null
          id?: string
          local_timestamp?: string
          operation_type?: string
          payload?: Json
          processed_at?: string | null
          record_id?: string | null
          restaurant_id?: string
          retry_count?: number | null
          server_timestamp?: string | null
          status?: string
          table_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "sync_queue_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      table_sessions: {
        Row: {
          created_at: string | null
          ended_at: string | null
          guest_count: number | null
          id: string
          notes: string | null
          restaurant_id: string
          started_at: string | null
          status: string | null
          table_id: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          ended_at?: string | null
          guest_count?: number | null
          id?: string
          notes?: string | null
          restaurant_id: string
          started_at?: string | null
          status?: string | null
          table_id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          ended_at?: string | null
          guest_count?: number | null
          id?: string
          notes?: string | null
          restaurant_id?: string
          started_at?: string | null
          status?: string | null
          table_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "table_sessions_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "table_sessions_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "tables"
            referencedColumns: ["id"]
          },
        ]
      }
      tables: {
        Row: {
          capacity: number
          created_at: string
          id: string
          is_active: boolean
          name: string | null
          parent_id: string | null
          position_x: number | null
          position_y: number | null
          qr_code_generated_at: string | null
          qr_code_token: string | null
          qr_code_url: string | null
          qr_scan_count: number | null
          restaurant_id: string
          shape: string | null
          space_id: string | null
          status: string
          table_number: number
          updated_at: string
        }
        Insert: {
          capacity?: number
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string | null
          parent_id?: string | null
          position_x?: number | null
          position_y?: number | null
          qr_code_generated_at?: string | null
          qr_code_token?: string | null
          qr_code_url?: string | null
          qr_scan_count?: number | null
          restaurant_id: string
          shape?: string | null
          space_id?: string | null
          status?: string
          table_number: number
          updated_at?: string
        }
        Update: {
          capacity?: number
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string | null
          parent_id?: string | null
          position_x?: number | null
          position_y?: number | null
          qr_code_generated_at?: string | null
          qr_code_token?: string | null
          qr_code_url?: string | null
          qr_scan_count?: number | null
          restaurant_id?: string
          shape?: string | null
          space_id?: string | null
          status?: string
          table_number?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tables_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "tables"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tables_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tables_space_id_fkey"
            columns: ["space_id"]
            isOneToOne: false
            referencedRelation: "spaces"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_replies: {
        Row: {
          attachments: Json | null
          author_id: string | null
          author_type: string
          created_at: string | null
          id: string
          is_internal: boolean | null
          message: string
          ticket_id: string
          updated_at: string | null
        }
        Insert: {
          attachments?: Json | null
          author_id?: string | null
          author_type?: string
          created_at?: string | null
          id?: string
          is_internal?: boolean | null
          message: string
          ticket_id: string
          updated_at?: string | null
        }
        Update: {
          attachments?: Json | null
          author_id?: string | null
          author_type?: string
          created_at?: string | null
          id?: string
          is_internal?: boolean | null
          message?: string
          ticket_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ticket_replies_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "admin_users_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_replies_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      transactions: {
        Row: {
          amount: number
          category: string | null
          created_at: string
          description: string | null
          expense_id: string | null
          id: string
          journal_voucher_id: string | null
          order_id: string | null
          party_name: string | null
          payment_id: string | null
          payment_method: string | null
          purchase_invoice_id: string | null
          receipt_id: string | null
          recorded_by: string | null
          reference_id: string | null
          reference_type: string | null
          restaurant_id: string
          status: string | null
          tax_amount: number | null
          transaction_date: string
          type: string
        }
        Insert: {
          amount: number
          category?: string | null
          created_at?: string
          description?: string | null
          expense_id?: string | null
          id?: string
          journal_voucher_id?: string | null
          order_id?: string | null
          party_name?: string | null
          payment_id?: string | null
          payment_method?: string | null
          purchase_invoice_id?: string | null
          receipt_id?: string | null
          recorded_by?: string | null
          reference_id?: string | null
          reference_type?: string | null
          restaurant_id: string
          status?: string | null
          tax_amount?: number | null
          transaction_date?: string
          type: string
        }
        Update: {
          amount?: number
          category?: string | null
          created_at?: string
          description?: string | null
          expense_id?: string | null
          id?: string
          journal_voucher_id?: string | null
          order_id?: string | null
          party_name?: string | null
          payment_id?: string | null
          payment_method?: string | null
          purchase_invoice_id?: string | null
          receipt_id?: string | null
          recorded_by?: string | null
          reference_id?: string | null
          reference_type?: string | null
          restaurant_id?: string
          status?: string | null
          tax_amount?: number | null
          transaction_date?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_journal_voucher_id_fkey"
            columns: ["journal_voucher_id"]
            isOneToOne: false
            referencedRelation: "journal_vouchers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_purchase_invoice_id_fkey"
            columns: ["purchase_invoice_id"]
            isOneToOne: false
            referencedRelation: "purchase_invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_receipt_id_fkey"
            columns: ["receipt_id"]
            isOneToOne: false
            referencedRelation: "receipts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      trash: {
        Row: {
          created_at: string | null
          deleted_at: string
          deleted_by: string | null
          expires_at: string
          id: string
          record_data: Json
          record_ids: string[]
          restaurant_id: string
          table_name: string
        }
        Insert: {
          created_at?: string | null
          deleted_at?: string
          deleted_by?: string | null
          expires_at?: string
          id?: string
          record_data: Json
          record_ids: string[]
          restaurant_id: string
          table_name: string
        }
        Update: {
          created_at?: string | null
          deleted_at?: string
          deleted_by?: string | null
          expires_at?: string
          id?: string
          record_data?: Json
          record_ids?: string[]
          restaurant_id?: string
          table_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "trash_deleted_by_fkey"
            columns: ["deleted_by"]
            isOneToOne: false
            referencedRelation: "admin_users_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trash_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      user_profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          date_format: string
          display_name: string | null
          full_name: string | null
          id: string
          is_super_admin: boolean
          language: string
          metadata: Json
          phone: string | null
          phone_verified_at: string | null
          timezone: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          date_format?: string
          display_name?: string | null
          full_name?: string | null
          id: string
          is_super_admin?: boolean
          language?: string
          metadata?: Json
          phone?: string | null
          phone_verified_at?: string | null
          timezone?: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          date_format?: string
          display_name?: string | null
          full_name?: string | null
          id?: string
          is_super_admin?: boolean
          language?: string
          metadata?: Json
          phone?: string | null
          phone_verified_at?: string | null
          timezone?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_profiles_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "admin_users_view"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      admin_users_view: {
        Row: {
          email: string | null
          id: string | null
          is_super_admin: boolean | null
        }
        Relationships: []
      }
      daily_daybook_summary: {
        Row: {
          account: string | null
          amount: number | null
          category: string | null
          entry_type: string | null
          restaurant_id: string | null
          source_id: string | null
          source_table: string | null
          transaction_date: string | null
          transaction_time: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      add_pos_expense_via_cash: {
        Args: {
          p_amount: number
          p_category: string
          p_description: string
          p_restaurant_id: string
          p_session_id: string
          p_staff_id: string
        }
        Returns: Json
      }
      approve_subscription_payment: {
        Args: {
          p_admin_id: string
          p_notes?: string
          p_subscription_id: string
        }
        Returns: Json
      }
      can_complete_order:
      | { Args: { p_order_id: string }; Returns: Json }
      | { Args: { p_order_id: string; p_staff_id: string }; Returns: boolean }
      cancel_order:
      | {
        Args: {
          p_order_id: string
          p_reason: string
          p_refund_required?: boolean
          p_restaurant_id: string
          p_staff_id?: string
          p_user_id?: string
        }
        Returns: Json
      }
      | {
        Args: { p_order_id: string; p_reason: string; p_staff_id: string }
        Returns: Json
      }
      check_data_access_expiry: { Args: never; Returns: Json }
      check_order_rate_limit: {
        Args: {
          p_identifier: string
          p_max_requests?: number
          p_restaurant_id: string
          p_window_seconds?: number
        }
        Returns: boolean
      }
      check_pin_security_status: {
        Args: never
        Returns: {
          check_name: string
          details: string
          status: string
        }[]
      }
      check_plan_limit: {
        Args: { p_limit_type: string; p_organization_id: string }
        Returns: boolean
      }
      check_rate_limit:
      | { Args: { p_email: string }; Returns: boolean }
      | {
        Args: { p_identifier: string; p_ip_address: string }
        Returns: boolean
      }
      check_restaurant_owner: {
        Args: { p_restaurant_id: string }
        Returns: boolean
      }
      check_staff_membership: {
        Args: { p_restaurant_id: string }
        Returns: boolean
      }
      check_subscription_status: { Args: never; Returns: undefined }
      cleanup_expired_otps: { Args: never; Returns: number }
      close_table_session:
      | { Args: { p_session_id: string }; Returns: boolean }
      | {
        Args: {
          p_session_id: string
          p_staff_id?: string
          p_user_id?: string
        }
        Returns: Json
      }
      complete_staff_signup: {
        Args: {
          p_display_name?: string
          p_email: string
          p_phone?: string
          p_pin?: string
          p_token: string
        }
        Returns: Json
      }
      confirm_qr_order: {
        Args: { p_order_id: string; p_staff_id?: string; p_user_id?: string }
        Returns: Json
      }
      create_default_account_heads: {
        Args: { p_restaurant_id: string }
        Returns: undefined
      }
      create_default_department_for_restaurant: {
        Args: { p_restaurant_id: string }
        Returns: string
      }
      create_invitation_with_hash: {
        Args: {
          p_expires_hours?: number
          p_invited_by?: string
          p_restaurant_id: string
          p_suggested_email?: string
          p_suggested_name?: string
          p_suggested_role_id?: string
        }
        Returns: {
          expires_at: string
          id: string
          token: string
        }[]
      }
      create_order:
      | {
        Args: {
          p_auto_create_kot?: boolean
          p_order_data: Json
          p_order_items: Json
          p_restaurant_id: string
          p_staff_id?: string
          p_user_id?: string
        }
        Returns: Json
      }
      | {
        Args: {
          p_customer_id?: string
          p_items: Json
          p_notes?: string
          p_order_type: string
          p_pos_session_id?: string
          p_restaurant_id: string
          p_staff_id?: string
          p_table_id?: string
          p_user_id?: string
        }
        Returns: Json
      }
      create_order_base: {
        Args: {
          p_auto_create_kot?: boolean
          p_order_data: Json
          p_order_items: Json
          p_restaurant_id: string
          p_staff_id?: string
          p_user_id?: string
        }
        Returns: Json
      }
      create_order_with_items: {
        Args: {
          p_customer_id?: string
          p_delivery_address?: Json
          p_delivery_fee?: number
          p_delivery_notes?: string
          p_department_id?: string
          p_discount_amount?: number
          p_discount_percent?: number
          p_discount_reason?: string
          p_guest_count?: number
          p_items: Json
          p_kitchen_notes?: string
          p_notes?: string
          p_order_type: string
          p_restaurant_id: string
          p_service_charge?: number
          p_staff_id?: string
          p_subtotal: number
          p_table_id?: string
          p_tax_amount: number
          p_total_amount: number
        }
        Returns: Json
      }
      create_otp_on_signup: { Args: { p_user_id: string }; Returns: string }
      create_otp_verification: {
        Args: { p_email: string; p_purpose?: string; p_user_id?: string }
        Returns: {
          email: string
          expires_at: string
          id: string
          otp_code: string
        }[]
      }
      create_user_profile:
      | {
        Args: {
          p_avatar_url?: string
          p_display_name?: string
          p_full_name?: string
          p_phone?: string
          p_user_id: string
        }
        Returns: Json
      }
      | {
        Args: {
          p_email: string
          p_name: string
          p_phone?: string
          p_user_id: string
        }
        Returns: string
      }
      delete_expired_trash: { Args: never; Returns: undefined }
      expire_old_invitations: { Args: never; Returns: undefined }
      generate_invoice_number: {
        Args: { p_restaurant_id: string }
        Returns: string
      }
      generate_order_number: {
        Args: { p_restaurant_id: string }
        Returns: string
      }
      generate_otp_code: { Args: never; Returns: string }
      generate_purchase_invoice_number: {
        Args: { p_restaurant_id: string }
        Returns: string
      }
      generate_receipt_number: {
        Args: { p_receipt_type: string; p_restaurant_id: string }
        Returns: string
      }
      generate_voucher_number: {
        Args: { p_restaurant_id: string; p_voucher_type: string }
        Returns: string
      }
      get_active_payment_methods: {
        Args: never
        Returns: {
          account_name: string
          account_number: string
          bank_name: string
          id: number
          instructions: string
          method: string
          qr_code_url: string
        }[]
      }
      get_active_session_for_table: {
        Args: { p_table_id: string }
        Returns: string
      }
      get_dine_link_blocks_by_website: {
        Args: { p_website_id: string }
        Returns: {
          block_type: string
          content: Json
          grid_column: string
          grid_row: string
          id: string
          mobile_grid_column: string
          mobile_grid_row: string
          mobile_order: number
          settings: Json
          sort_order: number
        }[]
      }
      get_dine_link_website_by_slug: {
        Args: { p_slug: string }
        Returns: {
          favicon_url: string
          id: string
          is_published: boolean
          logo_url: string
          meta_description: string
          meta_title: string
          og_image_url: string
          restaurant_id: string
          site_title: string
          slug: string
          tagline: string
          theme: Json
        }[]
      }
      get_expected_cash_balance: {
        Args: { p_session_id: string }
        Returns: Json
      }
      get_jwt_secret: { Args: { p_restaurant_id?: string }; Returns: string }
      get_order_print_metadata: { Args: { p_order_id: string }; Returns: Json }
      get_order_restaurant_id: { Args: { p_order_id: string }; Returns: string }
      get_payment_proof_url: {
        Args: { subscription_id: string }
        Returns: string
      }
      get_restaurant_id_for_resource: {
        Args: { resource_restaurant_id: string }
        Returns: string
      }
      get_staff_customers: {
        Args: { p_staff_id: string }
        Returns: {
          email: string
          id: string
          name: string
          phone: string
        }[]
      }
      get_staff_kot_with_items: {
        Args: { p_kot_id: string; p_staff_id: string }
        Returns: {
          id: string
          item_id: string
          item_name: string
          item_status: string
          kot_number: string
          order_id: string
          quantity: number
          serve_status: string
          served_qty: number
          status: string
        }[]
      }
      get_staff_kots: {
        Args: { p_staff_id: string }
        Returns: {
          acknowledged_at: string
          acknowledged_by: string
          completed_at: string
          completed_by: string
          created_at: string
          created_by: string
          created_by_staff: Json
          department_id: string
          id: string
          kot_number: string
          notes: string
          order_id: string
          printed_at: string
          priority: string
          sent_to_kitchen_at: string
          served_at: string
          started_at: string
          status: string
          updated_at: string
        }[]
      }
      get_staff_menu_categories: {
        Args: { p_staff_id: string }
        Returns: {
          id: string
          name: string
        }[]
      }
      get_staff_menu_items: {
        Args: { p_staff_id: string }
        Returns: {
          id: string
          is_available: boolean
          name: string
          price: number
        }[]
      }
      get_staff_order_items: {
        Args: { p_staff_id: string }
        Returns: {
          addons: Json
          addons_total: number
          created_at: string
          id: string
          item_name: string
          kot_id: string
          menu_item_id: string
          notes: string
          order_id: string
          quantity: number
          serve_status: string
          served_qty: number
          status: string
          total_price: number
          unit_price: number
        }[]
      }
      get_staff_order_with_items: {
        Args: { p_order_id: string; p_staff_id: string }
        Returns: {
          item_id: string
          item_name: string
          item_status: string
          order_id: string
          order_number: string
          order_status: string
          quantity: number
          serve_status: string
          served_qty: number
        }[]
      }
      get_staff_orders: {
        Args: { p_staff_id: string }
        Returns: {
          completed_at: string
          created_at: string
          customer_id: string
          delivery_address: Json
          delivery_fee: number
          discount_amount: number
          discount_percent: number
          guest_count: number
          id: string
          kitchen_notes: string
          notes: string
          order_number: string
          order_type: string
          paid_amount: number
          payment_status: string
          ready_at: string
          restaurant_id: string
          served_at: string
          service_charge: number
          staff: Json
          staff_id: string
          status: string
          subtotal: number
          table_id: string
          tax_amount: number
          total_amount: number
          updated_at: string
        }[]
      }
      get_staff_permissions: { Args: { p_staff_id: string }; Returns: Json }
      get_staff_restaurant: {
        Args: { p_staff_id: string }
        Returns: {
          email: string
          id: string
          name: string
          phone: string
        }[]
      }
      get_staff_session: { Args: { p_staff_id: string }; Returns: Json }
      get_staff_session_from_jwt: { Args: { p_token: string }; Returns: Json }
      get_staff_spaces: {
        Args: { p_staff_id: string }
        Returns: {
          floor_number: number
          id: string
          is_active: boolean
          name: string
        }[]
      }
      get_staff_tables: {
        Args: { p_staff_id: string }
        Returns: {
          active_session: boolean
          id: string
          space_id: string
          table_number: number
        }[]
      }
      get_subscription_details: {
        Args: { p_restaurant_id: string }
        Returns: Json
      }
      get_user_otp: { Args: { p_user_id: string }; Returns: string }
      has_restaurant_access:
      | { Args: { p_restaurant_id: string }; Returns: boolean }
      | {
        Args: { p_restaurant_id: string; p_staff_id: string }
        Returns: boolean
      }
      has_restaurant_access_optimized: {
        Args: { p_restaurant_id: string }
        Returns: boolean
      }
      has_restaurant_access_v2: {
        Args: { p_restaurant_id: string }
        Returns: boolean
      }
      has_staff_access: { Args: { p_restaurant_id: string }; Returns: boolean }
      hash_pin: { Args: { pin: string }; Returns: string }
      increment_qr_scan_count: {
        Args: { p_table_id: string }
        Returns: undefined
      }
      is_restaurant_staff: {
        Args: { p_restaurant_id: string }
        Returns: boolean
      }
      is_super_admin: { Args: never; Returns: boolean }
      link_staff_user_id: {
        Args: { p_staff_id: string; p_user_id: string }
        Returns: boolean
      }
      log_audit: {
        Args: {
          p_action: string
          p_metadata?: Json
          p_new_data?: Json
          p_old_data?: Json
          p_organization_id?: string
          p_record_id?: string
          p_restaurant_id?: string
          p_table_name?: string
        }
        Returns: string
      }
      mark_invitation_used: {
        Args: { p_invitation_id: string }
        Returns: boolean
      }
      migrate_staff_to_auth: {
        Args: { p_email: string; p_password: string }
        Returns: Json
      }
      notify_waiters_order_ready:
      | { Args: { p_order_id: string }; Returns: Json }
      | {
        Args: { p_order_id: string; p_restaurant_id: string }
        Returns: Json
      }
      number_to_words_nepali: { Args: { p_amount: number }; Returns: string }
      prepare_monthly_reports: { Args: never; Returns: Json }
      process_payment: {
        Args: {
          p_amount: number
          p_change_amount?: number
          p_mark_order_completed?: boolean
          p_notes?: string
          p_order_id: string
          p_payment_method: string
          p_pos_session_id?: string
          p_provider_transaction_id?: string
          p_reference_number?: string
          p_restaurant_id: string
          p_staff_id?: string
          p_tender_amount?: number
          p_user_id?: string
        }
        Returns: Json
      }
      process_split_payment: {
        Args: {
          p_mark_order_completed?: boolean
          p_order_id: string
          p_payments: Json
          p_pos_session_id?: string
          p_restaurant_id: string
          p_staff_id?: string
        }
        Returns: Json
      }
      process_subscription_expiry: { Args: never; Returns: Json }
      process_trial_expiry: { Args: never; Returns: Json }
      record_failed_login:
      | { Args: { p_email: string }; Returns: undefined }
      | {
        Args: {
          p_ip_address: string
          p_restaurant_id: string
          p_staff_id: string
        }
        Returns: undefined
      }
      refund_order: {
        Args: {
          p_order_id: string
          p_reason: string
          p_restaurant_id: string
          p_staff_id: string
        }
        Returns: Json
      }
      reject_subscription_payment: {
        Args: {
          p_admin_id: string
          p_reason: string
          p_subscription_id: string
        }
        Returns: Json
      }
      reset_failed_logins:
      | { Args: { p_email: string }; Returns: undefined }
      | { Args: { p_staff_id: string }; Returns: undefined }
      run_subscription_checks: { Args: never; Returns: Json }
      run_subscription_cron: { Args: never; Returns: Json }
      send_expiry_warnings: { Args: never; Returns: undefined }
      set_staff_pin: {
        Args: { new_pin: string; staff_id: string }
        Returns: boolean
      }
      sign_staff_jwt: {
        Args: {
          p_expires_in?: unknown
          p_restaurant_id: string
          p_role_id?: string
          p_staff_id: string
          p_user_id: string
        }
        Returns: string
      }
      slugify: { Args: { p_text: string }; Returns: string }
      staff_authenticate: {
        Args: { p_email: string; p_user_id: string }
        Returns: Json
      }
      staff_has_permission:
      | {
        Args: { p_action?: string; p_module: string; p_staff_id: string }
        Returns: boolean
      }
      | {
        Args: { p_permission_code: string; p_staff_id: string }
        Returns: boolean
      }
      staff_login: {
        Args: { p_email: string; p_ip_address?: string; p_pin: string }
        Returns: Json
      }
      staff_login_with_jwt: {
        Args: { p_email: string; p_ip_address?: string; p_pin: string }
        Returns: Json
      }
      staff_serve_order_item: {
        Args: { p_item_id: string; p_serve_qty: number; p_staff_id: string }
        Returns: boolean
      }
      staff_update_kot_status: {
        Args: {
          p_completed_by?: string
          p_kot_id: string
          p_staff_id: string
          p_status: string
        }
        Returns: boolean
      }
      start_pos_session_closing: {
        Args: { p_session_id: string }
        Returns: Json
      }
      start_table_session:
      | {
        Args: {
          p_guest_count?: number
          p_restaurant_id: string
          p_staff_id?: string
          p_table_id: string
          p_user_id?: string
        }
        Returns: Json
      }
      | {
        Args: { p_restaurant_id: string; p_table_id: string }
        Returns: string
      }
      test_minimal_verify:
      | { Args: never; Returns: Json }
      | { Args: { p_token: string }; Returns: Json }
      test_verify_token: { Args: { p_token: string }; Returns: Json }
      update_order_status: {
        Args: {
          p_order_id: string
          p_staff_id?: string
          p_status: string
          p_user_id?: string
        }
        Returns: Json
      }
      user_profile: { Args: never; Returns: string }
      verify_invitation_token: { Args: { p_token: string }; Returns: Json }
      verify_otp_code:
      | {
        Args: { p_email: string; p_otp_code: string; p_purpose?: string }
        Returns: {
          message: string
          success: boolean
          user_id: string
        }[]
      }
      | { Args: { p_otp_code: string; p_user_id: string }; Returns: boolean }
      verify_pin: { Args: { pin: string; staff_id: string }; Returns: boolean }
      verify_staff_jwt: { Args: { p_token: string }; Returns: Json }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const

// ─── Convenience Type Aliases ────────────────────────────────────────────────

// Account Heads
export type AccountHead = Database['public']['Tables']['account_heads']['Row']
export type AccountHeadInsert = Database['public']['Tables']['account_heads']['Insert']
export type AccountHeadUpdate = Database['public']['Tables']['account_heads']['Update']

// Activity Logs
export type ActivityLog = Database['public']['Tables']['activity_logs']['Row']
export type ActivityLogInsert = Database['public']['Tables']['activity_logs']['Insert']
export type ActivityLogUpdate = Database['public']['Tables']['activity_logs']['Update']

// Admin Audit Logs
export type AdminAuditLog = Database['public']['Tables']['admin_audit_logs']['Row']
export type AdminAuditLogInsert = Database['public']['Tables']['admin_audit_logs']['Insert']
export type AdminAuditLogUpdate = Database['public']['Tables']['admin_audit_logs']['Update']

// Admin Notifications
export type AdminNotification = Database['public']['Tables']['admin_notifications']['Row']
export type AdminNotificationInsert = Database['public']['Tables']['admin_notifications']['Insert']
export type AdminNotificationUpdate = Database['public']['Tables']['admin_notifications']['Update']

// Analytics Events
export type AnalyticsEvent = Database['public']['Tables']['analytics_events']['Row']
export type AnalyticsEventInsert = Database['public']['Tables']['analytics_events']['Insert']
export type AnalyticsEventUpdate = Database['public']['Tables']['analytics_events']['Update']

// Audit Logs
export type AuditLog = Database['public']['Tables']['audit_logs']['Row']
export type AuditLogInsert = Database['public']['Tables']['audit_logs']['Insert']
export type AuditLogUpdate = Database['public']['Tables']['audit_logs']['Update']

// Customers
export type Customer = Database['public']['Tables']['customers']['Row']
export type CustomerInsert = Database['public']['Tables']['customers']['Insert']
export type CustomerUpdate = Database['public']['Tables']['customers']['Update']

// Daily Summaries
export type DailySummary = Database['public']['Tables']['daily_summaries']['Row']
export type DailySummaryInsert = Database['public']['Tables']['daily_summaries']['Insert']
export type DailySummaryUpdate = Database['public']['Tables']['daily_summaries']['Update']

// Day Closures
export type DayClosure = Database['public']['Tables']['day_closures']['Row']
export type DayClosureInsert = Database['public']['Tables']['day_closures']['Insert']
export type DayClosureUpdate = Database['public']['Tables']['day_closures']['Update']

// Departments
export type Department = Database['public']['Tables']['departments']['Row']
export type DepartmentInsert = Database['public']['Tables']['departments']['Insert']
export type DepartmentUpdate = Database['public']['Tables']['departments']['Update']

// Device Registrations
export type DeviceRegistration = Database['public']['Tables']['device_registrations']['Row']
export type DeviceRegistrationInsert = Database['public']['Tables']['device_registrations']['Insert']
export type DeviceRegistrationUpdate = Database['public']['Tables']['device_registrations']['Update']

// Dine Link Blocks
export type DineLinkBlock = Database['public']['Tables']['dine_link_blocks']['Row']
export type DineLinkBlockInsert = Database['public']['Tables']['dine_link_blocks']['Insert']
export type DineLinkBlockUpdate = Database['public']['Tables']['dine_link_blocks']['Update']

// Dine Link Websites
export type DineLinkWebsite = Database['public']['Tables']['dine_link_websites']['Row']
export type DineLinkWebsiteInsert = Database['public']['Tables']['dine_link_websites']['Insert']
export type DineLinkWebsiteUpdate = Database['public']['Tables']['dine_link_websites']['Update']

// Expenses
export type Expense = Database['public']['Tables']['expenses']['Row']
export type ExpenseInsert = Database['public']['Tables']['expenses']['Insert']
export type ExpenseUpdate = Database['public']['Tables']['expenses']['Update']

// Export Logs
export type ExportLog = Database['public']['Tables']['export_logs']['Row']
export type ExportLogInsert = Database['public']['Tables']['export_logs']['Insert']
export type ExportLogUpdate = Database['public']['Tables']['export_logs']['Update']

// Inventory Items
export type InventoryItem = Database['public']['Tables']['inventory_items']['Row']
export type InventoryItemInsert = Database['public']['Tables']['inventory_items']['Insert']
export type InventoryItemUpdate = Database['public']['Tables']['inventory_items']['Update']

// Invoice Settings
export type InvoiceSetting = Database['public']['Tables']['invoice_settings']['Row']
export type InvoiceSettingInsert = Database['public']['Tables']['invoice_settings']['Insert']
export type InvoiceSettingUpdate = Database['public']['Tables']['invoice_settings']['Update']

// Invoices
export type Invoice = Database['public']['Tables']['invoices']['Row']
export type InvoiceInsert = Database['public']['Tables']['invoices']['Insert']
export type InvoiceUpdate = Database['public']['Tables']['invoices']['Update']

// Journal Voucher Entries
export type JournalVoucherEntry = Database['public']['Tables']['journal_voucher_entries']['Row']
export type JournalVoucherEntryInsert = Database['public']['Tables']['journal_voucher_entries']['Insert']
export type JournalVoucherEntryUpdate = Database['public']['Tables']['journal_voucher_entries']['Update']

// Journal Vouchers
export type JournalVoucher = Database['public']['Tables']['journal_vouchers']['Row']
export type JournalVoucherInsert = Database['public']['Tables']['journal_vouchers']['Insert']
export type JournalVoucherUpdate = Database['public']['Tables']['journal_vouchers']['Update']

// KOT
export type KOT = Database['public']['Tables']['kot']['Row']
export type KOTInsert = Database['public']['Tables']['kot']['Insert']
export type KOTUpdate = Database['public']['Tables']['kot']['Update']

// KOT Settings
export type KOTSetting = Database['public']['Tables']['kot_settings']['Row']
export type KOTSettingInsert = Database['public']['Tables']['kot_settings']['Insert']
export type KOTSettingUpdate = Database['public']['Tables']['kot_settings']['Update']

// Menu Addons
export type MenuAddon = Database['public']['Tables']['menu_addons']['Row']
export type MenuAddonInsert = Database['public']['Tables']['menu_addons']['Insert']
export type MenuAddonUpdate = Database['public']['Tables']['menu_addons']['Update']

// Menu Categories
export type MenuCategory = Database['public']['Tables']['menu_categories']['Row']
export type MenuCategoryInsert = Database['public']['Tables']['menu_categories']['Insert']
export type MenuCategoryUpdate = Database['public']['Tables']['menu_categories']['Update']

// Menu Item Addons
export type MenuItemAddon = Database['public']['Tables']['menu_item_addons']['Row']
export type MenuItemAddonInsert = Database['public']['Tables']['menu_item_addons']['Insert']
export type MenuItemAddonUpdate = Database['public']['Tables']['menu_item_addons']['Update']

// Menu Items
export type MenuItem = Database['public']['Tables']['menu_items']['Row']
export type MenuItemInsert = Database['public']['Tables']['menu_items']['Insert']
export type MenuItemUpdate = Database['public']['Tables']['menu_items']['Update']

// Notification Preferences
export type NotificationPreference = Database['public']['Tables']['notification_preferences']['Row']
export type NotificationPreferenceInsert = Database['public']['Tables']['notification_preferences']['Insert']
export type NotificationPreferenceUpdate = Database['public']['Tables']['notification_preferences']['Update']

// Notifications
export type Notification = Database['public']['Tables']['notifications']['Row']
export type NotificationInsert = Database['public']['Tables']['notifications']['Insert']
export type NotificationUpdate = Database['public']['Tables']['notifications']['Update']

// Order Delivery Tracking
export type OrderDeliveryTracking = Database['public']['Tables']['order_delivery_tracking']['Row']
export type OrderDeliveryTrackingInsert = Database['public']['Tables']['order_delivery_tracking']['Insert']
export type OrderDeliveryTrackingUpdate = Database['public']['Tables']['order_delivery_tracking']['Update']

// Order Items
export type OrderItem = Database['public']['Tables']['order_items']['Row']
export type OrderItemInsert = Database['public']['Tables']['order_items']['Insert']
export type OrderItemUpdate = Database['public']['Tables']['order_items']['Update']

// Orders
export type Order = Database['public']['Tables']['orders']['Row']
export type OrderInsert = Database['public']['Tables']['orders']['Insert']
export type OrderUpdate = Database['public']['Tables']['orders']['Update']

// Payment Methods
export type PaymentMethod = Database['public']['Tables']['payment_methods']['Row']
export type PaymentMethodInsert = Database['public']['Tables']['payment_methods']['Insert']
export type PaymentMethodUpdate = Database['public']['Tables']['payment_methods']['Update']

// Payments
export type Payment = Database['public']['Tables']['payments']['Row']
export type PaymentInsert = Database['public']['Tables']['payments']['Insert']
export type PaymentUpdate = Database['public']['Tables']['payments']['Update']

// Printer Configurations
export type PrinterConfiguration = Database['public']['Tables']['printer_configurations']['Row']
export type PrinterConfigurationInsert = Database['public']['Tables']['printer_configurations']['Insert']
export type PrinterConfigurationUpdate = Database['public']['Tables']['printer_configurations']['Update']

// Products
export type Product = Database['public']['Tables']['products']['Row']
export type ProductInsert = Database['public']['Tables']['products']['Insert']
export type ProductUpdate = Database['public']['Tables']['products']['Update']

// Profiles
export type Profile = Database['public']['Tables']['profiles']['Row']
export type ProfileInsert = Database['public']['Tables']['profiles']['Insert']
export type ProfileUpdate = Database['public']['Tables']['profiles']['Update']

// Purchase Invoice Items
export type PurchaseInvoiceItem = Database['public']['Tables']['purchase_invoice_items']['Row']
export type PurchaseInvoiceItemInsert = Database['public']['Tables']['purchase_invoice_items']['Insert']
export type PurchaseInvoiceItemUpdate = Database['public']['Tables']['purchase_invoice_items']['Update']

// Purchase Invoices
export type PurchaseInvoice = Database['public']['Tables']['purchase_invoices']['Row']
export type PurchaseInvoiceInsert = Database['public']['Tables']['purchase_invoices']['Insert']
export type PurchaseInvoiceUpdate = Database['public']['Tables']['purchase_invoices']['Update']

// Purchase Order Items
export type PurchaseOrderItem = Database['public']['Tables']['purchase_order_items']['Row']
export type PurchaseOrderItemInsert = Database['public']['Tables']['purchase_order_items']['Insert']
export type PurchaseOrderItemUpdate = Database['public']['Tables']['purchase_order_items']['Update']

// Purchase Orders
export type PurchaseOrder = Database['public']['Tables']['purchase_orders']['Row']
export type PurchaseOrderInsert = Database['public']['Tables']['purchase_orders']['Insert']
export type PurchaseOrderUpdate = Database['public']['Tables']['purchase_orders']['Update']

// Receipts
export type Receipt = Database['public']['Tables']['receipts']['Row']
export type ReceiptInsert = Database['public']['Tables']['receipts']['Insert']
export type ReceiptUpdate = Database['public']['Tables']['receipts']['Update']

// Recipe Ingredients
export type RecipeIngredient = Database['public']['Tables']['recipe_ingredients']['Row']
export type RecipeIngredientInsert = Database['public']['Tables']['recipe_ingredients']['Insert']
export type RecipeIngredientUpdate = Database['public']['Tables']['recipe_ingredients']['Update']

// Recipes
export type Recipe = Database['public']['Tables']['recipes']['Row']
export type RecipeInsert = Database['public']['Tables']['recipes']['Insert']
export type RecipeUpdate = Database['public']['Tables']['recipes']['Update']

// Restaurant Invoices
export type RestaurantInvoice = Database['public']['Tables']['restaurant_invoices']['Row']
export type RestaurantInvoiceInsert = Database['public']['Tables']['restaurant_invoices']['Insert']
export type RestaurantInvoiceUpdate = Database['public']['Tables']['restaurant_invoices']['Update']

// Restaurants
export type Restaurant = Database['public']['Tables']['restaurants']['Row']
export type RestaurantInsert = Database['public']['Tables']['restaurants']['Insert']
export type RestaurantUpdate = Database['public']['Tables']['restaurants']['Update']

// Restro Link Analytics
export type RestroLinkAnalytics = Database['public']['Tables']['restro_link_analytics']['Row']
export type RestroLinkAnalyticsInsert = Database['public']['Tables']['restro_link_analytics']['Insert']
export type RestroLinkAnalyticsUpdate = Database['public']['Tables']['restro_link_analytics']['Update']

// Restro Link Settings
export type RestroLinkSetting = Database['public']['Tables']['restro_link_settings']['Row']
export type RestroLinkSettingInsert = Database['public']['Tables']['restro_link_settings']['Insert']
export type RestroLinkSettingUpdate = Database['public']['Tables']['restro_link_settings']['Update']

// Roles
export type Role = Database['public']['Tables']['roles']['Row']
export type RoleInsert = Database['public']['Tables']['roles']['Insert']
export type RoleUpdate = Database['public']['Tables']['roles']['Update']

// Spaces
export type Space = Database['public']['Tables']['spaces']['Row']
export type SpaceInsert = Database['public']['Tables']['spaces']['Insert']
export type SpaceUpdate = Database['public']['Tables']['spaces']['Update']

// Staff
export type Staff = Database['public']['Tables']['staff']['Row']
export type StaffInsert = Database['public']['Tables']['staff']['Insert']
export type StaffUpdate = Database['public']['Tables']['staff']['Update']

// Staff Invitations
export type StaffInvitation = Database['public']['Tables']['staff_invitations']['Row']
export type StaffInvitationInsert = Database['public']['Tables']['staff_invitations']['Insert']
export type StaffInvitationUpdate = Database['public']['Tables']['staff_invitations']['Update']

// Staff Shifts
export type StaffShift = Database['public']['Tables']['staff_shifts']['Row']
export type StaffShiftInsert = Database['public']['Tables']['staff_shifts']['Insert']
export type StaffShiftUpdate = Database['public']['Tables']['staff_shifts']['Update']

// Stock Movements
export type StockMovement = Database['public']['Tables']['stock_movements']['Row']
export type StockMovementInsert = Database['public']['Tables']['stock_movements']['Insert']
export type StockMovementUpdate = Database['public']['Tables']['stock_movements']['Update']

// Subscription Payments
export type SubscriptionPayment = Database['public']['Tables']['subscription_payments']['Row']
export type SubscriptionPaymentInsert = Database['public']['Tables']['subscription_payments']['Insert']
export type SubscriptionPaymentUpdate = Database['public']['Tables']['subscription_payments']['Update']

// Subscription Plans
export type SubscriptionPlan = Database['public']['Tables']['subscription_plans']['Row']
export type SubscriptionPlanInsert = Database['public']['Tables']['subscription_plans']['Insert']
export type SubscriptionPlanUpdate = Database['public']['Tables']['subscription_plans']['Update']

// Subscriptions
export type Subscription = Database['public']['Tables']['subscriptions']['Row']
export type SubscriptionInsert = Database['public']['Tables']['subscriptions']['Insert']
export type SubscriptionUpdate = Database['public']['Tables']['subscriptions']['Update']

// Suppliers
export type Supplier = Database['public']['Tables']['suppliers']['Row']
export type SupplierInsert = Database['public']['Tables']['suppliers']['Insert']
export type SupplierUpdate = Database['public']['Tables']['suppliers']['Update']

// Support Tickets
export type SupportTicket = Database['public']['Tables']['support_tickets']['Row']
export type SupportTicketInsert = Database['public']['Tables']['support_tickets']['Insert']
export type SupportTicketUpdate = Database['public']['Tables']['support_tickets']['Update']

// Table Sessions
export type TableSession = Database['public']['Tables']['table_sessions']['Row']
export type TableSessionInsert = Database['public']['Tables']['table_sessions']['Insert']
export type TableSessionUpdate = Database['public']['Tables']['table_sessions']['Update']

// Tables
export type Table = Database['public']['Tables']['tables']['Row']
export type TableInsert = Database['public']['Tables']['tables']['Insert']
export type TableUpdate = Database['public']['Tables']['tables']['Update']

// Ticket Replies
export type TicketReply = Database['public']['Tables']['ticket_replies']['Row']
export type TicketReplyInsert = Database['public']['Tables']['ticket_replies']['Insert']
export type TicketReplyUpdate = Database['public']['Tables']['ticket_replies']['Update']

// Transactions
export type Transaction = Database['public']['Tables']['transactions']['Row']
export type TransactionInsert = Database['public']['Tables']['transactions']['Insert']
export type TransactionUpdate = Database['public']['Tables']['transactions']['Update']

// Trash
export type Trash = Database['public']['Tables']['trash']['Row']
export type TrashInsert = Database['public']['Tables']['trash']['Insert']
export type TrashUpdate = Database['public']['Tables']['trash']['Update']

// User Profiles
export type UserProfile = Database['public']['Tables']['user_profiles']['Row']
export type UserProfileInsert = Database['public']['Tables']['user_profiles']['Insert']
export type UserProfileUpdate = Database['public']['Tables']['user_profiles']['Update']

// Custom Types (not auto-generated)
export type TableStatus = 'available' | 'occupied' | 'reserved' | 'cleaning'
export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'served' | 'completed' | 'cancelled'
export type PaymentStatus = 'pending' | 'partial' | 'paid' | 'refunded'
export type ExpenseCategory = 'food' | 'utilities' | 'salaries' | 'rent' | 'marketing' | 'supplies' | 'maintenance' | 'other'
export type ExpenseStatus = 'pending' | 'approved' | 'rejected' | 'paid'
export type KOTStatus = 'pending' | 'acknowledged' | 'preparing' | 'completed' | 'served' | 'cancelled' | 'sent_to_kitchen'
export type PaymentMethodType = 'cash' | 'card' | 'qr' | 'wallet' | 'esewa' | 'khalti' | 'fonepay' | 'bank_transfer' | 'credit' | 'other'