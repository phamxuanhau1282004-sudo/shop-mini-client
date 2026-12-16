// Import các thành phần định tuyến
import { Route, Routes } from "react-router";

// Import Layout dùng chung
import Layout from "./components/Layout";

// Import các trang đã thực hiện ở Lab 4
import HomePage from "./pages/HomePage";
import ProductDetailPage from "./pages/ProductDetailPage";
import CartPage from "./pages/CartPage";
import AboutPage from "./pages/AboutPage";
import NotFoundPage from "./pages/NotFoundPage";
import CategoryPage from "./pages/CategoryPage";

// Import các trang đã thực hiện ở Lab 7
import CheckoutPage from "./pages/CheckoutPage";
import OrderSuccessPage from "./pages/OrderSuccessPage";

// LAB 8: Import component bảo vệ trang
import ProtectedRoute from "./components/ProtectedRoute";

// LAB 8: Import trang đăng nhập
import LoginPage from "./pages/LoginPage";

// LAB 8: Import trang đăng ký
import RegisterPage from "./pages/RegisterPage";

// LAB 8: Import trang đơn hàng của tôi
import MyOrdersPage from "./pages/MyOrdersPage";

// LAB 8: Import trang quản trị sản phẩm
import AdminProductsPage from "./pages/admin/AdminProductsPage";

// Import CSS toàn ứng dụng
import "./App.css";


// ==========================================
// COMPONENT ĐỊNH TUYẾN CHÍNH
// ==========================================

function App() {

  return (
    <Routes>

      {/* Tất cả các trang dùng chung Header và Footer */}
      <Route element={<Layout />}>


        {/* ==========================================
            1. CÁC TRANG CÔNG KHAI
            KHÔNG YÊU CẦU ĐĂNG NHẬP
            ========================================== */}

        {/* Trang chủ */}
        <Route
          index
          element={<HomePage />}
        />

        {/* Trang chi tiết sản phẩm */}
        <Route
          path="products/:id"
          element={<ProductDetailPage />}
        />

        {/* Trang danh mục sản phẩm */}
        <Route
          path="category/:name"
          element={<CategoryPage />}
        />

        {/* Trang giỏ hàng */}
        <Route
          path="cart"
          element={<CartPage />}
        />

        {/* Trang giới thiệu */}
        <Route
          path="about"
          element={<AboutPage />}
        />


        {/* ==========================================
            2. LAB 8 - ĐĂNG NHẬP VÀ ĐĂNG KÝ
            ========================================== */}

        {/* Trang đăng nhập tài khoản */}
        <Route
          path="login"
          element={<LoginPage />}
        />

        {/* Trang đăng ký tài khoản */}
        <Route
          path="register"
          element={<RegisterPage />}
        />


        {/* ==========================================
            3. CÁC TRANG YÊU CẦU ĐĂNG NHẬP
            CUSTOMER VÀ ADMIN ĐỀU ĐƯỢC TRUY CẬP
            ========================================== */}

        {/* Trang nhập thông tin giao hàng */}
        <Route
          path="checkout"
          element={

            // Kiểm tra người dùng đã đăng nhập chưa
            <ProtectedRoute>

              {/* Hiển thị trang đặt hàng */}
              <CheckoutPage />

            </ProtectedRoute>

          }
        />

        {/* Trang xác nhận và chi tiết đơn hàng */}
        <Route
          path="orders/:id"
          element={

            // Yêu cầu đăng nhập để xem đơn hàng
            <ProtectedRoute>

              {/* Hiển thị thông tin đơn hàng */}
              <OrderSuccessPage />

            </ProtectedRoute>

          }
        />

        {/* Trang đơn hàng của tôi */}
        <Route
          path="my-orders"
          element={

            // Chỉ người dùng đã đăng nhập được truy cập
            <ProtectedRoute>

              {/* Hiển thị danh sách đơn hàng cá nhân */}
              <MyOrdersPage />

            </ProtectedRoute>

          }
        />


        {/* ==========================================
            4. LAB 8 - CÁC TRANG QUẢN TRỊ
            CHỈ ADMIN ĐƯỢC TRUY CẬP
            ========================================== */}

        {/* Trang quản trị sản phẩm */}
        <Route
          path="admin/products"
          element={

            // Kiểm tra đăng nhập và quyền Admin
            <ProtectedRoute role="admin">

              {/* Hiển thị chức năng thêm, sửa, xóa sản phẩm */}
              <AdminProductsPage />

            </ProtectedRoute>

          }
        />


        {/* ==========================================
            5. TRANG LỖI 404
            ========================================== */}

        {/* Hiển thị khi đường dẫn không tồn tại */}
        <Route
          path="*"
          element={<NotFoundPage />}
        />


      </Route>

    </Routes>
  );

}

// Xuất App cho main.tsx sử dụng
export default App;