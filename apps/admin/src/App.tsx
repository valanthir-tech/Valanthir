import { Suspense, lazy } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import AdminProtectedRoute from '@/components/AdminProtectedRoute'
import AdminLayout from '@/components/AdminLayout'
import LoadingFallback from '@/components/LoadingFallback'

// Lazy load admin pages
const Dashboard = lazy(() => import('@/pages/Admin/Dashboard'))
const Tenants = lazy(() => import('@/pages/Admin/Tenants'))
const Users = lazy(() => import('@/pages/Admin/Users'))
const Subscriptions = lazy(() => import('@/pages/Admin/Subscriptions'))
const Analytics = lazy(() => import('@/pages/Admin/Analytics'))
const Revenue = lazy(() => import('@/pages/Admin/Revenue'))
const Products = lazy(() => import('@/pages/Admin/Products'))
const Staff = lazy(() => import('@/pages/Admin/Staff'))
const Support = lazy(() => import('@/pages/Admin/Support'))
const Settings = lazy(() => import('@/pages/Admin/Settings'))
const Notifications = lazy(() => import('@/pages/Admin/Notifications'))
const DineDexUsers = lazy(() => import('@/pages/Admin/DineDexUsers'))
const Plans = lazy(() => import('@/pages/Admin/Plans'))
const PaymentMethods = lazy(() => import('@/pages/Admin/PaymentMethods'))
const SuperAdminLogin = lazy(() => import('@/pages/auth/SuperAdminLogin'))

function App() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<SuperAdminLogin />} />

        {/* Protected admin routes */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        <Route
          path="/dashboard"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <Dashboard />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/tenants"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <Tenants />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/users"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <Users />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/subscriptions"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <Subscriptions />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/subscriptions/:status"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <Subscriptions />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/payment-methods"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <PaymentMethods />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/analytics"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <Analytics />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/revenue"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <Revenue />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/products"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <Products />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/staff"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <Staff />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/support"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <Support />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <Settings />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/notifications"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <Notifications />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/dinedex-users"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <DineDexUsers />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/plans"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <Plans />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  )
}

export default App
