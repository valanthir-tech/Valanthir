import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';

export interface ProductSummary {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon_url: string | null;
  is_active: boolean;
  created_at: string;
  // Aggregated data
  tenant_count: number;
  total_subscriptions: number;
  active_subscriptions: number;
  monthly_revenue: number;
}

export const useProducts = () => {
  const { data: products, isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'products'],
    queryFn: async (): Promise<ProductSummary[]> => {
      // Fetch all products
      const { data: productsData, error: productsError } = await supabase
        .from('products')
        .select('*')
        .order('sort_order', { ascending: true });

      if (productsError) throw productsError;

      // Fetch subscription plans for each product
      const { data: plans } = await supabase
        .from('subscription_plans')
        .select(`
          id,
          product_id,
          price_monthly
        `);

      // Fetch subscriptions
      const { data: subscriptions } = await supabase
        .from('subscriptions')
        .select(`
          id,
          plan_id,
          status,
          restaurant_id,
          billing_cycle
        `);

      // Aggregate data per product
      const productsWithStats = productsData.map(product => {
        const productPlans = plans?.filter(p => p.product_id === product.id) || [];
        const planIds = productPlans.map(p => p.id);
        const productSubscriptions = subscriptions?.filter(s => planIds.includes(s.plan_id)) || [];
        
        const activeSubscriptions = productSubscriptions.filter(s => s.status === 'active');
        const restaurantIds = new Set(productSubscriptions.map(s => s.restaurant_id));

        // Calculate approximate monthly revenue
        const monthlyRevenue = activeSubscriptions.reduce((sum, sub) => {
          const plan = productPlans.find(p => p.id === sub.plan_id);
          return sum + (plan?.price_monthly || 0);
        }, 0);

        return {
          ...product,
          tenant_count: restaurantIds.size,
          total_subscriptions: productSubscriptions.length,
          active_subscriptions: activeSubscriptions.length,
          monthly_revenue: monthlyRevenue
        };
      });

      return productsWithStats;
    },
  });

  return {
    products: products || [],
    isLoading,
    error,
    refetch,
  };
};
