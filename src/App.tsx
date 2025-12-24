import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Home from './pages/Home';
import ProductDetailsPage from './pages/ProductDetailsPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderSuccessPage from './pages/OrderSuccessPage';

// Auth Pages
import AuthGatewayPage from './pages/AuthGatewayPage';
import CustomerAuthPage from './pages/CustomerAuthPage';
import AdminLoginPage from './pages/AdminLoginPage';
import DeliveryLoginPage from './pages/DeliveryLoginPage';
import WishlistPage from './pages/WishlistPage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import OrderHistoryPage from './pages/OrderHistoryPage';
// import AccountGenericPage from './pages/AccountGenericPage'; // No longer needed
import GiftCardsPage from './pages/GiftCardsPage';
import ManageAddressesPage from './pages/ManageAddressesPage';
import PanCardPage from './pages/PanCardPage';
import SavedPaymentsPage from './pages/SavedPaymentsPage';
import CouponsPage from './pages/CouponsPage';
import ReviewsPage from './pages/ReviewsPage';
import NotificationsPage from './pages/NotificationsPage';
import SubscriptionsPage from './pages/SubscriptionsPage';
import SubscriptionCheckoutPage from './pages/SubscriptionCheckoutPage';

// Dashboards
import AdminDashboard from './pages/AdminDashboard';
import AdminUsersPage from './pages/AdminUsersPage';
import AdminProductsPage from './pages/AdminProductsPage';
import AdminOrdersPage from './pages/AdminOrdersPage';
import AdminProductFormPage from './pages/AdminProductFormPage';
import AdminCouponsPage from './pages/AdminCouponsPage';
import AdminSubscriptionsPage from './pages/AdminSubscriptionsPage';
import DeliveryDashboard from './pages/DeliveryDashboard';
import DeliveryOrdersPage from './pages/DeliveryOrdersPage';
import CategoryPage from './pages/CategoryPage';
import DeliveryHistoryPage from './pages/DeliveryHistoryPage';

// Utilities
import ProtectedRoute from './components/ProtectedRoute';
import MobileNav from './components/MobileNav';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Navigate to="/" replace />} />
        <Route path="/product/:id" element={<ProductDetailsPage />} />
        <Route path="/cart" element={<CartPage />} />

        {/* Auth Gateway & Portals */}
        <Route path="/login" element={<AuthGatewayPage />} />
        <Route path="/signup" element={<AuthGatewayPage />} />
        <Route path="/auth/customer" element={<CustomerAuthPage />} />
        <Route path="/auth/admin" element={<AdminLoginPage />} />
        <Route path="/auth/delivery" element={<DeliveryLoginPage />} />

        {/* Legacy/Direct Redirects */}
        <Route path="/admin/login" element={<Navigate to="/auth/admin" replace />} />
        <Route path="/delivery/login" element={<Navigate to="/auth/delivery" replace />} />

        <Route path="/checkout" element={
          <ProtectedRoute>
            <CheckoutPage />
          </ProtectedRoute>
        } />

        <Route path="/order-success" element={
          <ProtectedRoute>
            <OrderSuccessPage />
          </ProtectedRoute>
        } />

        <Route path="/wishlist" element={
          <ProtectedRoute>
            <WishlistPage />
          </ProtectedRoute>
        } />

        {/* User Dashboard Routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        } />
        <Route path="/orders" element={
          <ProtectedRoute>
            <OrderHistoryPage />
          </ProtectedRoute>
        } />

        {/* Account Pages */}
        <Route path="/gift-cards" element={<ProtectedRoute><GiftCardsPage /></ProtectedRoute>} />
        <Route path="/addresses" element={<ProtectedRoute><ManageAddressesPage /></ProtectedRoute>} />
        <Route path="/pan-card" element={<ProtectedRoute><PanCardPage /></ProtectedRoute>} />

        {/* Functional Mock Pages */}
        <Route path="/saved-upi" element={<ProtectedRoute><SavedPaymentsPage /></ProtectedRoute>} />
        <Route path="/saved-cards" element={<ProtectedRoute><SavedPaymentsPage /></ProtectedRoute>} />
        <Route path="/coupons" element={<ProtectedRoute><CouponsPage /></ProtectedRoute>} />
        <Route path="/reviews" element={<ProtectedRoute><ReviewsPage /></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
        <Route path="/subscriptions" element={<ProtectedRoute><SubscriptionsPage /></ProtectedRoute>} />
        <Route path="/subscription-checkout" element={<ProtectedRoute><SubscriptionCheckoutPage /></ProtectedRoute>} />

        {/* Admin Routes */}
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        } />
        <Route path="/admin/users" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminUsersPage />
          </ProtectedRoute>
        } />
        <Route path="/admin/products" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminProductsPage />
          </ProtectedRoute>
        } />
        <Route path="/admin/products/new" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminProductFormPage />
          </ProtectedRoute>
        } />
        <Route path="/admin/products/:id/edit" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminProductFormPage />
          </ProtectedRoute>
        } />
        <Route path="/admin/orders" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminOrdersPage />
          </ProtectedRoute>
        } />
        <Route path="/admin/coupons" element={<ProtectedRoute allowedRoles={['admin']}><AdminCouponsPage /></ProtectedRoute>} />
        <Route path="/admin/subscriptions" element={<ProtectedRoute allowedRoles={['admin']}><AdminSubscriptionsPage /></ProtectedRoute>} />

        {/* Delivery Routes */}
        <Route path="/delivery" element={
          <ProtectedRoute allowedRoles={['delivery']}>
            <DeliveryDashboard />
          </ProtectedRoute>
        } />
        <Route path="/delivery/orders" element={
          <ProtectedRoute allowedRoles={['delivery']}>
            <DeliveryOrdersPage />
          </ProtectedRoute>
        } />
        <Route path="/delivery/history" element={
          <ProtectedRoute allowedRoles={['delivery']}>
            <DeliveryHistoryPage />
          </ProtectedRoute>
        } />

        {/* Category Routes */}
        <Route path="/category/:category" element={<CategoryPage />} />
      </Routes>

      <MobileNav />
      <Toaster position="top-right" />
    </Router>
  );
}

export default App;
