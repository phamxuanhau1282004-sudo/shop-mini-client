// Import Hook quản lý state
import { useState } from "react";

// Import kiểu dữ liệu sự kiện form
import type { FormEvent } from "react";

// Import công cụ điều hướng
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router";

// Import Hook xác thực
import { useAuth } from "../hooks/useAuth";

// Import hàm xử lý lỗi
import { getErrorMessage } from "../services/api";

// Component đăng nhập
export default function LoginPage() {

  // Lấy hàm đăng nhập
  const { login } = useAuth();

  // Hook chuyển trang
  const navigate = useNavigate();

  // Lấy thông tin trang truy cập trước đó
  const location = useLocation();

  // Lấy đường dẫn cần quay lại
  const rawFrom = location.state?.from;

  // Chỉ cho phép chuyển hướng nội bộ
  const from =
    typeof rawFrom === "string" &&
    rawFrom.startsWith("/") &&
    !rawFrom.startsWith("//") &&
    !rawFrom.includes("\\")
      ? rawFrom
      : "/";

  // State lưu email
  const [email, setEmail] = useState("");

  // State lưu mật khẩu
  const [password, setPassword] = useState("");

  // State lưu lỗi
  const [error, setError] = useState("");

  // State kiểm tra đang gửi form
  const [submitting, setSubmitting] = useState(false);

  // Hàm xử lý đăng nhập
  const handleSubmit = async (e: FormEvent) => {

    // Ngăn tải lại trang
    e.preventDefault();

    // Không gửi lại khi đang xử lý
    if (submitting) return;

    // Bật trạng thái đang đăng nhập
    setSubmitting(true);

    // Xóa lỗi cũ
    setError("");

    try {

      // Gọi hàm đăng nhập
      await login(email, password);

      // Quay về trang người dùng muốn truy cập
      navigate(from, { replace: true });

    } catch (err) {

      // Hiển thị lỗi từ Backend
      setError(getErrorMessage(err));

    } finally {

      // Tắt trạng thái đang gửi
      setSubmitting(false);
    }
  };

  return (
    <div className="container auth-page">

      {/* Khung đăng nhập */}
      <form
        className="form auth-form"
        onSubmit={handleSubmit}
      >

        <h2>Đăng nhập</h2>

        <p>Chào mừng bạn trở lại Shop PXH.</p>

        {/* Ô nhập email */}
        <label>
          Email
          <input
            type="email"
            autoComplete="email"
            placeholder="Nhập email"
            value={email}
            required
            onChange={(e) =>
              setEmail(e.target.value)
            }
          />
        </label>

        {/* Ô nhập mật khẩu */}
        <label>
          Mật khẩu
          <input
            type="password"
            autoComplete="current-password"
            placeholder="Nhập mật khẩu"
            value={password}
            required
            onChange={(e) =>
              setPassword(e.target.value)
            }
          />
        </label>

        {/* Thông báo lỗi */}
        {error && (
          <p className="error">{error}</p>
        )}

        {/* Nút đăng nhập */}
        <button
          className="btn"
          type="submit"
          disabled={submitting}
        >
          {submitting
            ? "Đang đăng nhập..."
            : "Đăng nhập"}
        </button>

        {/* Liên kết trang đăng ký */}
        <p className="auth-switch">
          Chưa có tài khoản?{" "}
          <Link
            to="/register"
            state={{ from }}
          >
            Đăng ký
          </Link>
        </p>

      </form>

    </div>
  );
}