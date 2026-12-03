import type { Product } from "../data/products";

// Đường dẫn API giả lập
const DATA_URL = "/data/products.json";

// ==========================================
// 1. LẤY TOÀN BỘ SẢN PHẨM
// ==========================================

export async function getProducts(): Promise<Product[]> {

  // Gửi yêu cầu lấy dữ liệu
  const res = await fetch(DATA_URL);

  // Kiểm tra lỗi phản hồi
  if (!res.ok) {
    throw new Error(
      `Không tải được danh sách sản phẩm (${res.status})`
    );
  }

  // Chuyển dữ liệu JSON sang mảng Product
  return res.json();
}


// ==========================================
// 2. LẤY SẢN PHẨM THEO ID
// ==========================================

export async function getProductById(
  id: number
): Promise<Product | undefined> {

  // Lấy toàn bộ danh sách
  const products = await getProducts();

  // Tìm sản phẩm có ID tương ứng
  return products.find((p) => p.id === id);
}