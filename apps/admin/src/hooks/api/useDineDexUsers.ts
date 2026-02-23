import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';

export interface DineDexUser {
  id: string;
  user_id: string;
  email: string | null;
  display_name: string | null;
  phone: string | null;
  restaurant_id: string;
  restaurant_name: string;
  role_name: string;
  status: string;
  joined_at: string;
  last_login_at: string | null;
}

export const useDineDexUsers = () => {
  const { data: users, isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'dinedex-users'],
    queryFn: async (): Promise<DineDexUser[]> => {
      // Fetch all staff across all restaurants
      const { data, error: queryError } = await supabase
        .from('staff')
        .select(`
          id,
          user_id,
          display_name,
          email,
          phone,
          restaurant_id,
          status,
          joined_at,
          last_login_at,
          restaurant:restaurants(name),
          role:roles(name),
          user:user_profiles(id)
        `)
        .order('joined_at', { ascending: false });

      if (queryError) throw queryError;

      return data.map(staff => ({
        id: staff.id,
        user_id: staff.user_id || '',
        email: staff.email,
        display_name: staff.display_name || staff.email?.split('@')[0] || 'Unknown',
        phone: staff.phone,
        restaurant_id: staff.restaurant_id,
        restaurant_name: staff.restaurant?.name || 'Unknown Restaurant',
        role_name: staff.role?.name || 'Unknown Role',
        status: staff.status,
        joined_at: staff.joined_at,
        last_login_at: staff.last_login_at
      }));
    },
  });

  return {
    users: users || [],
    isLoading,
    error,
    refetch,
  };
};
