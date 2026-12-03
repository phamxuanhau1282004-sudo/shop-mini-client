import type { Product } from "../data/products";

export type CartItem = {
  product: Product;
  quantity: number;
};

// 1. Thêm sản phẩm vào giỏ hàng
export function addToCart(
  cart: CartItem[],
  product: Product,
  quantity: number = 1
): CartItem[] {

  // Kiểm tra số lượng hợp lệ
  if (!Number.isInteger(quantity) || quantity <= 0) {
    return cart;
  }

  // Kiểm tra sản phẩm đã có trong giỏ
  const existing = cart.find(
    (item) => item.product.id === product.id
  );

  // Nếu đã có thì tăng số lượng
  if (existing) {
    return cart.map((item) =>
      item.product.id === product.id
        ? {
            ...item,
            quantity: item.quantity + quantity,
          }
        : item
    );
  }

  // Nếu chưa có thì thêm sản phẩm mới
  return [...cart, { product, quantity }];
}

// 2. Xóa sản phẩm khỏi giỏ hàng
export function removeFromCart(
  cart: CartItem[],
  productId: number
): CartItem[] {
  return cart.filter(
    (item) => item.product.id !== productId
  );
}

// 3. Cập nhật số lượng sản phẩm
export function updateQuantity(
  cart: CartItem[],
  productId: number,
  quantity: number
): CartItem[] {
  if (quantity <= 0) {
    return removeFromCart(cart, productId);
  }

  return cart.map((item) =>
    item.product.id === productId
      ? { ...item, quantity }
      : item
  );
}

// 4. Đếm tổng số lượng sản phẩm
export function countItems(
  cart: CartItem[]
): number {
  return cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );
}

// 5. Tính tổng tiền giỏ hàng
export function calcTotal(
  cart: CartItem[]
): number {
  return cart.reduce(
    (sum, item) =>
      sum + item.product.price * item.quantity,
    0
  );
}