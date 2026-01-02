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
            foreignKeyName: "admin_audit_logs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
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
            foreignKeyName: "audit_logs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_logs_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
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
            foreignKeyName: "export_logs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "export_logs_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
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
            foreignKeyName: "invoices_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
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
          message: string
          priority: string
          read_at: string | null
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
          message: string
          priority?: string
          read_at?: string | null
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
          message?: string
          priority?: string
          read_at?: string | null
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
        ]
      }
      order_items: {
        Row: {
          addons: Json | null
          addons_total: number | null
          created_at: string
          delivered_at: string | null
          delivered_by: string | null
          id: string
          item_name: string
          kot_id: string | null
          menu_item_id: string
          notes: string | null
          order_id: string
          picked_up_at: string | null
          picked_up_by: string | null
          quantity: number
          ready_at: string | null
          sent_to_kitchen_at: string | null
          served_at: string | null
          status: string
          total_price: number
          unit_price: number
          updated_at: string
        }
        Insert: {
          addons?: Json | null
          addons_total?: number | null
          created_at?: string
          delivered_at?: string | null
          delivered_by?: string | null
          id?: string
          item_name: string
          kot_id?: string | null
          menu_item_id: string
          notes?: string | null
          order_id: string
          picked_up_at?: string | null
          picked_up_by?: string | null
          quantity?: number
          ready_at?: string | null
          sent_to_kitchen_at?: string | null
          served_at?: string | null
          status?: string
          total_price: number
          unit_price: number
          updated_at?: string
        }
        Update: {
          addons?: Json | null
          addons_total?: number | null
          created_at?: string
          delivered_at?: string | null
          delivered_by?: string | null
          id?: string
          item_name?: string
          kot_id?: string | null
          menu_item_id?: string
          notes?: string | null
          order_id?: string
          picked_up_at?: string | null
          picked_up_by?: string | null
          quantity?: number
          ready_at?: string | null
          sent_to_kitchen_at?: string | null
          served_at?: string | null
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
      order_delivery_tracking: {
        Row: {
          created_at: string
          delivered_at: string | null
          delivered_by: string | null
          delivery_time_seconds: number | null
          id: string
          order_id: string
          picked_up_at: string | null
          picked_up_by: string | null
          released_at: string | null
          released_by: string | null
          release_reason: string | null
          restaurant_id: string
          status: string
          updated_at: string
          wait_time_seconds: number | null
        }
        Insert: {
          created_at?: string
          delivered_at?: string | null
          delivered_by?: string | null
          delivery_time_seconds?: number | null
          id?: string
          order_id: string
          picked_up_at?: string | null
          picked_up_by?: string | null
          released_at?: string | null
          released_by?: string | null
          release_reason?: string | null
          restaurant_id: string
          status: string
          updated_at?: string
          wait_time_seconds?: number | null
        }
        Update: {
          created_at?: string
          delivered_at?: string | null
          delivered_by?: string | null
          delivery_time_seconds?: number | null
          id?: string
          order_id?: string
          picked_up_at?: string | null
          picked_up_by?: string | null
          released_at?: string | null
          released_by?: string | null
          release_reason?: string | null
          restaurant_id?: string
          status?: string
          updated_at?: string
          wait_time_seconds?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "order_delivery_tracking_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_delivery_tracking_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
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
            foreignKeyName: "order_delivery_tracking_delivered_by_fkey"
            columns: ["delivered_by"]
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
          staff_id: string | null
          status: string
          subtotal: number
          table_id: string | null
          tax_amount: number
          total_amount: number
          updated_at: string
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
          staff_id?: string | null
          status?: string
          subtotal?: number
          table_id?: string | null
          tax_amount?: number
          total_amount?: number
          updated_at?: string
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
          staff_id?: string | null
          status?: string
          subtotal?: number
          table_id?: string | null
          tax_amount?: number
          total_amount?: number
          updated_at?: string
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
        ]
      }
      organization_members: {
        Row: {
          accepted_at: string | null
          created_at: string
          id: string
          invited_at: string | null
          invited_by: string | null
          is_active: boolean
          organization_id: string
          role: string
          updated_at: string
          user_id: string
        }
        Insert: {
          accepted_at?: string | null
          created_at?: string
          id?: string
          invited_at?: string | null
          invited_by?: string | null
          is_active?: boolean
          organization_id: string
          role?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          id?: string
          invited_at?: string | null
          invited_by?: string | null
          is_active?: boolean
          organization_id?: string
          role?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_members_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          address: string | null
          city: string | null
          country: string | null
          created_at: string
          email: string | null
          id: string
          name: string
          owner_id: string
          pan_number: string | null
          phone: string | null
          registration_number: string | null
          settings: Json
          slug: string
          status: string
          updated_at: string
        }
        Insert: {
          address?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name: string
          owner_id: string
          pan_number?: string | null
          phone?: string | null
          registration_number?: string | null
          settings?: Json
          slug: string
          status?: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          owner_id?: string
          pan_number?: string | null
          phone?: string | null
          registration_number?: string | null
          settings?: Json
          slug?: string
          status?: string
          updated_at?: string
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
          created_at: string
          description: string | null
          id: number
          is_public: boolean
          key: string
          updated_at: string
          updated_by: string | null
          value: Json
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: never
          is_public?: boolean
          key: string
          updated_at?: string
          updated_by?: string | null
          value: Json
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: never
          is_public?: boolean
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: Json
        }
        Relationships: []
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
        Relationships: []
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
      reservations: {
        Row: {
          completed_at: string | null
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string
          customer_id: string | null
          duration_minutes: number | null
          guest_email: string | null
          guest_name: string | null
          guest_phone: string | null
          id: string
          notes: string | null
          party_size: number
          reservation_date: string
          reservation_time: string
          restaurant_id: string
          seated_at: string | null
          special_requests: string | null
          status: string
          table_id: string | null
          updated_at: string
        }
        Insert: {
          completed_at?: string | null
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          customer_id?: string | null
          duration_minutes?: number | null
          guest_email?: string | null
          guest_name?: string | null
          guest_phone?: string | null
          id?: string
          notes?: string | null
          party_size: number
          reservation_date: string
          reservation_time: string
          restaurant_id: string
          seated_at?: string | null
          special_requests?: string | null
          status?: string
          table_id?: string | null
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          customer_id?: string | null
          duration_minutes?: number | null
          guest_email?: string | null
          guest_name?: string | null
          guest_phone?: string | null
          id?: string
          notes?: string | null
          party_size?: number
          reservation_date?: string
          reservation_time?: string
          restaurant_id?: string
          seated_at?: string | null
          special_requests?: string | null
          status?: string
          table_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reservations_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "tables"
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
          organization_id: string | null
          owner_id: string | null
          pan_number: string | null
          phone: string | null
          settings: Json
          slug: string
          status: string
          tax_rate: number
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
          organization_id?: string | null
          owner_id?: string | null
          pan_number?: string | null
          phone?: string | null
          settings?: Json
          slug: string
          status?: string
          tax_rate?: number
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
          organization_id?: string | null
          owner_id?: string | null
          pan_number?: string | null
          phone?: string | null
          settings?: Json
          slug?: string
          status?: string
          tax_rate?: number
          theme_color?: string | null
          timezone?: string
          updated_at?: string
          vat_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "restaurants_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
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
            foreignKeyName: "retention_queue_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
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
          emergency_contact: string | null
          employment_type: string | null
          hourly_rate: number | null
          id: string
          joined_at: string
          phone: string | null
          pin_code: string | null
          pin_hash: string | null
          permission_overrides: Json | null
          restaurant_id: string
          role_id: string
          status: string
          terminated_at: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          department?: string | null
          display_name?: string | null
          email?: string | null
          emergency_contact?: string | null
          employment_type?: string | null
          hourly_rate?: number | null
          id?: string
          joined_at?: string
          phone?: string | null
          pin_code?: string | null
          pin_hash?: string | null
          permission_overrides?: Json | null
          restaurant_id: string
          role_id: string
          status?: string
          terminated_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          department?: string | null
          display_name?: string | null
          email?: string | null
          emergency_contact?: string | null
          employment_type?: string | null
          hourly_rate?: number | null
          id?: string
          joined_at?: string
          phone?: string | null
          pin_code?: string | null
          pin_hash?: string | null
          permission_overrides?: Json | null
          restaurant_id?: string
          role_id?: string
          status?: string
          terminated_at?: string | null
          updated_at?: string
          user_id?: string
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
            foreignKeyName: "staff_invitations_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "staff"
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
      subscription_plans: {
        Row: {
          api_access: boolean
          created_at: string
          currency: string
          custom_branding: boolean
          data_retention_days: number
          description: string | null
          display_name: string
          export_formats: string[]
          id: number
          is_active: boolean
          max_menu_items: number
          max_orders_per_month: number
          max_restaurants: number
          max_staff_per_restaurant: number
          multi_restaurant_staff: boolean
          name: string
          offline_mode: string
          price_monthly: number
          price_yearly: number
          priority_support: boolean
          product_id: string | null
          sort_order: number
          updated_at: string
        }
        Insert: {
          api_access?: boolean
          created_at?: string
          currency?: string
          custom_branding?: boolean
          data_retention_days?: number
          description?: string | null
          display_name: string
          export_formats?: string[]
          id?: never
          is_active?: boolean
          max_menu_items?: number
          max_orders_per_month?: number
          max_restaurants?: number
          max_staff_per_restaurant?: number
          multi_restaurant_staff?: boolean
          name: string
          offline_mode?: string
          price_monthly?: number
          price_yearly?: number
          priority_support?: boolean
          product_id?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          api_access?: boolean
          created_at?: string
          currency?: string
          custom_branding?: boolean
          data_retention_days?: number
          description?: string | null
          display_name?: string
          export_formats?: string[]
          id?: never
          is_active?: boolean
          max_menu_items?: number
          max_orders_per_month?: number
          max_restaurants?: number
          max_staff_per_restaurant?: number
          multi_restaurant_staff?: boolean
          name?: string
          offline_mode?: string
          price_monthly?: number
          price_yearly?: number
          priority_support?: boolean
          product_id?: string | null
          sort_order?: number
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
          auto_renew: boolean
          billing_cycle: string
          cancel_at_period_end: boolean
          cancellation_reason: string | null
          cancelled_at: string | null
          created_at: string
          current_month_orders: number
          current_period_end: string
          current_period_start: string
          id: string
          organization_id: string
          payment_method: string | null
          plan_id: number
          product_id: string | null
          status: string
          trial_ends_at: string | null
          updated_at: string
          usage_reset_at: string
        }
        Insert: {
          auto_renew?: boolean
          billing_cycle?: string
          cancel_at_period_end?: boolean
          cancellation_reason?: string | null
          cancelled_at?: string | null
          created_at?: string
          current_month_orders?: number
          current_period_end: string
          current_period_start?: string
          id?: string
          organization_id: string
          payment_method?: string | null
          plan_id: number
          product_id?: string | null
          status?: string
          trial_ends_at?: string | null
          updated_at?: string
          usage_reset_at?: string
        }
        Update: {
          auto_renew?: boolean
          billing_cycle?: string
          cancel_at_period_end?: boolean
          cancellation_reason?: string | null
          cancelled_at?: string | null
          created_at?: string
          current_month_orders?: number
          current_period_end?: string
          current_period_start?: string
          id?: string
          organization_id?: string
          payment_method?: string | null
          plan_id?: number
          product_id?: string | null
          status?: string
          trial_ends_at?: string | null
          updated_at?: string
          usage_reset_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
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
          admin_response: string | null
          attachments: Json | null
          category: string
          closed_at: string | null
          created_at: string | null
          description: string
          id: string
          priority: string | null
          resolved_at: string | null
          responded_at: string | null
          responded_by: string | null
          restaurant_id: string
          status: string | null
          subject: string
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          admin_response?: string | null
          attachments?: Json | null
          category: string
          closed_at?: string | null
          created_at?: string | null
          description: string
          id?: string
          priority?: string | null
          resolved_at?: string | null
          responded_at?: string | null
          responded_by?: string | null
          restaurant_id: string
          status?: string | null
          subject: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          admin_response?: string | null
          attachments?: Json | null
          category?: string
          closed_at?: string | null
          created_at?: string | null
          description?: string
          id?: string
          priority?: string | null
          resolved_at?: string | null
          responded_at?: string | null
          responded_by?: string | null
          restaurant_id?: string
          status?: string | null
          subject?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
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
      tables: {
        Row: {
          capacity: number
          created_at: string
          id: string
          is_active: boolean
          name: string | null
          position_x: number | null
          position_y: number | null
          qr_code_token: string | null
          qr_code_url: string | null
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
          position_x?: number | null
          position_y?: number | null
          qr_code_token?: string | null
          qr_code_url?: string | null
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
          position_x?: number | null
          position_y?: number | null
          qr_code_token?: string | null
          qr_code_url?: string | null
          restaurant_id?: string
          shape?: string | null
          space_id?: string | null
          status?: string
          table_number?: number
          updated_at?: string
        }
        Relationships: [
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
      transactions: {
        Row: {
          amount: number
          category: string | null
          created_at: string
          description: string | null
          expense_id: string | null
          id: string
          order_id: string | null
          payment_id: string | null
          recorded_by: string | null
          restaurant_id: string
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
          order_id?: string | null
          payment_id?: string | null
          recorded_by?: string | null
          restaurant_id: string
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
          order_id?: string | null
          payment_id?: string | null
          recorded_by?: string | null
          restaurant_id?: string
          tax_amount?: number | null
          transaction_date?: string
          type?: string
        }
        Relationships: [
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
          language?: string
          metadata?: Json
          phone?: string | null
          phone_verified_at?: string | null
          timezone?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      check_plan_limit: {
        Args: { p_limit_type: string; p_organization_id: string }
        Returns: boolean
      }
      delete_expired_trash: { Args: never; Returns: undefined }
      expire_old_invitations: { Args: never; Returns: undefined }
      get_auth_user_organizations: { Args: never; Returns: string[] }
      get_restaurant_id_for_resource: {
        Args: { resource_restaurant_id: string }
        Returns: string
      }
      has_restaurant_access: {
        Args: { p_restaurant_id: string }
        Returns: boolean
      }
      hash_pin: { Args: { pin: string }; Returns: string }
      is_restaurant_staff: {
        Args: { p_restaurant_id: string }
        Returns: boolean
      }
      is_super_admin: { Args: never; Returns: boolean }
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
      set_staff_pin: {
        Args: { new_pin: string; staff_id: string }
        Returns: boolean
      }
      slugify: { Args: { value: string }; Returns: string }
      user_organizations: { Args: never; Returns: string[] }
      user_profile: { Args: never; Returns: string }
      user_restaurants: { Args: never; Returns: string[] }
      verify_pin: { Args: { pin: string; staff_id: string }; Returns: boolean }
      accept_staff_invitation: {
        Args: {
          p_token: string
          p_display_name: string
          p_phone?: string | null
          p_pin?: string | null
        }
        Returns: string
      }
      // Staff Portal RPC Functions
      staff_login: {
        Args: {
          p_email: string
          p_pin: string
          p_ip_address?: string
        }
        Returns: Json
      }
      get_staff_permissions: {
        Args: { p_staff_id: string }
        Returns: Json
      }
      get_staff_session: {
        Args: { p_staff_id: string }
        Returns: Json
      }
      get_staff_restaurant: {
        Args: { p_staff_id: string }
        Returns: Json
      }
      get_staff_orders: {
        Args: { p_staff_id: string }
        Returns: Json
      }
      get_staff_tables: {
        Args: { p_staff_id: string }
        Returns: Json
      }
      get_staff_spaces: {
        Args: { p_staff_id: string }
        Returns: Json
      }
      get_staff_kots: {
        Args: { p_staff_id: string }
        Returns: Json
      }
      get_staff_menu_items: {
        Args: { p_staff_id: string }
        Returns: Json
      }
      get_staff_menu_categories: {
        Args: { p_staff_id: string }
        Returns: Json
      }
      get_staff_customers: {
        Args: { p_staff_id: string }
        Returns: Json
      }
      get_staff_order_items: {
        Args: { p_staff_id: string }
        Returns: {
          id: string
          order_id: string
          kot_id: string | null
          menu_item_id: string | null
          item_name: string
          quantity: number
          unit_price: number
          total_price: number
          status: string
          addons: Json | null
          addons_total: number
          notes: string | null
          serve_status: string | null
          served_qty: number
          created_at: string
        }[]
      }
      staff_serve_order_item: {
        Args: { 
          p_staff_id: string
          p_item_id: string
          p_serve_qty: number
        }
        Returns: boolean
      }
      staff_update_kot_status: {
        Args: { 
          p_staff_id: string
          p_kot_id: string
          p_status: string
          p_completed_by?: string
        }
        Returns: boolean
      }
      get_staff_kot_with_items: {
        Args: { 
          p_staff_id: string
          p_kot_id: string
        }
        Returns: {
          id: string
          kot_number: string
          order_id: string
          status: string
          item_id: string | null
          item_name: string | null
          quantity: number | null
          served_qty: number | null
          serve_status: string | null
          item_status: string | null
        }[]
      }
      get_staff_order_with_items: {
        Args: { 
          p_staff_id: string
          p_order_id: string
        }
        Returns: {
          order_id: string
          order_number: string
          order_status: string
          item_id: string | null
          item_name: string | null
          quantity: number | null
          served_qty: number | null
          serve_status: string | null
          item_status: string | null
        }[]
      }
      cancel_order: {
        Args: {
          p_order_id: string
          p_cancel_reason: string
          p_cancelled_by?: string
        }
        Returns: Json
      }
      create_order: {
        Args: {
          p_restaurant_id: string
          p_table_id?: string
          p_order_type: string
          p_items: Json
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
          p_amount: number
          p_payment_method: string
          p_staff_id?: string
          p_tip_amount?: number
          p_notes?: string
        }
        Returns: Json
      }
      start_table_session: {
        Args: {
          p_restaurant_id: string
          p_table_id: string
          p_party_size: number
          p_waiter_id?: string
          p_notes?: string
        }
        Returns: Json
      }
      close_table_session: {
        Args: {
          p_session_id: string
          p_staff_id?: string
        }
        Returns: Json
      }
      get_active_session_for_table: {
        Args: {
          p_table_id: string
        }
        Returns: string
      }
      generate_order_number: {
        Args: {
          p_restaurant_id: string
        }
        Returns: string
      }
      complete_staff_signup: {
        Args: {
          p_token: string
          p_email: string
          p_pin: string
          p_display_name?: string
        }
        Returns: Json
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

// Type aliases for backwards compatibility
export type MenuItem = Database['public']['Tables']['menu_items']['Row']
export type MenuCategory = Database['public']['Tables']['menu_categories']['Row']
export type Order = Database['public']['Tables']['orders']['Row']
export type OrderItem = Database['public']['Tables']['order_items']['Row']
export type OrderDeliveryTracking = Database['public']['Tables']['order_delivery_tracking']['Row']
export type Customer = Database['public']['Tables']['customers']['Row']
export type Table = Database['public']['Tables']['tables']['Row']
export type Staff = Database['public']['Tables']['staff']['Row']
export type Restaurant = Database['public']['Tables']['restaurants']['Row']
export type KOT = Database['public']['Tables']['kot']['Row']
export type Payment = Database['public']['Tables']['payments']['Row']
export type Transaction = Database['public']['Tables']['transactions']['Row']
export type InventoryItem = Database['public']['Tables']['inventory_items']['Row']
export type Supplier = Database['public']['Tables']['suppliers']['Row']
export type Expense = Database['public']['Tables']['expenses']['Row']
export type Department = Database['public']['Tables']['departments']['Row']
export type Role = Database['public']['Tables']['roles']['Row']
export type Space = Database['public']['Tables']['spaces']['Row']
export type Notification = Database['public']['Tables']['notifications']['Row']
export type UserProfile = Database['public']['Tables']['user_profiles']['Row']
export type Organization = Database['public']['Tables']['organizations']['Row']
export type PurchaseOrder = Database['public']['Tables']['purchase_orders']['Row']
export type MenuAddon = Database['public']['Tables']['menu_addons']['Row']
export type Reservation = Database['public']['Tables']['reservations']['Row']

// Insert types
export type MenuItemInsert = Database['public']['Tables']['menu_items']['Insert']
export type MenuCategoryInsert = Database['public']['Tables']['menu_categories']['Insert']
export type MenuAddonInsert = Database['public']['Tables']['menu_addons']['Insert']
export type OrderInsert = Database['public']['Tables']['orders']['Insert']
export type StaffInsert = Database['public']['Tables']['staff']['Insert']
export type SpaceInsert = Database['public']['Tables']['spaces']['Insert']
export type KOTInsert = Database['public']['Tables']['kot']['Insert']
export type TableInsert = Database['public']['Tables']['tables']['Insert']

// Update types
export type MenuItemUpdate = Database['public']['Tables']['menu_items']['Update']
export type MenuCategoryUpdate = Database['public']['Tables']['menu_categories']['Update']
export type MenuAddonUpdate = Database['public']['Tables']['menu_addons']['Update']
export type OrderUpdate = Database['public']['Tables']['orders']['Update']
export type StaffUpdate = Database['public']['Tables']['staff']['Update']
export type SpaceUpdate = Database['public']['Tables']['spaces']['Update']
export type KOTUpdate = Database['public']['Tables']['kot']['Update']
export type TableUpdate = Database['public']['Tables']['tables']['Update']
export type RestaurantUpdate = Database['public']['Tables']['restaurants']['Update']

// Status types (string enums from database)
export type OrderStatus = Order['status']
export type PaymentStatus = Payment['status']
export type TableStatus = Table['status']
export type ReservationStatus = Database['public']['Tables']['reservations']['Row']['status']
export type PaymentMethod = Payment['payment_method']
export type ExpenseCategory = Expense['category']
export type ExpenseStatus = Expense['status']
export type KOTStatus = KOT['status']
