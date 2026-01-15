import { Suspense, lazy } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import AdminProtectedRoute from '@/components/AdminProtectedRoute'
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
              <Dashboard />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/tenants"
          element={
            <AdminProtectedRoute>
              <Tenants />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/users"
          element={
            <AdminProtectedRoute>
              <Users />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/subscriptions"
          element={
            <AdminProtectedRoute>
              <Subscriptions />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/analytics"
          element={
            <AdminProtectedRoute>
              <Analytics />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/revenue"
          element={
            <AdminProtectedRoute>
              <Revenue />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/products"
          element={
            <AdminProtectedRoute>
              <Products />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/staff"
          element={
            <AdminProtectedRoute>
              <Staff />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/support"
          element={
            <AdminProtectedRoute>
              <Support />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <AdminProtectedRoute>
              <Settings />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/notifications"
          element={
            <AdminProtectedRoute>
              <Notifications />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/dinedex-users"
          element={
            <AdminProtectedRoute>
              <DineDexUsers />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/plans"
          element={
            <AdminProtectedRoute>
              <Plans />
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
