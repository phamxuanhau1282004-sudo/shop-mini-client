// Import các thành phần điều hướng
import { Route, Routes } from "react-router";

// Import khung giao diện
import Layout from "./components/Layout";

// Import các trang
import HomePage from "./pages/HomePage";
import ProductDetailPage from "./pages/ProductDetailPage";
import CartPage from "./pages/CartPage";
import AboutPage from "./pages/AboutPage";
import NotFoundPage from "./pages/NotFoundPage";
import CategoryPage from "./pages/CategoryPage";

// Import CSS
import "./App.css";

function App() {
  return (
    <Routes>

      {/* Các trang sử dụng chung Layout */}
      <Route element={<Layout />}>

        {/* Trang chủ */}
        <Route index element={<HomePage />} />

        {/* Trang chi tiết sản phẩm */}
        <Route
          path="products/:id"
          element={<ProductDetailPage />}
        />

        {/* Trang giỏ hàng */}
        <Route path="cart" element={<CartPage />} />

        {/* Trang giới thiệu */}
        <Route path="about" element={<AboutPage />} />

        {/* Bài tập 1: Trang sản phẩm theo danh mục */}
        <Route
          path="category/:name"
          element={<CategoryPage />}
        />

        {/* Trang lỗi 404 */}
        <Route path="*" element={<NotFoundPage />} />

      </Route>

    </Routes>
  );
}

export default App;