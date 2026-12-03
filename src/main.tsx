import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// Import React Router
import { BrowserRouter } from "react-router";

// Import Provider quản lý giỏ hàng
import { CartProvider } from "./context/CartContext";

import "./index.css";
import App from "./App";

// Khởi tạo ứng dụng React
createRoot(document.getElementById("root")!).render(
  <StrictMode>

    {/* Cho phép ứng dụng điều hướng nhiều trang */}
    <BrowserRouter>

      {/* Chia sẻ giỏ hàng cho toàn bộ ứng dụng */}
      <CartProvider>
        <App />
      </CartProvider>

    </BrowserRouter>

  </StrictMode>
);