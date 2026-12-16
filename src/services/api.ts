// Import thư viện Axios
import axios from "axios";

// Tạo Axios instance dùng chung cho toàn bộ ứng dụng
export const api = axios.create({

  // Lấy địa chỉ Backend từ file .env
  baseURL: import.meta.env.VITE_API_URL,

  // Thời gian chờ tối đa là 10 giây
  timeout: 10000,

});

// Tên khóa lưu JWT trong localStorage
export const TOKEN_KEY = "shopmini-token";

// Interceptor chạy trước khi gửi request
api.interceptors.request.use((config) => {

  // Lấy token từ localStorage
  const token = localStorage.getItem(TOKEN_KEY);

  // Kiểm tra người dùng đã có token chưa
  if (token) {

    // Gắn token vào Authorization header
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Trả về cấu hình request đã cập nhật
  return config;
});

// Hàm chuyển lỗi API thành thông báo dễ hiểu
export function getErrorMessage(err: unknown): string {

  // Kiểm tra lỗi có phải do Axios tạo ra không
  if (axios.isAxiosError(err)) {

    // Lấy nội dung phản hồi lỗi từ Backend
    const data = err.response?.data;

    // Kiểm tra các lỗi validation do Backend trả về
    if (Array.isArray(data?.errors) && data.errors.length) {

      // Nối các thông báo lỗi thành một chuỗi
      return data.errors
        .map((e: { message: string }) => e.message)
        .join("; ");
    }

    // Trả về thông báo lỗi từ Backend
    if (typeof data?.message === "string") {
      return data.message;
    }

    // Kiểm tra lỗi không kết nối được Backend
    if (err.code === "ERR_NETWORK") {
      return "Không kết nối được máy chủ. Back-end đã chạy chưa?";
    }

    // Kiểm tra lỗi quá thời gian chờ
    if (err.code === "ECONNABORTED") {
      return "Máy chủ phản hồi quá lâu. Vui lòng kiểm tra lại.";
    }

    // Trả về thông báo lỗi mặc định của Axios
    return err.message;
  }

  // Xử lý các lỗi JavaScript thông thường
  if (err instanceof Error) {
    return err.message;
  }

  // Thông báo khi không xác định được lỗi
  return "Đã có lỗi xảy ra";
}