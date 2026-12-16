// Import hàm tạo Context
import { createContext } from "react";

// Import kiểu dữ liệu người dùng
import type { User } from "../types/auth";

// Khai báo dữ liệu AuthContext
export type AuthContextValue = {

  // Người dùng đang đăng nhập
  user: User | null;

  // Trạng thái kiểm tra đăng nhập
  loading: boolean;

  // Hàm đăng nhập
  login: (
    email: string,
    password: string
  ) => Promise<User>;

  // Hàm đăng ký
  register: (
    fullName: string,
    email: string,
    password: string
  ) => Promise<User>;

  // Hàm đăng xuất
  logout: () => void;
};

// Tạo Context xác thực
export const AuthContext =
  createContext<AuthContextValue | null>(null);