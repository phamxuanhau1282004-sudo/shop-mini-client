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

// Import Component đăng nhập Google
import GoogleSignInButton
  from "../components/GoogleSignInButton";

// Khóa lưu email ghi nhớ trong localStorage
const REMEMBER_EMAIL_KEY = "shopmini-remember-email";

// Component đăng nhập
export default function LoginPage() {

  // Lấy hàm đăng nhập từ AuthContext
  const { login } = useAuth();

  // Hook điều hướng
  const navigate = useNavigate();
  const location = useLocation();

  // ==========================================
  // 1. KIỂM TRA ĐƯỜNG DẪN CHUYỂN HƯỚNG
  // ==========================================

  const rawFrom = location.state?.from;

  // Chỉ cho phép chuyển hướng nội bộ
  const from =
    typeof rawFrom === "string" &&
    rawFrom.startsWith("/") &&
    !rawFrom.startsWith("//") &&
    !rawFrom.includes("\\") &&
    !/[\u0000-\u0020]/.test(rawFrom)
      ? rawFrom
      : "/";

  // ==========================================
  // 2. KHỞI TẠO STATE
  // ==========================================

  // Lấy email đã ghi nhớ khi mở trang đăng nhập
  const [email, setEmail] = useState(
    () => localStorage.getItem(REMEMBER_EMAIL_KEY) ?? ""
  );

  // Không lưu và không tự điền mật khẩu bằng code
  const [password, setPassword] = useState("");

  // Tự động tích checkbox nếu đã ghi nhớ email
  const [remember, setRemember] = useState(
    () => Boolean(
      localStorage.getItem(REMEMBER_EMAIL_KEY)
    )
  );

  // State lưu thông báo lỗi
  const [error, setError] = useState("");

  // State kiểm tra đang gửi yêu cầu
  const [submitting, setSubmitting] =
    useState(false);

  // ==========================================
  // 3. XỬ LÝ GHI NHỚ ĐĂNG NHẬP
  // ==========================================

  const handleRememberChange = (
    checked: boolean
  ) => {

    // Cập nhật trạng thái checkbox
    setRemember(checked);

    // Nếu bỏ tích thì xóa email đã ghi nhớ
    if (!checked) {
      localStorage.removeItem(
        REMEMBER_EMAIL_KEY
      );
    }
  };

  // ==========================================
  // 4. XỬ LÝ ĐĂNG NHẬP
  // ==========================================

  const handleSubmit = async (
    e: FormEvent
  ) => {

    // Ngăn trình duyệt tải lại trang
    e.preventDefault();

    // Không gửi lại khi đang xử lý
    if (submitting) return;

    // Bật trạng thái đang đăng nhập
    setSubmitting(true);

    // Xóa thông báo lỗi cũ
    setError("");

    try {

      // Chuẩn hóa email
      const cleanEmail = email.trim();

      // Gọi API đăng nhập
      const account = await login(
        cleanEmail,
        password,
        remember
      );

      // Chỉ ghi nhớ email khi đăng nhập thành công
      if (remember) {

        // Lưu email tài khoản vào localStorage
        localStorage.setItem(
          REMEMBER_EMAIL_KEY,
          account.email
        );

      } else {

        // Xóa email nếu không chọn ghi nhớ
        localStorage.removeItem(
          REMEMBER_EMAIL_KEY
        );
      }

      // Xóa mật khẩu khỏi state
      setPassword("");

      // Kiểm tra quyền tài khoản sau khi đăng nhập
// Kiểm tra quyền tài khoản
if (account.role === "admin") {

  // Quản trị viên luôn chuyển đến Dashboard
  navigate("/admin", {
    replace: true,
  });

} else {

  // Lấy pathname của trang cần quay lại
  const fromPath = new URL(
    from,
    window.location.origin
  ).pathname.toLowerCase();

  // Kiểm tra đường dẫn quản trị
  const isAdminPath =
    fromPath === "/admin" ||
    fromPath.startsWith("/admin/");

  // Khách hàng không chuyển vào trang Admin
  navigate(
    isAdminPath ? "/" : from,
    {
      replace: true,
    }
  );

}

    } catch (err) {

      // Hiển thị lỗi từ Backend
      setError(getErrorMessage(err));

    } finally {

      // Tắt trạng thái đang đăng nhập
      setSubmitting(false);
    }
  };

  // ==========================================
  // 5. GIAO DIỆN ĐĂNG NHẬP
  // ==========================================

  return (
    <AuthLayout>

      <form
        className="pxh-auth-form"
        onSubmit={handleSubmit}
      >

        {/* Tiêu đề trang đăng nhập */}
        <div className="pxh-auth-heading">

          <h1>Đăng nhập</h1>

          <p>
            Chào mừng bạn trở lại Shop PXH.
          </p>

        </div>

        {/* Ô nhập email */}
        <div className="pxh-auth-field">

          <label htmlFor="login-email">
            Email
          </label>

          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="username"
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
        {/* Không hiển thị thanh độ mạnh khi đăng nhập */}
        <PasswordInput
          id="login-password"
          label="Mật khẩu"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          disabled={submitting}
        />

        {/* Checkbox ghi nhớ đăng nhập */}
        <div className="pxh-auth-options">

          <label className="pxh-remember">

            <input
              type="checkbox"
              checked={remember}
              disabled={submitting}
              onChange={(e) =>
                handleRememberChange(
                  e.target.checked
                )
              }
            />

            <span>
              Ghi nhớ đăng nhập
            </span>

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

        {/* Đăng nhập bằng Google */}
          <GoogleSignInButton

          mode="login"

          remember={remember}

          disabled={submitting}

          onBusyChange={setSubmitting}

          />

        {/* Chuyển sang trang đăng ký */}
        <p className="pxh-auth-switch">

          Chưa có tài khoản?{" "}

          <Link
            to="/register"
            state={{ from }}
          >
            Đăng ký ngay
          </Link>

        </p>

      </form>

    </AuthLayout>
  );
}