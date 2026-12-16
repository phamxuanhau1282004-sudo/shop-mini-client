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
  
  export default function AccountPage() {
  
    const { user } = useAuth();
  
    const location = useLocation();
  
    const [searchParams] = useSearchParams();
  
    if (!user) return null;
  
    // Xác định nội dung hiển thị
    const tab =
      location.pathname === "/my-orders"
        ? "orders"
        : searchParams.get("tab") === "password"
          ? "password"
          : "profile";
  
    return (
      <div className="container pxh-account-page">
  
        {/* Breadcrumb */}
        <div className="pxh-account-breadcrumb">
  
          <Link to="/">Trang chủ</Link>
  
          <span> / </span>
  
          <span>Tài khoản</span>
  
        </div>
  
        <h2>Tài khoản của tôi</h2>
  
        <div className="pxh-account-layout">
  
          {/* Menu bên trái */}
          <aside className="pxh-account-sidebar">
  
            <div className="pxh-profile-heading">
  
              {user.avatarUrl ? (
  
                <img
                  src={user.avatarUrl}
                  alt={user.fullName}
                  className="pxh-sidebar-avatar"
                />
  
              ) : (
  
                <div className="pxh-avatar-large">
                  {user.fullName.charAt(0).toUpperCase()}
                </div>
  
              )}
  
              <strong>{user.fullName}</strong>
  
            </div>
  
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
  
            <Link
              to="/account?tab=password"
              className={
                tab === "password"
                  ? "pxh-account-active"
                  : ""
              }
            >
              🔒 Đổi mật khẩu
            </Link>
  
          </aside>
  
          {/* Nội dung bên phải */}
          <div className="pxh-account-main">
  
            {tab === "profile" && (
              <ProfileForm key={user.id} />
            )}
  
            {tab === "orders" && (
              <MyOrdersPage />
            )}
  
            {tab === "password" && (
              <ChangePasswordForm />
            )}
  
          </div>
  
        </div>
  
      </div>
    );
  }