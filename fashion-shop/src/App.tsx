import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { CartProvider } from '@/contexts/CartContext';
import { Toaster } from 'sonner';

// Layout components
import CustomerLayout from '@/components/layouts/CustomerLayout';
import AdminLayout from '@/components/layouts/AdminLayout';

// Customer pages
import HomePage from '@/pages/customer/HomePage';
import ProductsPage from '@/pages/customer/ProductsPage';
import ProductDetailPage from '@/pages/customer/ProductDetailPage';
import CartPage from '@/pages/customer/CartPage';
import CheckoutPage from '@/pages/customer/CheckoutPage';
import PaymentSuccessPage from '@/pages/customer/PaymentSuccessPage';
import PaymentCancelPage from '@/pages/customer/PaymentCancelPage';
import AuthPage from '@/pages/customer/AuthPage';
import ProfilePage from '@/pages/customer/ProfilePage';
import OrderHistoryPage from '@/pages/customer/OrderHistoryPage';
import ShoppingGuide from '@/pages/ShoppingGuide';
import ReturnPolicy from '@/pages/ReturnPolicy';
import PrivacyPolicy from '@/pages/PrivacyPolicy';
import ContactPage from '@/pages/ContactPage';

// Admin pages
import AdvancedAdminDashboard from '@/pages/admin/AdvancedAdminDashboard';
import AdminProducts from '@/pages/admin/AdminProducts';
import AdminOrders from '@/pages/admin/AdminOrders';
import AdminUsers from '@/pages/admin/AdminUsers';
import AdminAccounts from '@/pages/admin/AdminAccounts';
import AdminSettings from '@/pages/admin/AdminSettings';
import AdminCategories from '@/pages/admin/AdminCategories';

// Protected route component
import ProtectedRoute from '@/components/ProtectedRoute';
import AdminRoute from '@/components/AdminRoute';


function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="App">
            <Routes>
              {/* Customer Routes */}
              <Route path="/" element={<CustomerLayout />}>
                <Route index element={<HomePage />} />
                <Route path="san-pham" element={<ProductsPage />} />
				<Route path="/phu-kien" element={<ProductsPage category="phu-kien" />} />
                <Route path="san-pham/:id" element={<ProductDetailPage />} />
                <Route path="gio-hang" element={<CartPage />} />
                <Route 
                  path="thanh-toan" 
                  element={
                    <ProtectedRoute>
                      <CheckoutPage />
                    </ProtectedRoute>
                  } 
                />
                <Route path="thanh-toan-thanh-cong" element={<PaymentSuccessPage />} />
                <Route path="thanh-toan-huy" element={<PaymentCancelPage />} />
                <Route path="dang-nhap" element={<AuthPage />} />
                <Route 
                  path="tai-khoan" 
                  element={
                    <ProtectedRoute>
                      <ProfilePage />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="lich-su-don-hang" 
                  element={
                    <ProtectedRoute>
                      <OrderHistoryPage />
                    </ProtectedRoute>
                  } 
                />
				{/* THÊM ROUTE MỚI CHO TRANG HƯỚNG DẪN MUA HÀNG */}
                <Route path="huong-dan-mua-hang" element={<ShoppingGuide />} />
				<Route path="chinh-sach-doi-tra" element={<ReturnPolicy />} />
				<Route path="chinh-sach-bao-mat" element={<PrivacyPolicy />} />
				<Route path="lien-he" element={<ContactPage />} />
              </Route>

              {/* Admin Routes */}
              <Route 
                path="/admin" 
                element={
                  <AdminRoute>
                    <AdminLayout />
                  </AdminRoute>
                }
              >
                <Route index element={<AdvancedAdminDashboard />} />
                <Route path="san-pham" element={<AdminProducts />} />
                <Route path="don-hang" element={<AdminOrders />} />
                <Route path="nguoi-dung" element={<AdminUsers />} />
                <Route path="tai-khoan-admin" element={<AdminAccounts />} />
                <Route path="cai-dat" element={<AdminSettings />} />
				<Route path="danh-muc" element={<AdminCategories />} />
              </Route>
            </Routes>
            
            <Toaster 
              position="top-right"
              toastOptions={{
                duration: 3000,
                style: {
                  fontSize: '14px',
                }
              }}
            />
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;