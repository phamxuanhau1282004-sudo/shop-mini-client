// Import Hook React
import { useState } from "react";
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

// Import component dùng chung
import AuthLayout from "../components/AuthLayout";
import PasswordInput from "../components/PasswordInput";

// Component đăng nhập
export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Lấy đường dẫn cần quay lại sau đăng nhập
  const rawFrom = location.state?.from;

  // Chỉ chuyển hướng nội bộ
  const from =
    typeof rawFrom === "string" &&
    rawFrom.startsWith("/") &&
    !rawFrom.startsWith("//") &&
    !rawFrom.includes("\\") &&
    !/[\u0000-\u0020]/.test(rawFrom)
      ? rawFrom
      : "/";

  // State quản lý form
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);

  // State quản lý lỗi và loading
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // ==========================================
  // 1. XỬ LÝ ĐĂNG NHẬP
  // ==========================================

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (submitting) return;

    setSubmitting(true);
    setError("");

    try {
      // Đăng nhập cùng tùy chọn ghi nhớ
      await login(
        email.trim(),
        password,
        remember
      );

      // Quay lại trang cần truy cập
      navigate(from, { replace: true });

    } catch (err) {
      setError(getErrorMessage(err));

    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // 2. GIAO DIỆN ĐĂNG NHẬP
  // ==========================================

  return (
    <AuthLayout>
      <form
        className="pxh-auth-form"
        onSubmit={handleSubmit}
      >
        <div className="pxh-auth-heading">
          <h1>Đăng nhập</h1>
          <p>Chào mừng bạn trở lại Shop PXH.</p>
        </div>

        {/* Ô nhập email */}
        <div className="pxh-auth-field">
          <label htmlFor="login-email">
            Email
          </label>

          <input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="Nhập địa chỉ email"
            value={email}
            required
            disabled={submitting}
            onChange={(e) =>
              setEmail(e.target.value)
            }
          />
        </div>

        {/* Ô nhập mật khẩu */}
        <PasswordInput
          id="login-password"
          label="Mật khẩu"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          showStrength
          disabled={submitting}
        />

        {/* Tùy chọn ghi nhớ đăng nhập */}
        <div className="pxh-auth-options">
          <label className="pxh-remember">
            <input
              type="checkbox"
              checked={remember}
              disabled={submitting}
              onChange={(e) =>
                setRemember(e.target.checked)
              }
            />

            <span>Ghi nhớ đăng nhập</span>
          </label>
        </div>

        {/* Thông báo lỗi */}
        {error && (
          <p
            className="pxh-auth-error"
            role="alert"
          >
            {error}
          </p>
        )}

        {/* Nút đăng nhập */}
        <button
          className="pxh-auth-submit"
          type="submit"
          disabled={submitting}
        >
          {submitting
            ? "Đang đăng nhập..."
            : "Đăng nhập"}
        </button>

        {/* Phân cách */}
        <div className="pxh-auth-divider">
          <span>Hoặc</span>
        </div>

        {/* Google sẽ được kết nối ở giai đoạn 9 */}
        <button
          className="pxh-google-button"
          type="button"
          disabled
        >
          <span className="pxh-google-icon">G</span>
          Đăng nhập bằng Google (sắp có)
        </button>

        {/* Chuyển sang trang đăng ký */}
        <p className="pxh-auth-switch">
          Chưa có tài khoản?{" "}
          <Link to="/register" state={{ from }}>
            Đăng ký ngay
          </Link>
        </p>

      </form>
    </AuthLayout>
  );
}