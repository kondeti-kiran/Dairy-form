import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { DeliveryTrackingProvider } from './context/DeliveryTrackingContext';
import { OrdersProvider } from './context/OrdersContext';
import { ProductsProvider } from './context/ProductsContext';
import { PublicLayout } from './components/layout/PublicLayout';
import { AdminLayout } from './components/layout/AdminLayout';
import { CustomerLayout } from './components/layout/CustomerLayout';
import { DeliveryLayout } from './components/layout/DeliveryLayout';

import { HomePage } from './pages/public/HomePage';
import { ProductsPage } from './pages/public/ProductsPage';
import { QualityPage } from './pages/public/QualityPage';
import { AboutPage } from './pages/public/AboutPage';
import { ContactPage } from './pages/public/ContactPage';
import { LoginPage } from './pages/public/LoginPage';

import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminInventoryPage } from './pages/admin/AdminInventoryPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminCustomersPage } from './pages/admin/AdminCustomersPage';
import { AdminDeliveryPage } from './pages/admin/AdminDeliveryPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

import { CustomerStorefrontPage } from './pages/customer/CustomerStorefrontPage';
import { CustomerOrdersPage } from './pages/customer/CustomerOrdersPage';
import { CustomerAddressesPage } from './pages/customer/CustomerAddressesPage';
import { CustomerProfilePage } from './pages/customer/CustomerProfilePage';

import { DeliveryDashboardPage } from './pages/delivery/DeliveryDashboardPage';
import { DeliveryOrdersPage } from './pages/delivery/DeliveryOrdersPage';
import { DeliveryHistoryPage } from './pages/delivery/DeliveryHistoryPage';
import { NotFoundPage } from './pages/NotFoundPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <ProductsProvider>
      <OrdersProvider>
        <CartProvider>
          <DeliveryTrackingProvider>
            <BrowserRouter>
              <ScrollToTop />
              <Routes>
              {/* Public Website */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/quality" element={<QualityPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              {/* Admin Portal Shell */}
              <Route element={<AdminLayout />} path="/admin">
                <Route index element={<AdminDashboardPage />} />
                <Route path="inventory" element={<AdminInventoryPage />} />
                <Route path="products" element={<AdminProductsPage />} />
                <Route path="orders" element={<AdminOrdersPage />} />
                <Route path="customers" element={<AdminCustomersPage />} />
                <Route path="delivery" element={<AdminDeliveryPage />} />
                <Route path="reports" element={<AdminReportsPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>

              {/* Customer Portal Shell */}
              <Route path="/customer" element={<CustomerLayout />}>
                <Route index element={<CustomerStorefrontPage />} />
                <Route path="orders" element={<CustomerOrdersPage />} />
                <Route path="addresses" element={<CustomerAddressesPage />} />
                <Route path="profile" element={<CustomerProfilePage />} />
              </Route>

              {/* Delivery Portal Shell */}
              <Route path="/delivery" element={<DeliveryLayout />}>
                <Route index element={<DeliveryDashboardPage />} />
                <Route path="orders" element={<DeliveryOrdersPage />} />
                <Route path="history" element={<DeliveryHistoryPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </DeliveryTrackingProvider>
      </CartProvider>
    </OrdersProvider>
    </ProductsProvider>
  );
}
