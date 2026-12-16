// Import kiểu dữ liệu children
import type { ReactNode } from "react";

// Import công cụ chuyển hướng
import {
  Navigate,
  useLocation,
} from "react-router";

// Import Hook xác thực
import { useAuth } from "../hooks/useAuth";

// Khai báo dữ liệu truyền vào
type Props = {
  children: ReactNode;
  role?: "admin";
};

// Component bảo vệ trang
export default function ProtectedRoute({
  children,
  role,
}: Props) {

  // Lấy tài khoản và trạng thái đăng nhập
  const { user, loading } = useAuth();

  // Lấy đường dẫn hiện tại
  const location = useLocation();

  // Chờ kiểm tra phiên đăng nhập hoàn tất
  if (loading) {
    return (
      <p className="container status">
        Đang kiểm tra đăng nhập...
      </p>
    );
  }

  // Kiểm tra người dùng đã đăng nhập chưa
  if (!user) {

    // Chuyển hướng đến trang đăng nhập
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname + location.search,
        }}
      />
    );
  }

  // Kiểm tra quyền truy cập
  if (role && user.role !== role) {

    // Hiển thị thông báo không đủ quyền
    return (
      <p className="container status error">
        Bạn không có quyền truy cập trang này.
      </p>
    );
  }

  // Cho phép hiển thị trang
  return children;
}