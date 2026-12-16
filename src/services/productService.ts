// Import Axios instance dùng chung
import { api } from "./api";

// Import kiểu dữ liệu sản phẩm
import type { Product } from "../data/products";

// Import các kiểu dữ liệu API
import type {
  Category,
  ProductPage,
  ProductQuery,
} from "../types/api";

// ==========================================
// 1. LẤY DANH SÁCH SẢN PHẨM
// ==========================================

export async function getProducts(
  query: ProductQuery = {}
): Promise<ProductPage> {

  // Gọi API lấy danh sách sản phẩm
  const res = await api.get<ProductPage>(
    "/products",
    { params: query }
  );

  // Trả về dữ liệu phân trang
  return res.data;
}

// ==========================================
// 2. LẤY CHI TIẾT SẢN PHẨM
// ==========================================

export async function getProductById(
  id: number
): Promise<Product> {

  // Gọi API lấy sản phẩm theo ID
  const res = await api.get<Product>(
    `/products/${id}`
  );

  // Trả về thông tin sản phẩm
  return res.data;
}

// ==========================================
// 3. LẤY DANH SÁCH DANH MỤC
// ==========================================

export async function getCategories():
  Promise<Category[]> {

  // Gọi API lấy danh sách danh mục
  const res = await api.get("/categories");

  // Lấy dữ liệu từ Backend
  const data = res.data;

  // Kiểm tra Backend trả về mảng trực tiếp
  if (Array.isArray(data)) {
    return data;
  }

  // Kiểm tra Backend trả về đối tượng chứa items
  if (Array.isArray(data?.items)) {
    return data.items;
  }

  // Kiểm tra Backend trả về đối tượng chứa data
  if (Array.isArray(data?.data)) {
    return data.data;
  }

  // Kiểm tra Backend trả về đối tượng chứa categories
  if (Array.isArray(data?.categories)) {
    return data.categories;
  }

  // Báo lỗi nếu cấu trúc dữ liệu không hợp lệ
  throw new Error(
    "Dữ liệu danh mục từ API không hợp lệ"
  );
}
// Kiểu dữ liệu thêm hoặc sửa sản phẩm
export type ProductInput = {
  name: string;          // Tên sản phẩm
  price: number;         // Giá bán
  stock: number;         // Tồn kho
  categoryId: number;    // Mã danh mục
  image: string;         // Hình ảnh
  description: string;   // Mô tả
};

// ==========================================
// 1. THÊM SẢN PHẨM
// ==========================================

export async function createProduct(
  input: ProductInput
): Promise<Product> {

  // Gọi POST /api/products
  const res = await api.post<Product>(
    "/products",
    input
  );

  // Trả về sản phẩm vừa tạo
  return res.data;
}

// ==========================================
// 2. CẬP NHẬT SẢN PHẨM
// ==========================================

export async function updateProduct(
  id: number,
  input: ProductInput
): Promise<Product> {

  // Gọi PUT /api/products/:id
  const res = await api.put<Product>(
    `/products/${id}`,
    input
  );

  // Trả về sản phẩm đã cập nhật
  return res.data;
}

// ==========================================
// 3. XÓA SẢN PHẨM
// ==========================================

export async function deleteProduct(
  id: number
): Promise<void> {

  // Gọi DELETE /api/products/:id
  await api.delete(`/products/${id}`);
}