// Import công cụ điều hướng
import {
  Link,
  useLocation,
  useSearchParams,
} from "react-router";

// Import Hook xác thực
import { useAuth } from "../hooks/useAuth";

// Import các component tài khoản
import ProfileForm
  from "../components/account/ProfileForm";

import ChangePasswordForm
  from "../components/account/ChangePasswordForm";

import MyOrdersPage
  from "./MyOrdersPage";

// Import CSS
import "../styles/account.css";

// Import Hook React
import { useState } from "react";

// Import component tạo mật khẩu cho Google
import SetPasswordForm
  from "../components/account/SetPasswordForm";

// ==========================================
// COMPONENT TRANG TÀI KHOẢN
// ==========================================

export default function AccountPage() {

  // Lấy người dùng hiện tại
  const { user } = useAuth();

  // Lấy đường dẫn hiện tại
  const location = useLocation();

  // Lấy tham số trên URL
  const [searchParams] = useSearchParams();

  // State thông báo thiết lập mật khẩu thành công
  const [passwordSetupSuccess, setPasswordSetupSuccess] =
    useState(false);

  // Kiểm tra đăng nhập
  if (!user) return null;

  // Kiểm tra tài khoản chưa có mật khẩu
  const isGoogleOnly =
    user.hasPassword === false;

  // ==========================================
  // 1. XÁC ĐỊNH TAB HIỆN TẠI
  // ==========================================

  const tab =

    location.pathname === "/my-orders"

      ? "orders"

      : searchParams.get("tab") === "password"

        ? "password"

        : "profile";

  // ==========================================
  // 2. HIỂN THỊ GIAO DIỆN
  // ==========================================

  return (

    <div className="container pxh-account-page">

      {/* Breadcrumb */}
      <div className="pxh-account-breadcrumb">

        <Link to="/">
          Trang chủ
        </Link>

        <span> / </span>

        <span>Tài khoản</span>

      </div>

      <h2>Tài khoản của tôi</h2>

      <div className="pxh-account-layout">

        {/* ================================ */}
        {/* MENU BÊN TRÁI */}
        {/* ================================ */}

        <aside className="pxh-account-sidebar">

          <div className="pxh-profile-heading">

            {/* Hiển thị ảnh đại diện */}
            {user.avatarUrl ? (

              <img

                src={user.avatarUrl}

                alt={user.fullName}

                className="pxh-sidebar-avatar"

                referrerPolicy="no-referrer"

              />

            ) : (

              <div className="pxh-avatar-large">

                {user.fullName
                  .charAt(0)
                  .toUpperCase()}

              </div>

            )}

            {/* Thông tin tài khoản */}
            <div className="pxh-account-identity">

              <strong>
                {user.fullName}
              </strong>

              {/* Nhãn tài khoản Google */}
              {isGoogleOnly && (

                <span className="pxh-google-account-badge">

                  Tài khoản Google

                </span>

              )}

            </div>

          </div>

          {/* Thông tin tài khoản */}
          <Link

            to="/account"

            className={
              tab === "profile"
                ? "pxh-account-active"
                : ""
            }

          >

            👤 Thông tin tài khoản

          </Link>

          {/* Đơn hàng */}
          <Link

            to="/my-orders"

            className={
              tab === "orders"
                ? "pxh-account-active"
                : ""
            }

          >

            📦 Đơn hàng của tôi

          </Link>

          {/* Đổi mật khẩu */}
          <Link

            to="/account?tab=password"

            className={
              tab === "password"
                ? "pxh-account-active"
                : ""
            }

          >

          🔒 {isGoogleOnly
            ? "Cập nhật mật khẩu mới"
            : "Đổi mật khẩu"}

          </Link>

        </aside>

        {/* ================================ */}
        {/* NỘI DUNG BÊN PHẢI */}
        {/* ================================ */}

        <div className="pxh-account-main">

          {/* Thông tin cá nhân */}
          {tab === "profile" && (

            <ProfileForm key={user.id} />

          )}

          {/* Lịch sử đơn hàng */}
          {tab === "orders" && (

            <MyOrdersPage />

          )}

          {/* Thiết lập hoặc đổi mật khẩu */}
          {tab === "password" && (

          <>

            {/* Thông báo thiết lập thành công */}
            {passwordSetupSuccess && (

              <div
                className="pxh-password-setup-success"
                role="status"
              >

                ✓ Thiết lập mật khẩu thành công.
                Bạn có thể đăng nhập bằng email và mật khẩu
                hoặc tiếp tục sử dụng Google.

              </div>

            )}

            {isGoogleOnly ? (

              // Tài khoản Google chưa có mật khẩu
              <SetPasswordForm

                onCreated={() => {

                  setPasswordSetupSuccess(true);

                }}

              />

            ) : (

              // Tài khoản đã có mật khẩu
              <ChangePasswordForm />

            )}

          </>

          )}

        </div>

      </div>

    </div>

  );

}