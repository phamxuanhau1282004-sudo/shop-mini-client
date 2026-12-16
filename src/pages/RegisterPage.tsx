// Import Hook quản lý state
import { useState } from "react";

// Import kiểu sự kiện form
import type { FormEvent } from "react";

// Import công cụ điều hướng
import { Link, useNavigate } from "react-router";

// Import Hook xác thực
import { useAuth } from "../hooks/useAuth";

// Import hàm xử lý lỗi
import { getErrorMessage } from "../services/api";

// Component đăng ký tài khoản
export default function RegisterPage() {

  // Lấy hàm đăng ký
  const { register } = useAuth();

  // Hook điều hướng
  const navigate = useNavigate();

  // State lưu họ tên
  const [fullName, setFullName] = useState("");

  // State lưu email
  const [email, setEmail] = useState("");

  // State lưu mật khẩu
  const [password, setPassword] = useState("");

  // State lưu mật khẩu xác nhận
  const [confirmPassword, setConfirmPassword] =
    useState("");

  // State lưu thông báo lỗi
  const [error, setError] = useState("");

  // State kiểm tra đang gửi dữ liệu
  const [submitting, setSubmitting] =
    useState(false);

  // Hàm đăng ký tài khoản
  const handleSubmit = async (e: FormEvent) => {

    // Ngăn tải lại trang
    e.preventDefault();

    // Không gửi lại khi đang xử lý
    if (submitting) return;

    // Xóa lỗi cũ
    setError("");

    // Kiểm tra mật khẩu xác nhận
    if (password !== confirmPassword) {
      setError("Mật khẩu nhập lại không khớp");
      return;
    }

    // Bật trạng thái đang đăng ký
    setSubmitting(true);

    try {

      // Gọi API đăng ký
      await register(
        fullName,
        email,
        password
      );

      // Chuyển về trang chủ sau khi đăng ký
      navigate("/", { replace: true });

    } catch (err) {

      // Hiển thị lỗi API
      setError(getErrorMessage(err));

    } finally {

      // Tắt trạng thái xử lý
      setSubmitting(false);
    }
  };

  return (
    <div className="container auth-page">

      {/* Form đăng ký */}
      <form
        className="form auth-form"
        onSubmit={handleSubmit}
      >

        <h2>Đăng ký tài khoản</h2>

        {/* Ô nhập họ tên */}
        <label>
          Họ và tên
          <input
            type="text"
            autoComplete="name"
            value={fullName}
            required
            onChange={(e) =>
              setFullName(e.target.value)
            }
          />
        </label>

        {/* Ô nhập email */}
        <label>
          Email
          <input
            type="email"
            autoComplete="email"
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
            autoComplete="new-password"
            value={password}
            required
            onChange={(e) =>
              setPassword(e.target.value)
            }
          />
          <small>
            Tối thiểu 8 ký tự, có chữ và số.
          </small>
        </label>

        {/* Ô xác nhận mật khẩu */}
        <label>
          Nhập lại mật khẩu
          <input
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            required
            onChange={(e) =>
              setConfirmPassword(e.target.value)
            }
          />
        </label>

        {/* Hiển thị lỗi */}
        {error && (
          <p className="error">{error}</p>
        )}

        {/* Nút đăng ký */}
        <button
          className="btn"
          type="submit"
          disabled={submitting}
        >
          {submitting
            ? "Đang đăng ký..."
            : "Đăng ký"}
        </button>

        {/* Liên kết đăng nhập */}
        <p className="auth-switch">
          Đã có tài khoản?{" "}
          <Link to="/login">Đăng nhập</Link>
        </p>

      </form>

    </div>
  );
}