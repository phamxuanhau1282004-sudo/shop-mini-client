// Import Hook React
import { useEffect, useState } from "react";

// Import Axios để kiểm tra lỗi HTTP
import axios from "axios";

// Import kiểu dữ liệu
import type { ReactNode } from "react";
import type { User } from "../types/auth";

// Import Context xác thực
import { AuthContext } from "./auth-context";

// Import các API tài khoản
import * as authService from "../services/authService";

// Import các hàm quản lý token
import {
  getToken,
  saveToken,
  clearToken,
} from "../services/api";

// Component cung cấp AuthContext
export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  // Người dùng hiện tại
  const [user, setUser] = useState<User | null>(null);

  // Kiểm tra token khi mở ứng dụng
  const [loading, setLoading] = useState(
    () => Boolean(getToken())
  );

  // ==========================================
  // 1. KHÔI PHỤC PHIÊN ĐĂNG NHẬP
  // ==========================================

  useEffect(() => {
    const token = getToken();

    // Không có token thì không gọi API
    if (!token) return;

    let active = true;

    // Lấy thông tin tài khoản hiện tại
    authService
      .getMe()

      .then((data) => {
        // Không ghi đè phiên đăng nhập mới
        if (active && getToken() === token) {
          setUser(data);
        }
      })

      .catch((err: unknown) => {
        if (active && getToken() === token) {
          // Chỉ xóa token khi Backend từ chối xác thực
          if (
            axios.isAxiosError(err) &&
            err.response?.status === 401
          ) {
            clearToken();
          }

          setUser(null);
        }
      })

      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    // Cleanup khi component bị hủy
    return () => {
      active = false;
    };
  }, []);

  // ==========================================
  // 2. LƯU PHIÊN ĐĂNG NHẬP
  // ==========================================

  const saveSession = (
    token: string,
    account: User,
    remember: boolean
  ) => {
    // Lưu token theo tùy chọn ghi nhớ
    saveToken(token, remember);

    // Cập nhật tài khoản
    setUser(account);
    setLoading(false);

    return account;
  };

  // ==========================================
  // 3. ĐĂNG NHẬP
  // ==========================================

  const login = async (
    email: string,
    password: string,
    remember = false
  ) => {
    // Gọi API đăng nhập như Lab 8
    const { token, user: account } =
      await authService.login(email, password);

    // Lưu phiên đăng nhập
    return saveSession(token, account, remember);
  };

  // ==========================================
  // ĐĂNG NHẬP BẰNG GOOGLE
  // ==========================================

  const loginWithGoogle = async (

    credential: string,

    remember = false

  ) => {

    // Gửi Google Token đến Backend
    const { token, user: account } =
      await authService.loginWithGoogle(
        credential
      );

    // Sử dụng lại chức năng ghi nhớ đăng nhập
    return saveSession(
      token,
      account,
      remember
    );

  };

  // ==========================================
  // 4. ĐĂNG KÝ
  // ==========================================

  const register = async (
    fullName: string,
    email: string,
    password: string
  ) => {
    // Gọi API đăng ký
    const { token, user: account } =
      await authService.register(
        fullName,
        email,
        password
      );

    // Tự động đăng nhập sau khi đăng ký
    // Mặc định không ghi nhớ lâu dài
    return saveSession(token, account, false);
  };

  // ==========================================
  // 5. ĐĂNG XUẤT
  // ==========================================

  const logout = () => {
    // Xóa token trong cả hai bộ nhớ
    clearToken();

    // Xóa thông tin tài khoản
    setUser(null);
    setLoading(false);
  };

// Cập nhật thông tin tài khoản trong Context
const updateUser = (account: User) => {

  setUser((previous) => {

    // Chỉ cập nhật tài khoản hiện tại
    if (!previous || previous.id !== account.id) {
      return previous;
    }

    return account;

  });

};

  // ==========================================
  // 6. CUNG CẤP CONTEXT
  // ==========================================

  return (
    <AuthContext.Provider
  value={{
    user,
    loading,
    login,
    loginWithGoogle,
    register,
    logout,
    updateUser,
  }}
>
  {children}
</AuthContext.Provider>
  );
}