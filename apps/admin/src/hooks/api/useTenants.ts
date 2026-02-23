import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';

export interface Tenant {
  id: string;
  name: string;
  owner_name: string | null;
  owner_email: string | null;
  status: string;
  subscription_status: string;
  plan_name: string | null;
  staff_count: number;
  created_at: string;
  staff?: Array<{
    id: string;
    full_name: string | null;
    email: string;
    role_name: string;
  }>;
}

export const useTenants = () => {
  const { data: tenants, isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'tenants'],
    queryFn: async (): Promise<Tenant[]> => {
      // Fetch all restaurants (tenants)
      const { data: restaurants, error: restaurantsError } = await supabase
        .from('restaurants')
        .select(`
          id,
          name,
          status,
          owner_id,
          created_at
        `)
        .order('created_at', { ascending: false });

      if (restaurantsError) throw restaurantsError;

      // Fetch owner profiles
      const ownerIds = restaurants.map(r => r.owner_id).filter(Boolean);
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .in('id', ownerIds);

      // Fetch subscriptions
      const restaurantIds = restaurants.map(r => r.id);
      const { data: subscriptions } = await supabase
        .from('subscriptions')
        .select(`
          id,
          restaurant_id,
          status,
          plan_id,
          plan:subscription_plans(name)
        `)
        .in('restaurant_id', restaurantIds);

      // Fetch staff counts
      const { data: staffCounts } = await supabase
        .from('staff')
        .select('restaurant_id')
        .in('restaurant_id', restaurantIds);

      // Calculate staff count per restaurant
      const staffCountMap = new Map<string, number>();
      staffCounts?.forEach(s => {
        const count = staffCountMap.get(s.restaurant_id) || 0;
        staffCountMap.set(s.restaurant_id, count + 1);
      });

      // Combine all data
      const tenantsWithData: Tenant[] = restaurants.map(restaurant => {
        const owner = profiles?.find(p => p.id === restaurant.owner_id);
        const subscription = subscriptions?.find(s => s.restaurant_id === restaurant.id);

        return {
          id: restaurant.id,
          name: restaurant.name,
          owner_name: owner?.full_name || null,
          owner_email: owner?.email || null,
          status: restaurant.status,
          subscription_status: subscription?.status || 'none',
          plan_name: (subscription?.plan as any)?.name || null,
          staff_count: (staffCountMap.get(restaurant.id) || 0) + 1, // +1 for owner
          created_at: restaurant.created_at
        };
      });

      return tenantsWithData;
    },
  });

  return {
    tenants: tenants || [],
    isLoading,
    error,
    refetch,
  };
};
