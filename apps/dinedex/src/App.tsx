import { Routes, Route, useLocation, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import { RestaurantDataProvider } from './contexts/RestaurantDataContext'
import NavbarDineDex from './NavbarDineDex'
import FooterDineDex from './FooterDineDex'
import SidebarDesktop from './components/SidebarDesktop'
import BottomNavigation from './components/BottomNavigation'
import PWAInstallPrompt from './components/PWAInstallPrompt'
import OfflineBanner from './components/shared/OfflineBanner'
import DineDexHome from './pages/DineDexHome'
import Dashboard from './pages/DashboardMobile'
import MenuManagement from './pages/menu/MenuManagement'
import MenuCategories from './pages/menu/MenuCategories'
import MenuAddons from './pages/menu/MenuAddons'
import ServiceDineIn from './pages/services/ServiceDineIn'
import ServiceTakeaway from './pages/services/ServiceTakeaway'
import ServiceDelivery from './pages/services/ServiceDelivery'
import ServiceReservation from './pages/services/ServiceReservation'
import ServiceTablesSpaces from './pages/services/ServiceTablesSpaces'
import DineLink from './pages/services/DineLink'
import DineLinkPublic from './pages/public/DineLinkPublic'
// DineLink Website Builder
import { DineLinkBuilder, DineLinkPublicPage } from './features/dine-link-builder'
import TablesSpace from './pages/tables/TablesSpace'
import TablesQRCodes from './pages/tables/TablesQRCodes'
import Expenses from './pages/finance/Expenses'
import Reports from './pages/finance/Reports'
import DayBook from './pages/finance/DayBook'
import Transactions from './pages/finance/Transactions'
import SalesPurchase from './pages/finance/SalesPurchase'
import Payments from './pages/finance/Payments'
import JournalVoucher from './pages/finance/JournalVoucher'
import Inventory from './pages/inventory/Inventory'
import AIInsights from './pages/AIInsights'
import InventoryStock from './pages/inventory/InventoryStock'
import Suppliers from './pages/inventory/Suppliers'
import PurchaseOrders from './pages/inventory/PurchaseOrders'
import Orders from './pages/orders/Orders'
import POS from './pages/orders/POS'
import Analytics from './pages/analytics/Analytics'
import Login from './pages/auth/Login'
import Signup from './pages/auth/Signup'
import ForgotPassword from './pages/auth/ForgotPassword'
import VerifyOTP from './pages/auth/VerifyOTP'
import Tables from './pages/tables/Tables'
import Settings from './pages/Settings'
import RestaurantDetails from './pages/settings/RestaurantDetails'
import TaxRates from './pages/settings/TaxRates'
import Notifications from './pages/settings/Notifications'
import NotificationFeed from './pages/notifications/NotificationFeed'
import ActivityLog from './pages/settings/ActivityLog'
import Department from './pages/settings/Department'
import BillingSubscription from './pages/settings/BillingSubscription'
import RenewSubscription from './pages/settings/RenewSubscription'
import ChangePlan from './pages/settings/ChangePlan'
import UsersRole from './pages/settings/UsersRole'
import Trash from './pages/settings/Trash'
import InvoiceSetting from './pages/settings/InvoiceSetting'
import Invoices from './pages/settings/Invoices'
import KOTSetting from './pages/settings/KOTSetting'
import Printer from './pages/settings/Printer'
import SupportFeedback from './pages/settings/SupportFeedback'
import KOT from './pages/KOT'
import Customer from './pages/customer/Customer'
import CustomerEntry from './pages/customer/CustomerEntry'
import CustomerMenu from './pages/customer/CustomerMenu'
import CustomerCheckout from './pages/customer/CustomerCheckout'
import Staff from './pages/staff/Staff'
import StaffDashboard from './pages/staff/StaffDashboard'
import StaffJoin from './pages/staff/StaffJoin'
import StaffLogin from './pages/staff/StaffLogin'
import StaffProtectedRoute from './pages/staff/components/StaffProtectedRoute'
import Unauthorized from './pages/staff/components/Unauthorized'
import { ROUTES } from './config/routes'

const DineDex = () => {
  const location = useLocation()
  
  // All routes use /dinedex/ prefix - no basename used
  // Customer ordering pages - NO navbar, NO footer, standalone mobile pages
  const isCustomerOrderingPage = location.pathname.includes('/dinedex/customer/entry') ||
                                  location.pathname.includes('/dinedex/customer/menu') ||
                                  location.pathname.includes('/dinedex/customer/book') ||
                                  location.pathname.includes('/dinedex/customer/checkout')
  
  // Staff portal pages - Isolated from admin, use StaffLayout
  const isStaffPage = location.pathname.startsWith('/dinedex/staff-portal') && 
                     !location.pathname.includes('/staff-login')
  
  // Staff login & join pages - No header, no sidebar
  const isStaffLoginPage = location.pathname.includes('/dinedex/staff-login')
  const isStaffJoinPage = location.pathname.startsWith('/dinedex/join')
  
  // POS page - Full screen mode, hide sidebar
  const isPOSPage = location.pathname.includes('/dinedex/pos')
  
  // Public pages - Show navbar/footer, NO sidebar
  // These are: home (/dinedex), login, signup, verify-otp, forgot-password
  // NOTE: Staff join page (/dinedex/join) intentionally does NOT show navbar/footer or sidebar
  const isPublicPage = !isCustomerOrderingPage && !isStaffPage && !isStaffLoginPage && !isStaffJoinPage && (
                       location.pathname === '/dinedex' || 
                       location.pathname === '/dinedex/' ||
                       location.pathname === '/dinedex/login' || 
                       location.pathname === '/dinedex/signup' ||
                       location.pathname === '/dinedex/verify-otp' ||
                       location.pathname === '/dinedex/forgot-password')
  
  // Check if it's a public restaurant link page (bento.me style)
  const isPublicLinkPage = location.pathname.startsWith('/r/') || location.pathname.startsWith('/dinedex/r/')
  
  // Website builder pages - Full screen mode, hide sidebar
  const isWebsiteBuilderPage = location.pathname.includes('/dinedex/services/website-builder')
  
  // Dashboard pages should use sidebar layout (except POS, staff pages, staff join, website builder which have their own layouts)
  const isDashboardPage = !isPublicPage && !isCustomerOrderingPage && !isPOSPage && !isStaffPage && !isStaffLoginPage && !isStaffJoinPage && !isPublicLinkPage && !isWebsiteBuilderPage && location.pathname.startsWith('/dinedex/')

  return (
    <RestaurantDataProvider>
        <div className="fixed inset-0 bg-gray-50 overflow-auto">
          {/* Show offline banner for all except customer ordering pages, staff login, and public link pages */}
          {!isCustomerOrderingPage && !isStaffLoginPage && !isPublicLinkPage && <OfflineBanner />}
          
          {/* Public pages - Navbar & Footer (but not for public link pages) */}
          {isPublicPage && !isPublicLinkPage && <NavbarDineDex />}
          
          {/* Dashboard pages - Sidebar Layout (Same as Admin) */}
          {isDashboardPage && <SidebarDesktop />}
          
          {/* Main Content Area */}
          <div className={isDashboardPage ? 'md:ml-64 pb-20 md:pb-0' : ''}>
          <Routes>
            {/* Public Restaurant Link - bento.me/linktree style (new builder) */}
            <Route path="/dinedex/r/:slug" element={<DineLinkPublicPage />} />
            {/* Legacy public link route */}
            <Route path="/r/:slug" element={<DineLinkPublic />} />
            
            {/* Public Routes - All with /dinedex prefix */}
            <Route path="/dinedex" element={<DineDexHome />} />
            <Route path="/dinedex/login" element={<Login />} />
            <Route path="/dinedex/signup" element={<Signup />} />
            <Route path="/dinedex/verify-otp" element={<VerifyOTP />} />
            <Route path="/dinedex/forgot-password" element={<ForgotPassword />} />
            <Route path="/dinedex/staff-login" element={<StaffLogin />} />
            <Route path="/dinedex/join" element={<StaffJoin />} />
            
            {/* Staff Portal Routes - For actual staff members using StaffProtectedRoute */}
            {/* StaffProtectedRoute now automatically wraps with StaffLayout (sidebar + theme) */}
            {/* Note: StaffDashboard has its own StaffLayout, so we skip it in StaffProtectedRoute */}
            <Route path="/dinedex/staff-portal" element={<StaffProtectedRoute skipLayout={true}><StaffDashboard /></StaffProtectedRoute>} />
            <Route path="/dinedex/staff-portal/tables" element={<StaffProtectedRoute requiredModule="tables"><Tables /></StaffProtectedRoute>} />
            <Route path="/dinedex/staff-portal/orders" element={<StaffProtectedRoute requiredModule="orders"><Orders /></StaffProtectedRoute>} />
            <Route path="/dinedex/staff-portal/kitchen" element={<StaffProtectedRoute requiredModule="kot"><KOT /></StaffProtectedRoute>} />
            <Route path="/dinedex/staff-portal/billing" element={<StaffProtectedRoute requiredModule="payments"><Orders /></StaffProtectedRoute>} />
            <Route path="/dinedex/staff-portal/delivery" element={<StaffProtectedRoute requiredModule="delivery"><Orders /></StaffProtectedRoute>} />
            <Route path="/dinedex/staff-portal/inventory" element={<StaffProtectedRoute requiredModule="inventory"><InventoryStock /></StaffProtectedRoute>} />
            <Route path="/dinedex/staff-portal/customers" element={<StaffProtectedRoute requiredModule="customers"><Customer /></StaffProtectedRoute>} />
            <Route path="/dinedex/staff-portal/reports" element={<StaffProtectedRoute requiredModule="reports"><Reports /></StaffProtectedRoute>} />
            <Route path="/dinedex/staff-portal/menu" element={<StaffProtectedRoute requiredModule="menu"><MenuManagement /></StaffProtectedRoute>} />
            <Route path="/dinedex/staff-portal/menu/categories" element={<StaffProtectedRoute requiredModule="menu"><MenuCategories /></StaffProtectedRoute>} />
            <Route path="/dinedex/staff-portal/menu/addons" element={<StaffProtectedRoute requiredModule="menu"><MenuAddons /></StaffProtectedRoute>} />
            <Route path="/dinedex/staff-portal/finance" element={<StaffProtectedRoute requiredModule="reports"><Reports /></StaffProtectedRoute>} />
            <Route path="/dinedex/staff-portal/unauthorized" element={<Unauthorized />} />
            
            {/* Customer Ordering Routes (Public - accessed via QR code) */}
            <Route path="/dinedex/customer/entry" element={<CustomerEntry />} />
            <Route path="/dinedex/customer/menu" element={<CustomerMenu />} />
            <Route path="/dinedex/customer/checkout" element={<CustomerCheckout />} />
            
            {/* Protected Dashboard Routes */}
            <Route path="/dinedex/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/dinedex/ai-insights" element={<ProtectedRoute><AIInsights /></ProtectedRoute>} />
            
            {/* Menu Routes */}
            <Route path="/dinedex/menu" element={<ProtectedRoute requiredModule="menu"><MenuManagement /></ProtectedRoute>} />
            <Route path="/dinedex/menu/categories" element={<ProtectedRoute requiredModule="menu"><MenuCategories /></ProtectedRoute>} />
            <Route path="/dinedex/menu/addons" element={<ProtectedRoute requiredModule="menu"><MenuAddons /></ProtectedRoute>} />
            
            {/* Service Routes */}
            <Route path="/dinedex/services/dine-in" element={<ProtectedRoute requiredModule="orders"><ServiceDineIn /></ProtectedRoute>} />
            <Route path="/dinedex/services/takeaway" element={<ProtectedRoute requiredModule="orders"><ServiceTakeaway /></ProtectedRoute>} />
            <Route path="/dinedex/services/delivery" element={<ProtectedRoute requiredModule="delivery"><ServiceDelivery /></ProtectedRoute>} />
            <Route path="/dinedex/services/reservation" element={<ProtectedRoute requiredModule="tables"><ServiceReservation /></ProtectedRoute>} />
            <Route path="/dinedex/services/restro-link" element={<ProtectedRoute requiredModule="menu"><DineLink /></ProtectedRoute>} />
            <Route path="/dinedex/services/website-builder" element={<ProtectedRoute requiredModule="menu"><DineLinkBuilder /></ProtectedRoute>} />
            <Route path="/dinedex/services/tables-spaces" element={<ProtectedRoute requiredModule="tables"><ServiceTablesSpaces /></ProtectedRoute>} />
            
            {/* Orders Routes */}
            <Route path="/dinedex/orders" element={<ProtectedRoute requiredModule="orders"><Orders /></ProtectedRoute>} />
            {/* Redirect old checkout routes to POS - all checkout happens in POS Active Orders */}
            <Route path="/dinedex/orders/:orderId" element={<Navigate to={ROUTES.pos} replace />} />
            <Route path="/dinedex/order-checkout" element={<Navigate to={ROUTES.pos} replace />} />
            <Route path="/dinedex/pos" element={<ProtectedRoute requiredModule="orders"><POS /></ProtectedRoute>} />
            
            {/* Tables Routes */}
            <Route path="/dinedex/tables" element={<ProtectedRoute requiredModule="tables"><Tables /></ProtectedRoute>} />
            <Route path="/dinedex/tables/space" element={<ProtectedRoute requiredModule="tables"><TablesSpace /></ProtectedRoute>} />
            <Route path="/dinedex/tables/qr-codes" element={<ProtectedRoute requiredModule="tables"><TablesQRCodes /></ProtectedRoute>} />
            
            {/* Analytics & Finance Routes */}
            <Route path="/dinedex/analytics" element={<ProtectedRoute requiredModule="reports"><Analytics /></ProtectedRoute>} />
            <Route path="/dinedex/finance/expenses" element={<ProtectedRoute requiredModule="reports"><Expenses /></ProtectedRoute>} />
            <Route path="/dinedex/finance/reports" element={<ProtectedRoute requiredModule="reports"><Reports /></ProtectedRoute>} />
            <Route path="/dinedex/finance/daybook" element={<ProtectedRoute requiredModule="reports"><DayBook /></ProtectedRoute>} />
            <Route path="/dinedex/finance/transactions" element={<ProtectedRoute requiredModule="reports"><Transactions /></ProtectedRoute>} />
            <Route path="/dinedex/finance/sales-purchase" element={<ProtectedRoute requiredModule="reports"><SalesPurchase /></ProtectedRoute>} />
            <Route path="/dinedex/finance/payments" element={<ProtectedRoute requiredModule="payments"><Payments /></ProtectedRoute>} />
            <Route path="/dinedex/finance/journal-voucher" element={<ProtectedRoute requiredModule="reports"><JournalVoucher /></ProtectedRoute>} />
            
            {/* Inventory Routes */}
            <Route path="/dinedex/inventory/overall" element={<ProtectedRoute requiredModule="inventory"><Inventory /></ProtectedRoute>} />
            <Route path="/dinedex/inventory/stock" element={<ProtectedRoute requiredModule="inventory"><InventoryStock /></ProtectedRoute>} />
            <Route path="/dinedex/inventory/suppliers" element={<ProtectedRoute requiredModule="inventory"><Suppliers /></ProtectedRoute>} />
            <Route path="/dinedex/inventory/orders" element={<ProtectedRoute requiredModule="inventory"><PurchaseOrders /></ProtectedRoute>} />
            
            {/* Customer Routes */}
            <Route path="/dinedex/customer" element={<ProtectedRoute requiredModule="customers"><Customer /></ProtectedRoute>} />
            
            {/* Staff Routes */}
            <Route path="/dinedex/staff" element={<ProtectedRoute requiredModule="staff"><Staff /></ProtectedRoute>} />
            
            {/* KOT Route */}
            <Route path="/dinedex/kot" element={<ProtectedRoute requiredModule="kot"><KOT /></ProtectedRoute>} />
            
            {/* Notifications */}
            <Route path="/dinedex/notification" element={<ProtectedRoute><NotificationFeed /></ProtectedRoute>} />
            
            {/* Settings Routes */}
            <Route path="/dinedex/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
            <Route path="/dinedex/settings/restaurant-details" element={<ProtectedRoute><RestaurantDetails /></ProtectedRoute>} />
            <Route path="/dinedex/settings/tax-rates" element={<ProtectedRoute><TaxRates /></ProtectedRoute>} />
            <Route path="/dinedex/settings/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
            <Route path="/dinedex/settings/activity-log" element={<ProtectedRoute><ActivityLog /></ProtectedRoute>} />
            <Route path="/dinedex/settings/department" element={<ProtectedRoute><Department /></ProtectedRoute>} />
            <Route path="/dinedex/settings/billing-subscription" element={<ProtectedRoute><BillingSubscription /></ProtectedRoute>} />
            <Route path="/dinedex/settings/renew-subscription" element={<ProtectedRoute><RenewSubscription /></ProtectedRoute>} />
            <Route path="/dinedex/settings/change-plan" element={<ProtectedRoute><ChangePlan /></ProtectedRoute>} />
            <Route path="/dinedex/settings/users-role" element={<ProtectedRoute><UsersRole /></ProtectedRoute>} />
            <Route path="/dinedex/settings/trash" element={<ProtectedRoute><Trash /></ProtectedRoute>} />
            <Route path="/dinedex/settings/invoice-setting" element={<ProtectedRoute><InvoiceSetting /></ProtectedRoute>} />
            <Route path="/dinedex/settings/invoices" element={<ProtectedRoute><Invoices /></ProtectedRoute>} />
            <Route path="/dinedex/settings/kot-setting" element={<ProtectedRoute><KOTSetting /></ProtectedRoute>} />
            <Route path="/dinedex/settings/printer" element={<ProtectedRoute><Printer /></ProtectedRoute>} />
            <Route path="/dinedex/settings/support-feedback" element={<ProtectedRoute><SupportFeedback /></ProtectedRoute>} />
            
            {/* Catch-all redirect to home */}
            <Route path="*" element={<Navigate to="/dinedex" replace />} />
          </Routes>
          </div>
          
          {/* Footer for public pages (but not for public link pages) */}
          {isPublicPage && !isPublicLinkPage && <FooterDineDex />}
          
          {/* Bottom Navigation for dashboard pages on mobile */}
          {isDashboardPage && <BottomNavigation />}
          
          {/* PWA Install Prompt */}
          <PWAInstallPrompt />
        </div>
    </RestaurantDataProvider>
  )
}

export default DineDex