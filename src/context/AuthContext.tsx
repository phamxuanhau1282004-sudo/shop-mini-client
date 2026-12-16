// Import các Hook React
import { useEffect, useState } from "react";

// Import kiểu dữ liệu children
import type { ReactNode } from "react";

// Import kiểu dữ liệu người dùng
import type { User } from "../types/auth";

// Import Context xác thực
import {
  AuthContext,
} from "./auth-context";

// Import các hàm gọi API tài khoản
import * as authService
  from "../services/authService";

// Import tên khóa lưu token
import { TOKEN_KEY } from "../services/api";

// Component cung cấp AuthContext cho ứng dụng
export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {

  // State lưu tài khoản hiện tại
  const [user, setUser] =
    useState<User | null>(null);

  // Kiểm tra token khi khởi tạo ứng dụng
  const [loading, setLoading] = useState(
    () => Boolean(localStorage.getItem(TOKEN_KEY))
  );

  // ==========================================
  // 1. KHÔI PHỤC PHIÊN ĐĂNG NHẬP
  // ==========================================

  useEffect(() => {

    // Lấy token hiện tại
    const token = localStorage.getItem(TOKEN_KEY);

    // Nếu không có token thì không gọi API
    if (!token) return;

    // Kiểm soát kết quả bất đồng bộ
    let active = true;

    // Gọi API lấy thông tin người dùng
    authService.getMe()

      // Khôi phục tài khoản đăng nhập
      .then((data) => {
        if (
          active &&
          localStorage.getItem(TOKEN_KEY) === token
        ) {
          setUser(data);
        }
      })

      // Xử lý khi không khôi phục được phiên đăng nhập
      .catch(() => {
        if (
          active &&
          localStorage.getItem(TOKEN_KEY) === token
        ) {

          // Xóa token không sử dụng được
          localStorage.removeItem(TOKEN_KEY);

          // Xóa người dùng hiện tại
          setUser(null);
        }
      })

      // Kết thúc trạng thái kiểm tra đăng nhập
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
    account: User
  ) => {

    // Lưu JWT vào localStorage
    localStorage.setItem(TOKEN_KEY, token);

    // Lưu thông tin tài khoản
    setUser(account);

    // Trả về tài khoản hiện tại
    return account;
  };

  // ==========================================
  // 3. ĐĂNG NHẬP
  // ==========================================

  const login = async (
    email: string,
    password: string
  ) => {

    // Gọi API đăng nhập
    const { token, user: account } =
      await authService.login(email, password);

    // Lưu phiên đăng nhập
    return saveSession(token, account);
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

    // Đăng nhập ngay sau khi đăng ký thành công
    return saveSession(token, account);
  };

  // ==========================================
  // 5. ĐĂNG XUẤT
  // ==========================================

  const logout = () => {

    // Xóa JWT trong localStorage
    localStorage.removeItem(TOKEN_KEY);

    // Xóa thông tin tài khoản
    setUser(null);
  };

  // Cung cấp dữ liệu xác thực cho component con
  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}