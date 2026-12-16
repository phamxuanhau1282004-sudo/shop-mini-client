// Import Axios instance
import { api } from "./api";

// Hàm tải một hình ảnh lên Backend
export async function uploadImage(
  file: File
): Promise<string> {

  // Tạo FormData gửi file
  const formData = new FormData();

  // Tên trường phải trùng với Multer
  formData.append("image", file);

  // Gọi API upload
  const response = await api.post<{
    url: string;
  }>(
    "/uploads/image",
    formData,
    {
      timeout: 30000,
    }
  );

  // Trả về URL hình ảnh
  return response.data.url;
}