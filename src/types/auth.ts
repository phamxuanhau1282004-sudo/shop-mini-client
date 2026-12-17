// ==========================================
// KIỂU DỮ LIỆU NGƯỜI DÙNG
// ==========================================

export type User = {

  // Thông tin cơ bản
  id: number;

  fullName: string;

  email: string;

  role: "customer" | "admin";

  // Thông tin cá nhân
  phone?: string | null;

  address?: string | null;

  avatarUrl?: string | null;

  createdAt?: string;

  // Kiểm tra tài khoản đã có mật khẩu chưa
  // false: Tài khoản Google chưa có mật khẩu
  hasPassword?: boolean;

};

// ==========================================
// DỮ LIỆU XÁC THỰC
// ==========================================

export type AuthResponse = {

  // Thông tin người dùng
  user: User;

  // JWT của Shop PXH
  token: string;

};