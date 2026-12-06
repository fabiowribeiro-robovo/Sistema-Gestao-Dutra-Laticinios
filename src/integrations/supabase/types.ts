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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      customers: {
        Row: {
          address: string
          city: string
          created_at: string
          document: string
          email: string
          id: string
          name: string
          notes: string
          phone: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          city?: string
          created_at?: string
          document?: string
          email?: string
          id?: string
          name: string
          notes?: string
          phone?: string
          user_id?: string
        }
        Update: {
          address?: string
          city?: string
          created_at?: string
          document?: string
          email?: string
          id?: string
          name?: string
          notes?: string
          phone?: string
          user_id?: string
        }
        Relationships: []
      }
      employees: {
        Row: {
          active: boolean
          address: string
          admission_date: string | null
          bank_info: string
          birth_date: string | null
          cnh: string
          cpf: string
          created_at: string
          ctps: string
          department: string
          email: string
          emergency_contact: string
          id: string
          job_title: string
          name: string
          notes: string
          phone: string
          pis: string
          rg: string
          salary: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          address?: string
          admission_date?: string | null
          bank_info?: string
          birth_date?: string | null
          cnh?: string
          cpf?: string
          created_at?: string
          ctps?: string
          department?: string
          email?: string
          emergency_contact?: string
          id?: string
          job_title?: string
          name: string
          notes?: string
          phone?: string
          pis?: string
          rg?: string
          salary?: number
          user_id?: string
        }
        Update: {
          active?: boolean
          address?: string
          admission_date?: string | null
          bank_info?: string
          birth_date?: string | null
          cnh?: string
          cpf?: string
          created_at?: string
          ctps?: string
          department?: string
          email?: string
          emergency_contact?: string
          id?: string
          job_title?: string
          name?: string
          notes?: string
          phone?: string
          pis?: string
          rg?: string
          salary?: number
          user_id?: string
        }
        Relationships: []
      }
      financial_entries: {
        Row: {
          amount: number
          category: string
          created_at: string
          customer_id: string | null
          description: string
          due_date: string
          id: string
          kind: string
          notes: string
          paid_at: string | null
          sale_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          category?: string
          created_at?: string
          customer_id?: string | null
          description: string
          due_date?: string
          id?: string
          kind: string
          notes?: string
          paid_at?: string | null
          sale_id?: string | null
          user_id?: string
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          customer_id?: string | null
          description?: string
          due_date?: string
          id?: string
          kind?: string
          notes?: string
          paid_at?: string | null
          sale_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "financial_entries_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_entries_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category: string
          cost: number
          created_at: string
          id: string
          min_stock: number
          name: string
          price: number
          stock_qty: number
          unit: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          cost?: number
          created_at?: string
          id?: string
          min_stock?: number
          name: string
          price?: number
          stock_qty?: number
          unit?: string
          user_id?: string
        }
        Update: {
          category?: string
          cost?: number
          created_at?: string
          id?: string
          min_stock?: number
          name?: string
          price?: number
          stock_qty?: number
          unit?: string
          user_id?: string
        }
        Relationships: []
      }
      sales: {
        Row: {
          created_at: string
          customer_id: string | null
          due_date: string | null
          id: string
          notes: string
          paid: boolean
          product_id: string | null
          product_name: string
          quantity: number
          sale_date: string
          total: number | null
          unit_price: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id?: string | null
          due_date?: string | null
          id?: string
          notes?: string
          paid?: boolean
          product_id?: string | null
          product_name?: string
          quantity: number
          sale_date?: string
          total?: never
          unit_price: number
          user_id?: string
        }
        Update: {
          created_at?: string
          customer_id?: string | null
          due_date?: string | null
          id?: string
          notes?: string
          paid?: boolean
          product_id?: string | null
          product_name?: string
          quantity?: number
          sale_date?: string
          total?: never
          unit_price?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sales_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_movements: {
        Row: {
          created_at: string
          id: string
          kind: string
          moved_at: string
          note: string
          product_id: string
          quantity: number
          sale_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind: string
          moved_at?: string
          note?: string
          product_id: string
          quantity: number
          sale_id?: string | null
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          moved_at?: string
          note?: string
          product_id?: string
          quantity?: number
          sale_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
        ]
      }
      trips: {
        Row: {
          created_at: string
          destination: string
          employee_id: string | null
          fuel_cost: number
          id: string
          km_end: number | null
          km_start: number | null
          notes: string
          origin: string
          other_costs: number
          trip_date: string
          user_id: string
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          destination?: string
          employee_id?: string | null
          fuel_cost?: number
          id?: string
          km_end?: number | null
          km_start?: number | null
          notes?: string
          origin?: string
          other_costs?: number
          trip_date?: string
          user_id?: string
          vehicle_id: string
        }
        Update: {
          created_at?: string
          destination?: string
          employee_id?: string | null
          fuel_cost?: number
          id?: string
          km_end?: number | null
          km_start?: number | null
          notes?: string
          origin?: string
          other_costs?: number
          trip_date?: string
          user_id?: string
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trips_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trips_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicles: {
        Row: {
          active: boolean
          brand: string
          created_at: string
          current_km: number
          id: string
          insurance_due: string | null
          licensing_due: string | null
          model: string
          notes: string
          plate: string
          renavam: string
          user_id: string
          vehicle_type: string
          year: number | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          brand?: string
          created_at?: string
          current_km?: number
          id?: string
          insurance_due?: string | null
          licensing_due?: string | null
          model?: string
          notes?: string
          plate: string
          renavam?: string
          user_id?: string
          vehicle_type?: string
          year?: number | null
        }
        Update: {
          active?: boolean
          brand?: string
          created_at?: string
          current_km?: number
          id?: string
          insurance_due?: string | null
          licensing_due?: string | null
          model?: string
          notes?: string
          plate?: string
          renavam?: string
          user_id?: string
          vehicle_type?: string
          year?: number | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
