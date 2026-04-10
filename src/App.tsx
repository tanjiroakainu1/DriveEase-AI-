import { Navigate, Route, Routes } from 'react-router-dom'
import { AdminLayout } from './admin/layout/AdminLayout'
import { AdminBookingsPage } from './admin/pages/AdminBookingsPage'
import { AdminCarsManagementPage } from './admin/pages/AdminCarsManagementPage'
import { AdminDashboardPage } from './admin/pages/AdminDashboardPage'
import { AdminProfilePage } from './admin/pages/AdminProfilePage'
import { AdminUserManagementPage } from './admin/pages/AdminUserManagementPage'
import { LoginPage } from './auth/pages/LoginPage'
import { RegisterPage } from './auth/pages/RegisterPage'
import { CustomerLayout } from './customer/layout/CustomerLayout'
import { CustomerBookingsPage } from './customer/pages/CustomerBookingsPage'
import { CustomerCarsPage } from './customer/pages/CustomerCarsPage'
import { CustomerHomePage } from './customer/pages/CustomerHomePage'
import { CustomerProfilePage } from './customer/pages/CustomerProfilePage'
import { LandingPage } from './pages/LandingPage'
import { ProtectedRoute } from './routes/ProtectedRoute'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboardPage />} />
        <Route path="cars" element={<AdminCarsManagementPage />} />
        <Route path="fleet" element={<Navigate to="/admin/cars" replace />} />
        <Route path="user-management" element={<AdminUserManagementPage />} />
        <Route path="users" element={<Navigate to="/admin/user-management" replace />} />
        <Route path="bookings" element={<AdminBookingsPage />} />
        <Route path="profile" element={<AdminProfilePage />} />
        <Route path="assistant" element={<Navigate to="/admin" replace />} />
      </Route>

      <Route
        path="/customer"
        element={
          <ProtectedRoute role="customer">
            <CustomerLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<CustomerHomePage />} />
        <Route path="cars" element={<CustomerCarsPage />} />
        <Route path="bookings" element={<CustomerBookingsPage />} />
        <Route path="profile" element={<CustomerProfilePage />} />
        <Route path="assistant" element={<Navigate to="/customer" replace />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
