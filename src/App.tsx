// Import các thành phần định tuyến
import { Route, Routes } from "react-router";

// Import Layout khách hàng
import Layout from "./components/Layout";

// Import Layout quản trị
import AdminLayout from "./components/AdminLayout";

// Import Component bảo vệ trang
import ProtectedRoute
  from "./components/ProtectedRoute";

// Import các trang khách hàng
import HomePage from "./pages/HomePage";
import ProductDetailPage from "./pages/ProductDetailPage";
import CartPage from "./pages/CartPage";
import AboutPage from "./pages/AboutPage";
import NotFoundPage from "./pages/NotFoundPage";
import CategoryPage from "./pages/CategoryPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrderSuccessPage from "./pages/OrderSuccessPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import MyOrdersPage from "./pages/MyOrdersPage";

// Import các trang quản trị
import DashboardPage
  from "./pages/admin/DashboardPage";

import AdminProductsPage
  from "./pages/admin/AdminProductsPage";

import AdminCategoriesPage
  from "./pages/admin/AdminCategoriesPage";

// Trang quản lý đơn hàng
import AdminOrdersPage
  from "./pages/admin/AdminOrdersPage";

// Trang quản lý khách hàng
import AdminCustomersPage
  from "./pages/admin/AdminCustomersPage";

// Import trang thông tin tài khoản
import AccountPage from "./pages/AccountPage";

// Import CSS chung
import "./App.css";

// Component tạm cho các trang sắp phát triển
function AdminComingSoon({
  title,
}: {
  title: string;
}) {
  return (
    <section className="pxh-dashboard-card">
      <h3>{title}</h3>
      <p>
        Chức năng sẽ được cập nhật ở giai đoạn tiếp theo.
      </p>
    </section>
  );
}

// ==========================================
// COMPONENT ĐỊNH TUYẾN CHÍNH
// ==========================================

export default function App() {

  return (
    <Routes>

      {/* ==================================
          1. GIAO DIỆN KHÁCH HÀNG
          ================================== */}

      <Route element={<Layout />}>

        {/* Trang chủ */}
        <Route index element={<HomePage />} />

        {/* Chi tiết sản phẩm */}
        <Route
          path="products/:id"
          element={<ProductDetailPage />}
        />

        {/* Danh mục sản phẩm */}
        <Route
          path="category/:name"
          element={<CategoryPage />}
        />

        {/* Giỏ hàng */}
        <Route
          path="cart"
          element={<CartPage />}
        />

        {/* Trang giới thiệu */}
        <Route
          path="about"
          element={<AboutPage />}
        />

        {/* Trang đăng nhập */}
        <Route
          path="login"
          element={<LoginPage />}
        />

        {/* Trang đăng ký */}
        <Route
          path="register"
          element={<RegisterPage />}
        />

        {/* Thanh toán - yêu cầu đăng nhập */}
        <Route
          path="checkout"
          element={
            <ProtectedRoute>
              <CheckoutPage />
            </ProtectedRoute>
          }
        />

        {/* Chi tiết đơn hàng */}
        <Route
          path="orders/:id"
          element={
            <ProtectedRoute>
              <OrderSuccessPage />
            </ProtectedRoute>
          }
        />

        {/* Lịch sử đơn hàng */}
        <Route
          path="my-orders"
          element={
            <ProtectedRoute>
              <MyOrdersPage />
            </ProtectedRoute>
          }
        />

        {/* Trang không tồn tại */}
        <Route
          path="*"
          element={<NotFoundPage />}
        />
        {/* Trang thông tin tài khoản */}
        <Route
          path="account"
          element={
            <ProtectedRoute>
              <AccountPage />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* ==================================
          2. GIAO DIỆN QUẢN TRỊ
          CHỈ ADMIN ĐƯỢC TRUY CẬP
          ================================== */}

          <Route
            path="admin"
            element={
              <ProtectedRoute role="admin">
                <AdminLayout />
              </ProtectedRoute>
            }
          >

            <Route
              index
              element={<DashboardPage />}
            />

            <Route
              path="categories"
              element={<AdminCategoriesPage />}
            />

            <Route
              path="products"
              element={<AdminProductsPage />}
            />

            <Route
              path="orders"
              element={<AdminOrdersPage />}
            />

            <Route
              path="customers"
              element={<AdminCustomersPage />}
            />

            <Route
              path="*"
              element={<NotFoundPage />}
            />

          </Route>

    </Routes>
  );
}