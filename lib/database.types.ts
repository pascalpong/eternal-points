export interface Database {
  public: {
    Tables: {
      families: {
        Row: {
          id: string
          name: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          created_at?: string
        }
      }
      family_members: {
        Row: {
          id: string
          family_id: string
          deceased_id: string
          created_at: string
        }
        Insert: {
          id?: string
          family_id: string
          deceased_id: string
          created_at?: string
        }
        Update: {
          id?: string
          family_id?: string
          deceased_id?: string
          created_at?: string
        }
      }
      deceased: {
        Row: {
          id: string
          name: string
          display_name: string | null
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          display_name?: string | null
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          display_name?: string | null
          notes?: string | null
          created_at?: string
        }
      }
      relatives: {
        Row: {
          id: string
          name: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          created_at?: string
        }
      }
      donations: {
        Row: {
          id: string
          deceased_id: string
          family_id: string | null
          relative_id: string | null
          amount: number
          created_at: string
        }
        Insert: {
          id?: string
          deceased_id: string
          family_id?: string | null
          relative_id?: string | null
          amount: number
          created_at?: string
        }
        Update: {
          id?: string
          deceased_id?: string
          family_id?: string | null
          relative_id?: string | null
          amount?: number
          created_at?: string
        }
      }
      spends: {
        Row: {
          id: string
          deceased_id: string | null
          family_id: string | null
          relative_id: string | null
          amount: number
          created_at: string
        }
        Insert: {
          id?: string
          deceased_id?: string | null
          family_id?: string | null
          relative_id?: string | null
          amount: number
          created_at?: string
        }
        Update: {
          id?: string
          deceased_id?: string | null
          family_id?: string | null
          relative_id?: string | null
          amount?: number
          created_at?: string
        }
      }
    }
  }
}

export type Family = Database['public']['Tables']['families']['Row']
export type FamilyMember = Database['public']['Tables']['family_members']['Row']
export type Deceased = Database['public']['Tables']['deceased']['Row']
export type Relative = Database['public']['Tables']['relatives']['Row']
export type Donation = Database['public']['Tables']['donations']['Row']
export type Spend = Database['public']['Tables']['spends']['Row']
