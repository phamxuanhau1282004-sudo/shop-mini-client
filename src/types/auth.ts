// Kiểu dữ liệu người dùng
export type User = {
  id: number;
  fullName: string;
  email: string;
  role: "customer" | "admin";

  // Thông tin cá nhân
  phone?: string | null;
  address?: string | null;
  avatarUrl?: string | null;
  createdAt?: string;
};

// Dữ liệu trả về khi đăng nhập
export type AuthResponse = {
  user: User;
  token: string;
};