import { useContext } from "react";
import { CartContext } from "../context/cart-context";

// Hook dùng để truy cập giỏ hàng
export function useCart() {

  // Lấy dữ liệu từ Context
  const ctx = useContext(CartContext);

  // Kiểm tra component đã được bọc Provider chưa
  if (!ctx) {
    throw new Error(
      "useCart phải được dùng bên trong CartProvider"
    );
  }

  // Trả về dữ liệu và các hàm của giỏ hàng
  return ctx;
}