export interface Database {
  public: {
    Tables: {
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
          relative_id: string | null
          amount: number
          created_at: string
        }
        Insert: {
          id?: string
          deceased_id: string
          relative_id?: string | null
          amount: number
          created_at?: string
        }
        Update: {
          id?: string
          deceased_id?: string
          relative_id?: string | null
          amount?: number
          created_at?: string
        }
      }
      spends: {
        Row: {
          id: string
          deceased_id: string
          relative_id: string | null
          amount: number
          created_at: string
        }
        Insert: {
          id?: string
          deceased_id: string
          relative_id?: string | null
          amount: number
          created_at?: string
        }
        Update: {
          id?: string
          deceased_id?: string
          relative_id?: string | null
          amount?: number
          created_at?: string
        }
      }
    }
  }
}

export type Deceased = Database['public']['Tables']['deceased']['Row']
export type Relative = Database['public']['Tables']['relatives']['Row']
export type Donation = Database['public']['Tables']['donations']['Row']
export type Spend = Database['public']['Tables']['spends']['Row']

