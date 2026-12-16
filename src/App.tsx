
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

// Import hai trang mới của Lab 7
import CheckoutPage from "./pages/CheckoutPage";
import OrderSuccessPage from "./pages/OrderSuccessPage";

// Import CSS toàn ứng dụng
import "./App.css";

// Component định tuyến chính
function App() {

  return (
    <Routes>

      {/* Tất cả các trang dùng chung Header và Footer */}
      <Route element={<Layout />}>

        {/* Trang chủ */}
        <Route index element={<HomePage />} />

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

        {/* Lab 7: Trang nhập thông tin giao hàng */}
        <Route
          path="checkout"
          element={<CheckoutPage />}
        />

        {/* Lab 7: Trang xác nhận đơn hàng */}
        <Route
          path="orders/:id"
          element={<OrderSuccessPage />}
        />

        {/* Trang giới thiệu */}
        <Route
          path="about"
          element={<AboutPage />}
        />

        {/* Trang lỗi 404 */}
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
