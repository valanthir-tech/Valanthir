import * as React from "react"
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Building2,
  CreditCard,
  Package,
  DollarSign,
  BarChart3,
  Users,
  Bell,
  Settings,
  LogOut,
  ChevronRight,
} from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import { useSuperAdminAuth } from '@/contexts/SuperAdminAuthContext'
import { useAdminNotifications } from '@/hooks/api/useAdminNotifications'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"

export default function SuperAdminSidebarNew() {
  const navigate = useNavigate()
  const { profile, signOut } = useSuperAdminAuth()
  const { unreadCount } = useAdminNotifications()

  const handleLogout = async () => {
    if (confirm('Are you sure you want to logout?')) {
      await signOut()
      navigate('/login')
    }
  }

  const navData = {
    user: {
      name: profile?.fullName || 'Admin User',
      email: profile?.email || 'admin@dinedex.com',
      avatar: '',
    },
    navMain: [
      {
        title: "Dashboard",
        url: "/dashboard",
        icon: LayoutDashboard,
        isActive: true,
      },
      {
        title: "Tenant Management",
        url: "/tenants",
        icon: Building2,
        items: [
          { title: "All Tenants", url: "/tenants" },
          { title: "Active", url: "/tenants/active" },
          { title: "Trial", url: "/tenants/trial" },
          { title: "Suspended", url: "/tenants/suspended" },
          { title: "Onboarding", url: "/tenants/onboarding" },
        ],
      },
      {
        title: "Subscriptions",
        url: "/subscriptions",
        icon: CreditCard,
        badge: unreadCount > 0 ? unreadCount : undefined,
        items: [
          { title: "All Subscriptions", url: "/subscriptions" },
          { title: "Manage Plans", url: "/plans" },
          { title: "Payment Methods", url: "/payment-methods" },
        ],
      },
      {
        title: "Products",
        url: "/products",
        icon: Package,
      },
      {
        title: "Revenue & Finance",
        url: "/revenue",
        icon: DollarSign,
        items: [
          { title: "Overview", url: "/revenue" },
          { title: "Transactions", url: "/revenue/transactions" },
          { title: "Reports", url: "/revenue/reports" },
          { title: "Payouts", url: "/revenue/payouts" },
        ],
      },
      {
        title: "Analytics",
        url: "/analytics",
        icon: BarChart3,
      },
      {
        title: "My Staff",
        url: "/staff",
        icon: Users,
        items: [
          { title: "All Staff", url: "/staff" },
          { title: "Roles & Permissions", url: "/staff/roles" },
          { title: "Task Management", url: "/staff/tasks" },
        ],
      },
      {
        title: "Notifications",
        url: "/notifications",
        icon: Bell,
        badge: unreadCount,
      },
      {
        title: "Settings",
        url: "/settings",
        icon: Settings,
      },
    ],
  }

  return (
    <Sidebar collapsible="icon" className="border-r border-gray-200">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link to="/dashboard">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-600 to-blue-600 text-white">
                  <span className="text-lg font-black">D</span>
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-bold text-gray-900">DineDex Admin</span>
                  <span className="truncate text-xs text-gray-500">Platform Control</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navData.navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={navData.user} onLogout={handleLogout} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
