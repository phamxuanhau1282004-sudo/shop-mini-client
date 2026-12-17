// Import Hook React
import {
  useEffect,
  useRef,
  useState,
} from "react";

// Import công cụ điều hướng
import {
  useNavigate,
  useLocation,
} from "react-router";

// Import thư viện đăng nhập Google
import {
  GoogleOAuthProvider,
  GoogleLogin,
} from "@react-oauth/google";

// Import kiểu dữ liệu Google Credential
import type {
  CredentialResponse,
} from "@react-oauth/google";

// Import Hook xác thực
import { useAuth } from "../hooks/useAuth";

// Import hàm xử lý lỗi
import { getErrorMessage } from "../services/api";

// Khóa lưu email đã ghi nhớ
const REMEMBER_EMAIL_KEY =
  "shopmini-remember-email";

// ==========================================
// 1. KHAI BÁO PROPS
// ==========================================

type Props = {

  remember?: boolean;

  mode?: "login" | "register";

  disabled?: boolean;

  onBusyChange?: (busy: boolean) => void;

};

// ==========================================
// 2. COMPONENT NÚT GOOGLE
// ==========================================

export default function GoogleSignInButton({

  remember = false,

  mode = "login",

  disabled = false,

  onBusyChange,

}: Props) {

  // Lấy Google Client ID
  const clientId =
    import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();

  // Lấy hàm đăng nhập Google
  const { loginWithGoogle } = useAuth();

  // Hook điều hướng
  const navigate = useNavigate();

  // Lấy thông tin trang truy cập trước đó
  const location = useLocation();

  // State kiểm tra đang xử lý
  const [loading, setLoading] =
    useState(false);

  // State thông báo lỗi
  const [error, setError] =
    useState("");

  // Khóa tránh gửi nhiều request
  const loginLock = useRef(false);

// ==========================================
// TỰ ĐỘNG ĐIỀU CHỈNH CHIỀU RỘNG NÚT GOOGLE
// ==========================================

// Tham chiếu đến khung chứa nút Google
const buttonRef = useRef<HTMLDivElement>(null);

// State lưu chiều rộng nút
const [buttonWidth, setButtonWidth] =
  useState(0);

// Theo dõi kích thước khung chứa
useEffect(() => {

  const element = buttonRef.current;

  if (!element) return;

  // Cập nhật chiều rộng thực tế
  const updateWidth = () => {

    const width = Math.min(
      element.clientWidth,
      400
    );

    setButtonWidth(width);

  };

  // Đo kích thước ban đầu
  updateWidth();

  // Theo dõi thay đổi kích thước màn hình
  const observer = new ResizeObserver(
    updateWidth
  );

  observer.observe(element);

  // Dọn dẹp khi component bị hủy
  return () => observer.disconnect();

}, [clientId]);

  // ==========================================
  // 3. XỬ LÝ ĐĂNG NHẬP GOOGLE
  // ==========================================

  const handleSuccess = async (
    response: CredentialResponse
  ) => {

    // Ngăn gửi nhiều request cùng lúc
    if (loginLock.current || disabled) {
      return;
    }

    // Xóa thông báo lỗi cũ
    setError("");

    // Kiểm tra Google Credential
    if (!response.credential) {

      setError(
        "Không nhận được thông tin từ Google"
      );

      return;

    }

    // Khóa thao tác đăng nhập
    loginLock.current = true;

    // Bật trạng thái đang xử lý
    setLoading(true);

    onBusyChange?.(true);

    try {

      // Gọi Backend và lưu phiên đăng nhập
      const account = await loginWithGoogle(

        response.credential,

        remember

      );

      // ======================================
      // GHI NHỚ EMAIL TÀI KHOẢN GOOGLE
      // ======================================

      // Chỉ cập nhật tùy chọn ghi nhớ tại trang login
      if (mode === "login") {

        if (remember) {

          // Lưu email Google vào localStorage
          localStorage.setItem(

            REMEMBER_EMAIL_KEY,

            account.email

          );

        } else {

          // Xóa email đã ghi nhớ trước đó
          localStorage.removeItem(
            REMEMBER_EMAIL_KEY
          );

        }

      }

      // ======================================
      // CHUYỂN HƯỚNG SAU KHI ĐĂNG NHẬP
      // ======================================

      // Lấy đường dẫn cần quay lại
      const rawFrom = location.state?.from;

      // Chỉ cho phép chuyển đến trang khách hàng
      const from =

        typeof rawFrom === "string" &&

        /^\/(checkout|cart|account|my-orders|orders\/\d+)(?:\?[^#]*)?$/
          .test(rawFrom) &&

        !rawFrom.includes("\\") &&

        !/[\r\n]/.test(rawFrom)

          ? rawFrom

          : "/";

      // Chuyển về trang phù hợp
      navigate(from, {
        replace: true,
      });

    } catch (err) {

      // Hiển thị lỗi từ Backend
      setError(getErrorMessage(err));

    } finally {

      // Mở khóa đăng nhập
      loginLock.current = false;

      // Tắt trạng thái xử lý
      setLoading(false);

      onBusyChange?.(false);

    }

  };

  // ==========================================
  // 4. KIỂM TRA CẤU HÌNH GOOGLE
  // ==========================================

  if (!clientId) {

    return (

      <p
        className="pxh-google-error"
        role="alert"
      >

        Chưa cấu hình đăng nhập Google.

      </p>

    );

  }

  // ==========================================
// 5. HIỂN THỊ GIAO DIỆN
// ==========================================

return (

  <div className="pxh-google-auth">

    {/* Khung chứa nút Google */}
    <div

      ref={buttonRef}

      className={
        `pxh-google-signin-host ${
          disabled || loading
            ? "pxh-google-disabled"
            : ""
        }`
      }

      aria-busy={loading}

    >

      <GoogleOAuthProvider

        clientId={clientId}

        onScriptLoadError={() => {

          setError(
            "Không tải được dịch vụ đăng nhập Google"
          );

        }}

      >

        {/* Chỉ hiển thị khi đã đo được chiều rộng */}
        {buttonWidth > 0 && (

          <GoogleLogin

            onSuccess={(response) => {

              void handleSuccess(response);

            }}

            onError={() => {

              setError(
                "Đăng nhập Google không thành công"
              );

            }}

            theme="outline"

            size="large"

            shape="rectangular"

            logo_alignment="left"

            width={String(buttonWidth)}

            text={
              mode === "register"
                ? "signup_with"
                : "signin_with"
            }

            useOneTap={false}

          />

        )}

      </GoogleOAuthProvider>

    </div>

    {/* Thông báo đang xử lý */}
    {loading && (

      <p
        className="pxh-google-loading"
        role="status"
      >

        Đang xác thực tài khoản Google...

      </p>

    )}

    {/* Hiển thị lỗi */}
    {error && (

      <p
        className="pxh-google-error"
        role="alert"
      >

        {error}

      </p>

    )}

  </div>

);

}