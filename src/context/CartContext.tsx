import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import type { Product } from "../data/products";
import type { CartItem } from "../utils/cart";

// Sử dụng lại các hàm Lab 2
import {
  addToCart,
  calcTotal,
  countItems,
  removeFromCart,
  updateQuantity,
} from "../utils/cart";

import { CartContext } from "./cart-context";
import type { CartContextValue } from "./cart-context";

// Khóa lưu dữ liệu giỏ hàng trong trình duyệt
const STORAGE_KEY = "shopmini-cart";


// ==========================================
// 1. ĐỌC GIỎ HÀNG TỪ LOCALSTORAGE
// ==========================================

function loadCart(): CartItem[] {

  try {

    // Lấy dữ liệu đã lưu
    const saved = localStorage.getItem(STORAGE_KEY);

    // Không có dữ liệu thì trả về giỏ trống
    if (!saved) return [];

    // Chuyển chuỗi JSON thành dữ liệu
    const parsed = JSON.parse(saved);

    // Kiểm tra dữ liệu phải là mảng
    return Array.isArray(parsed) ? parsed : [];

  } catch {

    // Dữ liệu lỗi thì sử dụng giỏ hàng rỗng
    return [];
  }
}


// ==========================================
// 2. PROVIDER QUẢN LÝ GIỎ HÀNG
// ==========================================

export function CartProvider({
  children,
}: {
  children: ReactNode;
}) {

  // Khởi tạo giỏ hàng từ localStorage
  const [items, setItems] = useState<CartItem[]>(loadCart);


  // ========================================
  // 3. LƯU GIỎ HÀNG KHI STATE THAY ĐỔI
  // ========================================

  useEffect(() => {
    try {

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(items)
      );

    } catch (error) {
      console.error("Không lưu được giỏ hàng:", error);
    }
  }, [items]);


  // ========================================
  // 4. THÊM SẢN PHẨM
  // ========================================

  const add = (
    product: Product,
    quantity: number = 1
  ) => {

    // Kiểm tra số lượng hợp lệ
    if (
      product.stock <= 0 ||
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      return;
    }

    setItems((prev) => {

      // Tìm sản phẩm đã có trong giỏ
      const existing = prev.find(
        (item) => item.product.id === product.id
      );

      // Số lượng hiện tại trong giỏ
      const current = existing?.quantity ?? 0;

      // Số lượng còn được phép thêm
      const remaining = Math.max(
        0,
        product.stock - current
      );

      // Không cho thêm vượt tồn kho
      const safeQuantity = Math.min(
        quantity,
        remaining
      );

      if (safeQuantity <= 0) return prev;

      // Sử dụng lại addToCart của Lab 2
      return addToCart(
        prev,
        product,
        safeQuantity
      );
    });
  };


  // ========================================
  // 5. THAY ĐỔI SỐ LƯỢNG
  // ========================================

  const changeQuantity = (
    productId: number,
    quantity: number
  ) => {

    if (!Number.isInteger(quantity)) return;

    setItems((prev) => {

      // Tìm sản phẩm trong giỏ
      const item = prev.find(
        (p) => p.product.id === productId
      );

      if (!item) return prev;

      // Giới hạn số lượng theo tồn kho
      const safeQuantity = Math.max(
        0,
        Math.min(quantity, item.product.stock)
      );

      // Giảm về 0 sẽ xóa sản phẩm
      return updateQuantity(
        prev,
        productId,
        safeQuantity
      );
    });
  };


  // ========================================
  // 6. XÓA MỘT SẢN PHẨM
  // ========================================

  const remove = (productId: number) => {
    setItems((prev) =>
      removeFromCart(prev, productId)
    );
  };


  // ========================================
  // 7. XÓA TOÀN BỘ GIỎ HÀNG
  // ========================================

  const clear = () => {
    setItems([]);
  };


  // ========================================
  // 8. DỮ LIỆU CHIA SẺ QUA CONTEXT
  // ========================================

  const value: CartContextValue = {
    items,
    count: countItems(items),
    total: calcTotal(items),
    add,
    changeQuantity,
    remove,
    clear,
  };


  // ========================================
  // 9. CUNG CẤP CONTEXT CHO COMPONENT CON
  // ========================================

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}