// Import Axios instance
import { api } from "./api";

// Import các kiểu dữ liệu
import type {
  Category,
  ProductQuery,
  ProductPage,
  ProductDetail,
} from "../types/api";

// Kiểu dữ liệu thêm và sửa sản phẩm
export type ProductInput = {
  name: string;
  price: number;
  stock: number;
  categoryId: number;
  image: string;
  description: string;
  images?: string[];
};

// ==========================================
// 1. LẤY DANH SÁCH SẢN PHẨM
// ==========================================

export async function getProducts(
  query: ProductQuery = {}
): Promise<ProductPage> {

  const res = await api.get<ProductPage>(
    "/products",
    {
      params: query,
    }
  );

  return res.data;
}

// ==========================================
// 2. LẤY CHI TIẾT SẢN PHẨM
// ==========================================

export async function getProductById(
  id: number
): Promise<ProductDetail> {

  const res = await api.get<ProductDetail>(
    `/products/${id}`
  );

  return res.data;
}

// ==========================================
// 3. LẤY DANH MỤC
// ==========================================

export async function getCategories():
  Promise<Category[]> {

  const res = await api.get<Category[]>(
    "/categories"
  );

  return res.data;
}

// ==========================================
// 4. THÊM SẢN PHẨM
// ==========================================

export async function createProduct(
  input: ProductInput
): Promise<ProductDetail> {

  const res = await api.post<ProductDetail>(
    "/products",
    input
  );

  return res.data;
}

// ==========================================
// 5. CẬP NHẬT SẢN PHẨM
// ==========================================

export async function updateProduct(
  id: number,
  input: ProductInput
): Promise<ProductDetail> {

  const res = await api.put<ProductDetail>(
    `/products/${id}`,
    input
  );

  return res.data;
}

// ==========================================
// 6. XÓA SẢN PHẨM
// ==========================================

export async function deleteProduct(
  id: number
): Promise<void> {

  await api.delete(`/products/${id}`);
}