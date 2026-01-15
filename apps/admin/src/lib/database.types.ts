import { Database } from '../types/supabase.types'

export type Row<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type Insert<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type Update<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']

export type Organization = Row<'organizations'>
export type Restaurant = Row<'restaurants'>
export type UserProfile = Row<'user_profiles'>
export type Staff = Row<'staff'>
export type Role = Row<'roles'>
export type OrganizationMember = Row<'organization_members'>
