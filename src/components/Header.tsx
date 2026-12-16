// Import Link và NavLink để điều hướng
import { Link, NavLink } from "react-router";

// Import Hook quản lý giỏ hàng
import { useCart } from "../hooks/useCart";

// Import Hook xác thực tài khoản
import { useAuth } from "../hooks/useAuth";

// Component Header dùng chung
export default function Header() {

  // Lấy thông tin tài khoản và chức năng đăng xuất
  const { user, loading, logout } = useAuth();

  // Lấy tổng số lượng sản phẩm từ Context
  const { count } = useCart();

  return (
    <header className="header">

      <div className="container header-inner">

        {/* ==========================================
            1. LOGO SHOP PXH
            ========================================== */}

        {/* Bấm vào logo để chuyển về trang chủ */}
        <Link to="/" className="logo">
          Shop<span> PXH</span>
        </Link>


        {/* ==========================================
            2. THANH ĐIỀU HƯỚNG
            ========================================== */}

        <nav className="nav">

          {/* end giúp chỉ active tại trang chủ */}
          <NavLink to="/" end>
            Trang chủ
          </NavLink>

          {/* Chuyển đến trang giới thiệu */}
          <NavLink to="/about">
            Giới thiệu
          </NavLink>

          {/* Chỉ hiển thị khi người dùng đã đăng nhập */}
          {user && (
            <NavLink to="/my-orders">
              Đơn của tôi
            </NavLink>
          )}

          {/* Chỉ Admin được nhìn thấy mục Quản trị */}
          {user?.role === "admin" && (
            <NavLink to="/admin/products">
              Quản trị
            </NavLink>
          )}

        </nav>


        {/* ==========================================
            3. TÀI KHOẢN VÀ GIỎ HÀNG
            ========================================== */}

        <div className="header-actions">

          {/* Kiểm tra trạng thái đăng nhập */}
          {loading ? (

            /* Đang kiểm tra phiên đăng nhập */
            <span className="hello">
              Đang tải...
            </span>

          ) : user ? (

            /* Giao diện khi đã đăng nhập */
            <>

              {/* Hiển thị họ tên người dùng */}
              <span className="hello">
                Chào, {user.fullName}
              </span>

              {/* Hiển thị vai trò nếu là Admin */}
              {user.role === "admin" && (
                <span className="admin-badge">
                  Admin
                </span>
              )}

              {/* Nút đăng xuất */}
              <button
                type="button"
                className="logout-btn"
                onClick={logout}
              >
                Đăng xuất
              </button>

            </>

          ) : (

            /* Giao diện khi chưa đăng nhập */
            <Link
              to="/login"
              className="login-link"
            >
              Đăng nhập
            </Link>

          )}

          {/* Chuyển đến trang giỏ hàng */}
          <Link to="/cart" className="cart-link">
            🛒 Giỏ hàng ({count})
          </Link>

        </div>

      </div>

    </header>
  );
}