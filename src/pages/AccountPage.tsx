// Import công cụ điều hướng
import { Link } from "react-router";

// Import Hook xác thực
import { useAuth } from "../hooks/useAuth";

// Component trang tài khoản
export default function AccountPage() {

  // Lấy thông tin tài khoản hiện tại
  const { user } = useAuth();

  // Kiểm tra tài khoản
  if (!user) return null;

  // Lấy ký tự đại diện
  const initials =
    user.fullName.trim().charAt(0).toUpperCase() || "U";

  return (
    <div className="container pxh-account-page">

      {/* Tiêu đề trang */}
      <h2>Tài khoản của tôi</h2>

      <div className="pxh-account-layout">

        {/* Menu bên trái */}
        <aside className="pxh-account-sidebar">

          <div className="pxh-profile-heading">

            <div className="pxh-avatar-large">
              {initials}
            </div>

            <strong>{user.fullName}</strong>

          </div>

          <Link
            to="/account"
            className="pxh-account-active"
          >
            👤 Thông tin tài khoản
          </Link>

          <Link to="/my-orders">
            📦 Đơn hàng của tôi
          </Link>

        </aside>

        {/* Nội dung bên phải */}
        <section className="pxh-account-content">

          <h3>Thông tin cá nhân</h3>

          {/* Họ tên */}
          <label>

            Họ và tên

            <input
              type="text"
              value={user.fullName}
              readOnly
            />

          </label>

          {/* Email */}
          <label>

            Email

            <input
              type="email"
              value={user.email}
              readOnly
            />

          </label>

          {/* Loại tài khoản */}
          <label>

            Loại tài khoản

            <input
              type="text"
              value={
                user.role === "admin"
                  ? "Quản trị viên"
                  : "Khách hàng"
              }
              readOnly
            />

          </label>

        </section>

      </div>

    </div>
  );
}