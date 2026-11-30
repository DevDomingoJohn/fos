import { useEffect } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import AdminRoute from './components/auth/AdminRoute.jsx'
import ProtectedRoute from './components/auth/ProtectedRoute.jsx'
import AdminLayout from './components/layout/AdminLayout.jsx'
import ScrollToTop from './components/layout/ScrollToTop.jsx'
import SiteLayout from './components/layout/SiteLayout.jsx'
import Toaster from './components/ui/Toaster.jsx'
import Account from './pages/Account.jsx'
import Cart from './pages/Cart.jsx'
import Checkout from './pages/Checkout.jsx'
import DishDetail from './pages/DishDetail.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Menu from './pages/Menu.jsx'
import NotFound from './pages/NotFound.jsx'
import OrderConfirmation from './pages/OrderConfirmation.jsx'
import OrderDetail from './pages/OrderDetail.jsx'
import Orders from './pages/Orders.jsx'
import Register from './pages/Register.jsx'
import AdminCustomers from './pages/admin/AdminCustomers.jsx'
import AdminDashboard from './pages/admin/AdminDashboard.jsx'
import AdminCategories from './pages/admin/AdminCategories.jsx'
import AdminCustomerDetail from './pages/admin/AdminCustomerDetail.jsx'
import AdminLogin from './pages/admin/AdminLogin.jsx'
import AdminMenu from './pages/admin/AdminMenu.jsx'
import AdminOrderDetail from './pages/admin/AdminOrderDetail.jsx'
import AdminOrders from './pages/admin/AdminOrders.jsx'
import AdminReports from './pages/admin/AdminReports.jsx'
import { useAuthStore } from './store/authStore.js'
import { toast } from './store/toastStore.js'

export default function App() {
  const navigate = useNavigate()
  const logout = useAuthStore((state) => state.logout)

  useEffect(() => {
    function handleUnauthorized() {
      logout()
      toast.info('Session expired', 'Please sign in again to continue.')
      navigate('/login', { replace: true })
    }

    window.addEventListener('fos:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('fos:unauthorized', handleUnauthorized)
  }, [logout, navigate])

  return (
    <>
      <ScrollToTop />
      <Toaster />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<Home />} />
          <Route path="menu" element={<Menu />} />
          <Route path="menu/:id" element={<DishDetail />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="cart" element={<Cart />} />
          <Route path="dashboard" element={<Navigate to="/menu" replace />} />

          <Route element={<ProtectedRoute />}>
            <Route path="checkout" element={<Checkout />} />
            <Route path="orders" element={<Orders />} />
            <Route path="orders/:id" element={<OrderDetail />} />
            <Route path="orders/:id/confirmation" element={<OrderConfirmation />} />
            <Route path="account" element={<Account />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>

        <Route path="/admin/login" element={<AdminLogin />} />

        <Route path="/admin" element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="menu" element={<AdminMenu />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="orders/:id" element={<AdminOrderDetail />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="customers" element={<AdminCustomers />} />
            <Route path="customers/:id" element={<AdminCustomerDetail />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>
        </Route>
      </Routes>
    </>
  )
}
