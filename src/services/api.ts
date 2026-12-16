// Import thư viện Axios
import axios from "axios";

// Tạo Axios instance dùng chung
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
});

// Tên khóa lưu JWT
export const TOKEN_KEY = "shopmini-token";

// ==========================================
// 1. QUẢN LÝ TOKEN
// ==========================================

// Lấy token từ bộ nhớ trình duyệt
export function getToken(): string | null {
  return (
    sessionStorage.getItem(TOKEN_KEY) ??
    localStorage.getItem(TOKEN_KEY)
  );
}

// Xóa token trong cả hai bộ nhớ
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
}

// Lưu token theo lựa chọn ghi nhớ đăng nhập
export function saveToken(
  token: string,
  remember: boolean
) {
  // Xóa token cũ trước khi lưu phiên mới
  clearToken();

  if (remember) {
    // Ghi nhớ đăng nhập
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    // Chỉ lưu trong phiên của tab
    sessionStorage.setItem(TOKEN_KEY, token);
  }
}

// ==========================================
// 2. REQUEST INTERCEPTOR
// ==========================================

api.interceptors.request.use((config) => {
  // Lấy JWT hiện tại
  const token = getToken();

  // Tự động gắn token vào request
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// ==========================================
// 3. XỬ LÝ THÔNG BÁO LỖI
// ==========================================

export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data;

    // Lỗi kiểm tra dữ liệu từ Backend
    if (Array.isArray(data?.errors) && data.errors.length) {
      return data.errors
        .map((e: { message: string }) => e.message)
        .join("; ");
    }

    // Thông báo lỗi từ Backend
    if (typeof data?.message === "string") {
      return data.message;
    }

    // Lỗi kết nối
    if (err.code === "ERR_NETWORK") {
      return "Không kết nối được máy chủ. Back-end đã chạy chưa?";
    }

    // Lỗi quá thời gian chờ
    if (err.code === "ECONNABORTED") {
      return "Máy chủ phản hồi quá lâu. Vui lòng thử lại.";
    }

    return err.message;
  }

  if (err instanceof Error) {
    return err.message;
  }

  return "Đã có lỗi xảy ra";
}