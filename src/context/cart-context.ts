import { createContext } from "react";

import type { Product } from "../data/products";
import type { CartItem } from "../utils/cart";

// Kiểu dữ liệu của Context giỏ hàng
export type CartContextValue = {

  // Danh sách sản phẩm
  items: CartItem[];

  // Tổng số lượng
  count: number;

  // Tổng tiền
  total: number;

  // Hàm thêm sản phẩm
  add: (product: Product, quantity?: number) => void;

  // Hàm thay đổi số lượng
  changeQuantity: (
    productId: number,
    quantity: number
  ) => void;

  // Hàm xóa một sản phẩm
  remove: (productId: number) => void;

  // Hàm xóa hết
  clear: () => void;
};

// Khởi tạo Context
export const CartContext =
  createContext<CartContextValue | null>(null);