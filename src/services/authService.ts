// Import Axios instance
import { api } from "./api";

// Import kiểu dữ liệu xác thực
import type {
  AuthResponse,
  User,
} from "../types/auth";

// ==========================================
// 1. ĐĂNG NHẬP
// ==========================================

export async function login(
  email: string,
  password: string
): Promise<AuthResponse> {

  // Gửi thông tin đăng nhập lên Backend
  const res = await api.post<AuthResponse>(
    "/auth/login",
    { email, password }
  );

  // Trả về người dùng và JWT
  return res.data;
}

// ==========================================
// 2. ĐĂNG KÝ
// ==========================================

export async function register(
  fullName: string,
  email: string,
  password: string
): Promise<AuthResponse> {

  // Gửi thông tin đăng ký lên Backend
  const res = await api.post<AuthResponse>(
    "/auth/register",
    { fullName, email, password }
  );

  // Trả về người dùng và JWT
  return res.data;
}

// ==========================================
// 3. LẤY THÔNG TIN NGƯỜI DÙNG
// ==========================================

export async function getMe(): Promise<User> {

  // Gọi API tài khoản hiện tại
  const res = await api.get<User>("/auth/me");

  // Trả về thông tin người dùng
  return res.data;
}

// ==========================================
// ĐĂNG NHẬP BẰNG GOOGLE
// ==========================================

export async function loginWithGoogle(
  credential: string
): Promise<AuthResponse> {

  // Gửi Google ID Token đến Backend
  const res = await api.post<AuthResponse>(

    "/auth/google",

    {
      credential,
    }

  );

  // Trả thông tin tài khoản và JWT
  return res.data;

}