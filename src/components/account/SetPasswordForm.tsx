// Import Hook React
import { useRef, useState } from "react";

import type { FormEvent } from "react";

// Import thư viện xác thực Google
import {
  GoogleOAuthProvider,
  GoogleLogin,
} from "@react-oauth/google";

// Import kiểu dữ liệu Google
import type {
  CredentialResponse,
} from "@react-oauth/google";

// Import Hook xác thực
import { useAuth } from "../../hooks/useAuth";

// Import Axios và hàm xử lý lỗi
import {
  api,
  getErrorMessage,
} from "../../services/api";

// Import kiểu dữ liệu người dùng
import type { User } from "../../types/auth";

// Import component nhập mật khẩu
import PasswordInput from "../PasswordInput";

// ==========================================
// 1. KHAI BÁO PROPS
// ==========================================

type Props = {

  onCreated?: () => void;

};

// ==========================================
// 2. COMPONENT THIẾT LẬP MẬT KHẨU
// ==========================================

export default function SetPasswordForm({

  onCreated,

}: Props) {

  // Lấy hàm cập nhật người dùng
  const { updateUser } = useAuth();

  // Lấy Google Client ID
  const clientId =
    import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();

  // State mật khẩu mới
  const [newPassword, setNewPassword] =
    useState("");

  // State xác nhận mật khẩu
  const [confirmPassword, setConfirmPassword] =
    useState("");

  // State thông báo lỗi
  const [error, setError] =
    useState("");

  // State xác nhận Google
  const [confirmGoogle, setConfirmGoogle] =
    useState(false);

  // State gửi dữ liệu
  const [submitting, setSubmitting] =
    useState(false);

  // Khóa gửi nhiều request
  const submitLock = useRef(false);

  // Kiểm tra mật khẩu trùng khớp
  const matched =

    confirmPassword.length > 0 &&

    newPassword === confirmPassword;

  // ==========================================
  // 3. KIỂM TRA MẬT KHẨU MỚI
  // ==========================================

  const validatePassword = () => {

    // Kiểm tra độ mạnh mật khẩu
    if (

      newPassword.length < 8 ||

      !/[a-zA-Z]/.test(newPassword) ||

      !/[0-9]/.test(newPassword)

    ) {

      setError(
        "Mật khẩu phải có ít nhất 8 ký tự, gồm chữ và số"
      );

      return false;

    }

    // Kiểm tra giới hạn byte của bcrypt
    if (

      new TextEncoder()
        .encode(newPassword)
        .length > 72

    ) {

      setError(
        "Mật khẩu không được vượt quá 72 byte"
      );

      return false;

    }

    // Kiểm tra mật khẩu xác nhận
    if (newPassword !== confirmPassword) {

      setError(
        "Mật khẩu nhập lại không khớp"
      );

      return false;

    }

    return true;

  };

  // ==========================================
  // 4. XỬ LÝ NÚT CẬP NHẬT MẬT KHẨU
  // ==========================================

  const handleSubmit = (e: FormEvent) => {

    // Ngăn tải lại trang
    e.preventDefault();

    // Kiểm tra trạng thái
    if (submitting || confirmGoogle) return;

    // Xóa lỗi cũ
    setError("");

    // Kiểm tra mật khẩu
    if (!validatePassword()) return;

    // Kiểm tra cấu hình Google
    if (!clientId) {

      setError(
        "Chưa cấu hình xác thực Google"
      );

      return;

    }

    // Hiển thị bước xác nhận tài khoản Google
    setConfirmGoogle(true);

  };

  // ==========================================
  // 5. XÁC NHẬN GOOGLE VÀ LƯU MẬT KHẨU
  // ==========================================

  const handleGoogleSuccess = async (
    response: CredentialResponse
  ) => {

    // Ngăn gửi nhiều request
    if (submitLock.current) return;

    // Chỉ xử lý khi đang ở bước xác nhận
    if (!confirmGoogle) return;

    // Xóa lỗi cũ
    setError("");

    // Kiểm tra Credential
    if (!response.credential) {

      setError(
        "Không nhận được thông tin xác thực Google"
      );

      return;

    }

    // Kiểm tra mật khẩu một lần nữa
    if (!validatePassword()) return;

    // Khóa gửi request
    submitLock.current = true;

    setSubmitting(true);

    try {

      // Gọi API thiết lập mật khẩu
      const res = await api.post<{
        message: string;
        user: User;
      }>(

        "/account/password/setup",

        {

          newPassword,

          credential: response.credential

        }

      );

      // Xóa thông tin mật khẩu trên giao diện
      setNewPassword("");

      setConfirmPassword("");

      setConfirmGoogle(false);

      // Thông báo thành công
      onCreated?.();

      // Cập nhật tài khoản trong AuthContext
      updateUser(res.data.user);

    } catch (err) {

      // Hiển thị lỗi từ Backend
      setError(getErrorMessage(err));

    } finally {

      // Mở khóa
      submitLock.current = false;

      setSubmitting(false);

    }

  };

  // ==========================================
  // 6. HIỂN THỊ GIAO DIỆN
  // ==========================================

  return (

    <div className="pxh-google-security">

      <h2>
        Cập nhật mật khẩu mới
      </h2>

      <p className="pxh-password-setup-description">

        Tạo mật khẩu riêng để đăng nhập vào
        Shop PXH bằng email hoặc tài khoản Google.

      </p>

      <form
        className="pxh-auth-form"
        onSubmit={handleSubmit}
      >

        {/* Mật khẩu mới */}
        <PasswordInput

          id="setup-new-password"

          label="Mật khẩu mới"

          value={newPassword}

          onChange={setNewPassword}

          autoComplete="new-password"

          showStrength

          disabled={
            submitting || confirmGoogle
          }

        />

        {/* Gợi ý mật khẩu */}
        <p className="pxh-password-hint">

          Tối thiểu 8 ký tự, gồm chữ và số.

        </p>

        {/* Xác nhận mật khẩu mới */}
        <PasswordInput

          id="setup-confirm-password"

          label="Xác nhận mật khẩu mới"

          value={confirmPassword}

          onChange={setConfirmPassword}

          autoComplete="new-password"

          disabled={
            submitting || confirmGoogle
          }

        />

        {/* Kiểm tra mật khẩu trùng khớp */}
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

              : "✕ Mật khẩu chưa trùng khớp"

            }

          </small>

        )}

        {/* Thông báo lỗi */}
        {error && (

          <p
            className="pxh-auth-error"
            role="alert"
          >

            {error}

          </p>

        )}

        {/* Nút cập nhật mật khẩu */}
        {!confirmGoogle && (

          <button

            type="submit"

            className="pxh-auth-submit"

            disabled={submitting}

          >

            Cập nhật mật khẩu

          </button>

        )}

        {/* Bước xác nhận tài khoản Google */}
        {confirmGoogle && clientId && (

          <div className="pxh-password-google-confirm">

            <h3>
              Xác nhận tài khoản Google
            </h3>

            <p>

              Vui lòng chọn đúng tài khoản Google
              đang liên kết với Shop PXH.

            </p>

            <div

              className={
                `pxh-google-button ${
                  submitting
                    ? "pxh-google-disabled"
                    : ""
                }`
              }

            >

              <GoogleOAuthProvider

                clientId={clientId}

                onScriptLoadError={() => {

                  setError(
                    "Không tải được dịch vụ Google"
                  );

                }}

              >

                <GoogleLogin

                  onSuccess={(response) => {

                    void handleGoogleSuccess(
                      response
                    );

                  }}

                  onError={() => {

                    setError(
                      "Xác nhận Google không thành công"
                    );

                  }}

                  theme="outline"

                  size="large"

                  text="continue_with"

                  useOneTap={false}

                />

              </GoogleOAuthProvider>

            </div>

            {/* Thông báo đang xử lý */}
            {submitting && (

              <p className="pxh-google-loading">

                Đang cập nhật mật khẩu...

              </p>

            )}

            {/* Cho phép sửa lại mật khẩu */}
            <button

              type="button"

              className="pxh-password-cancel"

              disabled={submitting}

              onClick={() => {

                setConfirmGoogle(false);

                setError("");

              }}

            >

              Quay lại chỉnh sửa mật khẩu

            </button>

          </div>

        )}

      </form>

    </div>

  );

}