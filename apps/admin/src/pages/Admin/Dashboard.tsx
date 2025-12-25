import { useMemo, useState } from 'react';
import { 
  BarChart3, 
  Building2, 
  CreditCard, 
  DollarSign, 
  Users,
  Activity,
  AlertCircle,
  Loader2,
  RefreshCw
} from 'lucide-react';
import SuperAdminSidebar from '@/components/SuperAdminSidebar';
import AdminBottomNav from '@/components/AdminBottomNav';
import { 
  useSuperAdminStats, 
  useTenants, 
  useSubscriptions, 
  useRevenueData, 
  useRecentActivity 
} from '@/hooks/api/useSuperAdminDashboard';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'revenue' | 'tenants' | 'activity'>('overview');

  // Fetch real data from Supabase
  const { 
    data: stats, 
    isLoading: statsLoading, 
    error: statsError,
    refetch: refetchStats 
  } = useSuperAdminStats();

  const { 
    data: tenants, 
    isLoading: tenantsLoading, 
    error: tenantsError,
    refetch: refetchTenants 
  } = useTenants();

  const { 
    data: subscriptions, 
    isLoading: subscriptionsLoading,
    refetch: refetchSubscriptions 
  } = useSubscriptions();

  const { 
    data: revenueData, 
    isLoading: revenueLoading,
    refetch: refetchRevenue 
  } = useRevenueData();

  const { 
    data: activities, 
    isLoading: activitiesLoading,
    refetch: refetchActivities 
  } = useRecentActivity(10);

  // Calculate derived stats
  const calculatedStats = useMemo(() => {
    if (!tenants || !subscriptions) return null;

    const activeTenants = tenants.filter((t: any) => t.status === 'active').length;
    const totalRevenue = subscriptions.reduce((sum: number, s: any) => {
      if (s.status === 'active' && s.plan) {
        return sum + (s.plan.price || 0);
      }
      return sum;
    }, 0);

    const pendingPayments = subscriptions.filter(
      (s: any) => s.status === 'pending_payment' || s.status === 'pending_approval'
    ).length;

    const trialTenants = subscriptions.filter((s: any) => s.status === 'trialing').length;

    return {
      totalTenants: tenants.length,
      activeTenants,
      totalRevenue,
      monthlyRecurring: totalRevenue,
      pendingPayments,
      trialTenants,
      growthRate: 12.5,
    };
  }, [tenants, subscriptions]);

  // Refresh all data
  const handleRefresh = () => {
    refetchStats();
    refetchTenants();
    refetchSubscriptions();
    refetchRevenue();
    refetchActivities();
  };

  const isLoading = statsLoading || tenantsLoading || subscriptionsLoading || revenueLoading;

  // Get subscription distribution
  const subscriptionDistribution = useMemo(() => {
    if (!subscriptions || subscriptions.length === 0) return [];
    
    const planCounts: Record<string, number> = {};
    subscriptions.forEach((sub: any) => {
      const planName = sub.plan?.name || 'Unknown';
      planCounts[planName] = (planCounts[planName] || 0) + 1;
    });

    const total = subscriptions.length;
    return Object.entries(planCounts).map(([plan, count]) => ({
      plan,
      count,
      percentage: (count / total) * 100
    })).sort((a, b) => b.count - a.count);
  }, [subscriptions]);

  // Format activity action
  const formatActivityAction = (action: string): string => {
    return action
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  if (statsError || tenantsError) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <div className="hidden lg:block">
          <SuperAdminSidebar />
        </div>
        <div className="flex-1 lg:ml-64 flex items-center justify-center">
          <div className="text-center p-8">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Failed to load dashboard data</h2>
            <p className="text-gray-600 mb-4">
              {statsError?.message || tenantsError?.message || 'An error occurred'}
            </p>
            <button 
              onClick={handleRefresh}
              className="px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 mx-auto"
            >
              <RefreshCw className="w-4 h-4" />
              Retry
            </button>
          </div>
        </div>
        <AdminBottomNav />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <SuperAdminSidebar />
      </div>
      
      <div className="flex-1 lg:ml-64 pb-24 lg:pb-0">
        <div className="p-4 md:p-6 lg:p-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Super Admin Dashboard</h1>
              <p className="text-gray-600 mt-1">Platform overview and analytics</p>
            </div>
            <button 
              onClick={handleRefresh} 
              disabled={isLoading}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {/* Stats Cards - Primary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <StatsCard
              title="Total Tenants"
              value={stats?.totalOrganizations ?? calculatedStats?.totalTenants ?? 0}
              icon={<Building2 className="w-5 h-5 text-blue-600" />}
              loading={statsLoading}
              trend="+12.5%"
              trendUp
            />
            <StatsCard
              title="Active Subscriptions"
              value={stats?.activeSubscriptions ?? calculatedStats?.activeTenants ?? 0}
              icon={<CreditCard className="w-5 h-5 text-green-600" />}
              loading={statsLoading}
              trend="+8.2%"
              trendUp
            />
            <StatsCard
              title="Monthly Revenue"
              value={`NPR ${((stats?.monthlyRevenue ?? calculatedStats?.totalRevenue ?? 0) / 100).toLocaleString()}`}
              icon={<DollarSign className="w-5 h-5 text-purple-600" />}
              loading={statsLoading}
              trend="+15.3%"
              trendUp
            />
            <StatsCard
              title="Total Staff"
              value={stats?.totalStaff ?? 0}
              icon={<Users className="w-5 h-5 text-orange-600" />}
              loading={statsLoading}
            />
          </div>

          {/* Stats Cards - Secondary */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
              <div className="text-sm text-yellow-700">Pending Payments</div>
              <div className="text-2xl font-bold text-yellow-900">
                {statsLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : calculatedStats?.pendingPayments ?? 0}
              </div>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <div className="text-sm text-blue-700">Trial Accounts</div>
              <div className="text-2xl font-bold text-blue-900">
                {statsLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : calculatedStats?.trialTenants ?? 0}
              </div>
            </div>
            <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4">
              <div className="text-sm text-indigo-700">Total Restaurants</div>
              <div className="text-2xl font-bold text-indigo-900">
                {statsLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : stats?.totalRestaurants ?? 0}
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="border-b border-gray-200">
              <div className="flex">
                {(['overview', 'revenue', 'tenants', 'activity'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-6 py-3 text-sm font-semibold transition-all ${
                      activeTab === tab
                        ? 'border-b-2 border-blue-600 text-blue-600 bg-blue-50'
                        : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                    }`}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-6">
              {/* Overview Tab */}
              {activeTab === 'overview' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Subscription Distribution */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Subscription Distribution</h3>
                    {subscriptionsLoading ? (
                      <div className="flex items-center justify-center h-32">
                        <Loader2 className="w-6 h-6 animate-spin" />
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {subscriptionDistribution.map((item) => (
                          <div key={item.plan} className="flex items-center">
                            <div className="w-24 text-sm font-medium text-gray-700">{item.plan}</div>
                            <div className="flex-1 mx-4">
                              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-blue-600 rounded-full"
                                  style={{ width: `${item.percentage}%` }}
                                />
                              </div>
                            </div>
                            <div className="text-sm text-gray-600">
                              {item.count} ({item.percentage.toFixed(0)}%)
                            </div>
                          </div>
                        ))}
                        {subscriptionDistribution.length === 0 && (
                          <p className="text-gray-500 text-center py-4">No subscription data</p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Recent Activity */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                    {activitiesLoading ? (
                      <div className="flex items-center justify-center h-32">
                        <Loader2 className="w-6 h-6 animate-spin" />
                      </div>
                    ) : activities && activities.length > 0 ? (
                      <div className="space-y-3">
                        {activities.slice(0, 5).map((activity: any) => (
                          <div key={activity.id} className="flex items-start gap-3">
                            <div className="p-1.5 rounded-full bg-blue-100 text-blue-600">
                              <Activity className="w-3 h-3" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 truncate">
                                {formatActivityAction(activity.action)}
                              </p>
                              <p className="text-xs text-gray-500">
                                {new Date(activity.created_at).toLocaleString()}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 text-center py-4">No recent activity</p>
                    )}
                  </div>
                </div>
              )}

              {/* Revenue Tab */}
              {activeTab === 'revenue' && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Overview</h3>
                  {revenueLoading ? (
                    <div className="flex items-center justify-center h-64">
                      <Loader2 className="w-8 h-8 animate-spin" />
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {/* Revenue by Plan */}
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-4">Revenue by Plan</h4>
                        <div className="grid gap-3">
                          {revenueData?.byPlan?.map((item: any) => (
                            <div key={item.plan_name} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                              <div>
                                <p className="font-medium text-gray-900">{item.plan_name}</p>
                                <p className="text-sm text-gray-500">{item.subscriber_count} subscribers</p>
                              </div>
                              <div className="text-right">
                                <p className="font-semibold text-gray-900">
                                  NPR {(item.total_revenue / 100).toLocaleString()}
                                </p>
                                <p className="text-sm text-gray-500">/ month</p>
                              </div>
                            </div>
                          )) || (
                            <p className="text-gray-500 text-center py-4">No revenue data available</p>
                          )}
                        </div>
                      </div>

                      {/* Summary Stats */}
                      <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-gray-900">
                            NPR {((revenueData?.total || 0) / 100).toLocaleString()}
                          </p>
                          <p className="text-sm text-gray-500">Total MRR</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-gray-900">
                            NPR {((revenueData?.total || 0) / 100 / Math.max(stats?.activeSubscriptions || 1, 1)).toFixed(0)}
                          </p>
                          <p className="text-sm text-gray-500">Avg. Revenue / Customer</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-green-600">+15.3%</p>
                          <p className="text-sm text-gray-500">Growth Rate</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tenants Tab */}
              {activeTab === 'tenants' && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Tenants</h3>
                  {tenantsLoading ? (
                    <div className="flex items-center justify-center h-32">
                      <Loader2 className="w-6 h-6 animate-spin" />
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {tenants?.slice(0, 10).map((tenant: any) => (
                        <div 
                          key={tenant.id} 
                          className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                              <Building2 className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{tenant.name}</p>
                              <p className="text-sm text-gray-500">
                                Joined {new Date(tenant.created_at).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            tenant.status === 'active' ? 'bg-green-100 text-green-700' :
                            tenant.status === 'suspended' ? 'bg-red-100 text-red-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {tenant.status}
                          </span>
                        </div>
                      ))}
                      {(!tenants || tenants.length === 0) && (
                        <p className="text-gray-500 text-center py-4">No tenants found</p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Activity Tab */}
              {activeTab === 'activity' && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity Log</h3>
                  {activitiesLoading ? (
                    <div className="flex items-center justify-center h-32">
                      <Loader2 className="w-6 h-6 animate-spin" />
                    </div>
                  ) : activities && activities.length > 0 ? (
                    <div className="space-y-3">
                      {activities.map((activity: any) => (
                        <div key={activity.id} className="flex items-start gap-4 p-4 border rounded-lg">
                          <div className={`p-2 rounded-full ${
                            activity.action?.includes('create') ? 'bg-green-100 text-green-600' :
                            activity.action?.includes('update') ? 'bg-blue-100 text-blue-600' :
                            activity.action?.includes('delete') ? 'bg-red-100 text-red-600' :
                            'bg-gray-100 text-gray-600'
                          }`}>
                            <Activity className="w-4 h-4" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{formatActivityAction(activity.action)}</p>
                            <p className="text-sm text-gray-500">
                              {activity.entity_type && `${activity.entity_type} • `}
                              {new Date(activity.created_at).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-8">No activity logs found</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <AdminBottomNav />
    </div>
  );
}

// Stats Card Component
interface StatsCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  loading?: boolean;
  trend?: string;
  trendUp?: boolean;
}

function StatsCard({ title, value, icon, loading, trend, trendUp }: StatsCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-600">{title}</span>
        {icon}
      </div>
      {loading ? (
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      ) : (
        <>
          <div className="text-2xl font-bold text-gray-900">{value}</div>
          {trend && (
            <span className={`text-xs font-medium ${trendUp ? 'text-green-600' : 'text-red-600'}`}>
              {trend}
            </span>
          )}
        </>
      )}
    </div>
  );
}

