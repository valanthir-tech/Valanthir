import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  is_super_admin: boolean;
  is_suspended: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
  // Restaurant ownership data
  restaurant?: {
    id: string;
    name: string;
    status: string;
  } | null;
  // Staff assignments
  staff_assignments?: Array<{
    id: string;
    restaurant_id: string;
    restaurant_name: string;
    role_name: string;
    status: string;
  }>;
}

export const useUsers = () => {
  const queryClient = useQueryClient();

  const { data: users, isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'users'],
    queryFn: async (): Promise<UserProfile[]> => {
      // Fetch all user profiles with their restaurants
      const { data:profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select(`
          id,
          email,
          full_name,
          phone,
          is_super_admin,
          created_at,
          updated_at
        `)
        .order('created_at', { ascending: false });

      if (profilesError) throw profilesError;

      // Fetch restaurant ownership
      const { data: restaurants } = await supabase
        .from('restaurants')
        .select('id, name, status, owner_id');

      // Fetch staff assignments
      const { data: staff } = await supabase
        .from('staff')
        .select(`
          id,
          user_id,
          restaurant_id,
          status,
          role:roles(name),
          restaurant:restaurants(name)
        `);

      // Combine the data
      const usersWithData = profilesData.map(profile => {
        const restaurant = restaurants?.find(r => r.owner_id === profile.id);
        const staffAssignments = staff
          ?.filter(s => s.user_id === profile.id)
          .map(s => ({
            id: s.id,
            restaurant_id: s.restaurant_id,
            restaurant_name: s.restaurant?.name || 'Unknown',
            role_name: s.role?.name || 'Unknown',
            status: s.status
          }));

        return {
          id: profile.id,
          email: profile.email || '',
          full_name: profile.full_name || profile.email?.split('@')[0] || 'Unknown User',
          phone: profile.phone,
          is_super_admin: profile.is_super_admin ?? false,
          is_suspended: false, // Not tracked in profiles table currently
          last_login_at: null, // Would need auth.users access
          created_at: profile.created_at || '',
          updated_at: profile.updated_at || '',
          restaurant: restaurant ? {
            id: restaurant.id,
            name: restaurant.name,
            status: restaurant.status
          } : null,
          staff_assignments: staffAssignments || []
        };
      });

      return usersWithData;
    },
  });

  const suspendUser = useMutation({
    mutationFn: async (userId: string) => {
      // TODO: Implement user suspension - requires RPC function or direct auth admin access
      console.warn('User suspension not yet implemented for user:', userId);
      throw new Error('User suspension not yet implemented');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
  });

  return {
    users: users || [],
    isLoading,
    error,
    refetch,
    suspendUser:suspendUser.mutateAsync,
  };
};
