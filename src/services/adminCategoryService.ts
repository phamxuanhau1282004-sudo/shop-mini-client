// Import Axios instance
import { api } from "./api";

// Import kiểu dữ liệu
import type {
  AdminCategory,
  CategoryInput,
} from "../types/category";

// Lấy danh sách danh mục
export async function getCategories() {
  const res = await api.get<AdminCategory[]>(
    "/admin/categories"
  );

  return res.data;
}

// Lấy chi tiết danh mục
export async function getCategoryById(id: number) {
  const res = await api.get<AdminCategory>(
    `/admin/categories/${id}`
  );

  return res.data;
}

// Thêm danh mục
export async function createCategory(
  input: CategoryInput
) {
  const res = await api.post<AdminCategory>(
    "/admin/categories",
    input
  );

  return res.data;
}

// Cập nhật danh mục
export async function updateCategory(
  id: number,
  input: CategoryInput
) {
  const res = await api.put<AdminCategory>(
    `/admin/categories/${id}`,
    input
  );

  return res.data;
}

// Xóa danh mục
export async function deleteCategory(id: number) {
  await api.delete(
    `/admin/categories/${id}`
  );
}