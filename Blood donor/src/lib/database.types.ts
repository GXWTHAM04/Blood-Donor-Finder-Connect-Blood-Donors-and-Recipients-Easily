export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      donors: {
        Row: {
          id: string
          name: string
          blood_group: string
          district: string
          mobile: string
          whatsapp: string | null
          description: string | null
          created_at: string
          is_active: boolean
          donor_key: string
        }
        Insert: {
          id?: string
          name: string
          blood_group: string
          district: string
          mobile: string
          whatsapp?: string | null
          description?: string | null
          created_at?: string
          is_active?: boolean
          donor_key?: string
        }
        Update: {
          id?: string
          name?: string
          blood_group?: string
          district?: string
          mobile?: string
          whatsapp?: string | null
          description?: string | null
          created_at?: string
          is_active?: boolean
          donor_key?: string
        }
      }
    }
  }
}
