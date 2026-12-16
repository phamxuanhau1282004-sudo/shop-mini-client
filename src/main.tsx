import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// Import React Router
import { BrowserRouter } from "react-router";

// Import Provider quản lý giỏ hàng
import { CartProvider } from "./context/CartContext";

import "./index.css";
import App from "./App";

// Import Provider xác thực
import { AuthProvider }
  from "./context/AuthContext";

// Khởi tạo ứng dụng React
createRoot(document.getElementById("root")!).render(
  <StrictMode>

    {/* Cho phép ứng dụng điều hướng nhiều trang */}
    <BrowserRouter>

  {/* Quản lý đăng nhập và phân quyền */}
  <AuthProvider>

    {/* Giữ nguyên Provider giỏ hàng của Lab 4 */}
    <CartProvider>

      {/* Ứng dụng ShopMini */}
      <App />

    </CartProvider>

  </AuthProvider>

</BrowserRouter>

  </StrictMode>
);