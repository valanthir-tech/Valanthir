import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';

export interface AdminStaffMember {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  is_super_admin: boolean;
  is_suspended: boolean;
  created_at: string;
  // Admin-specific metadata
  assigned_roles?: string[];
  last_login_at?: string;
}

export const useAdminStaff = () => {
  const { data: staff, isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'staff'],
    queryFn: async (): Promise<AdminStaffMember[]> => {
      // Fetch all super admin users from profiles table
      const { data, error: queryError } = await supabase
        .from('profiles')
        .select(`
          id,
          email,
          full_name,
          phone,
          is_super_admin,
          created_at
        `)
        .eq('is_super_admin', true)
        .order('created_at', { ascending: false });

      if (queryError) throw queryError;

      return (data || []).map(profile => ({
        id: profile.id,
        email: profile.email || '',
        full_name: profile.full_name || profile.email?.split('@')[0] || 'Admin User',
        phone: profile.phone,
        is_super_admin: profile.is_super_admin ?? true,
        is_suspended: false, // Not tracked in profiles table
        created_at: profile.created_at || '',
        assigned_roles: ['Super Admin'],
        last_login_at: undefined
      }));
    },
  });

  return {
    staff: staff || [],
    isLoading,
    error,
    refetch,
  };
};
