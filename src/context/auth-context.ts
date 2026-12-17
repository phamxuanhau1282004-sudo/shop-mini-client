// Import hàm tạo Context
import { createContext } from "react";

// Import kiểu dữ liệu User
import type { User } from "../types/auth";

// Khai báo kiểu dữ liệu AuthContext
export type AuthContextValue = {
  // Người dùng hiện tại
  user: User | null;

  // Trạng thái kiểm tra đăng nhập
  loading: boolean;

  // Đăng nhập có tùy chọn ghi nhớ
  login: (
    email: string,
    password: string,
    remember?: boolean
  ) => Promise<User>;

  // Hàm đăng nhập bằng Google
  loginWithGoogle: (
    credential: string,
    remember?: boolean
  ) => Promise<User>;

  // Đăng ký tài khoản
  register: (
    fullName: string,
    email: string,
    password: string
  ) => Promise<User>;

  // Cập nhật tài khoản sau khi chỉnh sửa
  updateUser: (account: User) => void;

  // Đăng xuất
  logout: () => void;
};

// Tạo Context xác thực
export const AuthContext =
  createContext<AuthContextValue | null>(null);