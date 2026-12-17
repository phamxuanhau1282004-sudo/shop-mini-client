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

// Import Component đăng ký bằng Google
import GoogleSignInButton
  from "../components/GoogleSignInButton";

// Component đăng ký tài khoản
export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Trang cần quay lại sau khi đăng ký
  const rawFrom = location.state?.from;

  const from =
    typeof rawFrom === "string" &&
    rawFrom.startsWith("/") &&
    !rawFrom.startsWith("//") &&
    !rawFrom.includes("\\") &&
    !/[\u0000-\u0020]/.test(rawFrom)
      ? rawFrom
      : "/";

  // State quản lý thông tin đăng ký
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  // State quản lý lỗi
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Kiểm tra mật khẩu nhập lại
  const matched =
    confirmPassword.length > 0 &&
    password === confirmPassword;

  // ==========================================
  // 1. XỬ LÝ ĐĂNG KÝ
  // ==========================================

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (submitting) return;

    setError("");

    // Kiểm tra họ tên
    if (fullName.trim().length < 2) {
      setError("Họ tên phải có ít nhất 2 ký tự");
      return;
    }

    // Kiểm tra mật khẩu
    if (
      password.length < 8 ||
      !/[a-zA-Z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      setError(
        "Mật khẩu phải có ít nhất 8 ký tự, gồm chữ và số"
      );
      return;
    }

    // Kiểm tra mật khẩu xác nhận
    if (password !== confirmPassword) {
      setError("Mật khẩu nhập lại không khớp");
      return;
    }

    setSubmitting(true);

    try {
      // Gọi API đăng ký tài khoản
      await register(
        fullName.trim(),
        email.trim(),
        password
      );

      // Chuyển về trang cần truy cập
      navigate(from, { replace: true });

    } catch (err) {
      setError(getErrorMessage(err));

    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // 2. GIAO DIỆN ĐĂNG KÝ
  // ==========================================

  return (
    <AuthLayout>
      <form
        className="pxh-auth-form"
        onSubmit={handleSubmit}
      >
        <div className="pxh-auth-heading">
          <h1>Đăng ký tài khoản</h1>
          <p>Trở thành thành viên của Shop PXH.</p>
        </div>

        {/* Ô nhập họ và tên */}
        <div className="pxh-auth-field">
          <label htmlFor="register-name">
            Họ và tên
          </label>

          <input
            id="register-name"
            type="text"
            placeholder="Nhập họ và tên"
            autoComplete="name"
            value={fullName}
            required
            disabled={submitting}
            onChange={(e) =>
              setFullName(e.target.value)
            }
          />
        </div>

        {/* Ô nhập email */}
        <div className="pxh-auth-field">
          <label htmlFor="register-email">
            Email
          </label>

          <input
            id="register-email"
            type="email"
            placeholder="Nhập địa chỉ email"
            autoComplete="email"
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
          id="register-password"
          label="Mật khẩu"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          showStrength
          disabled={submitting}
        />

        <p className="pxh-password-hint">
          Tối thiểu 8 ký tự, gồm chữ và số.
        </p>

        {/* Ô nhập lại mật khẩu */}
        <PasswordInput
          id="register-confirm-password"
          label="Nhập lại mật khẩu"
          value={confirmPassword}
          onChange={setConfirmPassword}
          autoComplete="new-password"
          disabled={submitting}
        />

        {/* Kiểm tra hai mật khẩu theo thời gian thực */}
        {confirmPassword && (
          <small
            className={
              matched
                ? "pxh-match-success"
                : "pxh-match-error"
            }
            aria-live="polite"
          >
            {matched
              ? "✓ Mật khẩu trùng khớp"
              : "✕ Mật khẩu chưa trùng khớp"}
          </small>
        )}

        {/* Hiển thị lỗi */}
        {error && (
          <p
            className="pxh-auth-error"
            role="alert"
          >
            {error}
          </p>
        )}

        {/* Nút đăng ký */}
        <button
          className="pxh-auth-submit"
          type="submit"
          disabled={submitting}
        >
          {submitting
            ? "Đang đăng ký..."
            : "Đăng ký"}
        </button>

        {/* Phân cách */}
        <div className="pxh-auth-divider">
          <span>Hoặc</span>
        </div>

        {/* Đăng ký bằng tài khoản Google */}
        <GoogleSignInButton

        mode="register"

        disabled={submitting}

        onBusyChange={setSubmitting}

        />

        {/* Chuyển về trang đăng nhập */}
        <p className="pxh-auth-switch">
          Đã có tài khoản?{" "}
          <Link to="/login" state={{ from }}>
            Đăng nhập ngay
          </Link>
        </p>

      </form>
    </AuthLayout>
  );
}