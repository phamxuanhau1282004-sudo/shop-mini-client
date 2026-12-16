// Import các công cụ định tuyến
import {
    NavLink,
    Outlet,
    useLocation,
    useNavigate,
  } from "react-router";
  
  // Import Hook quản lý state
  import { useState } from "react";
  
  // Import Hook xác thực
  import { useAuth } from "../hooks/useAuth";
  
  // Import CSS riêng cho Admin
  import "../styles/admin.css";
  
  // Danh sách chức năng quản trị
  const menuItems = [
    {
      path: "/admin",
      label: "Dashboard",
      icon: "▦",
    },
    {
      path: "/admin/categories",
      label: "Danh mục",
      icon: "▤",
    },
    {
      path: "/admin/products",
      label: "Sản phẩm",
      icon: "📦",
    },
    {
      path: "/admin/orders",
      label: "Đơn hàng",
      icon: "🛍",
    },
    {
      path: "/admin/customers",
      label: "Khách hàng",
      icon: "♙",
    },
  ];
  
  // Layout quản trị viên
  export default function AdminLayout() {
  
    // Lấy tài khoản hiện tại
    const { user, logout } = useAuth();
  
    // Hook điều hướng
    const navigate = useNavigate();
    const location = useLocation();
  
    // Trạng thái đóng/mở Sidebar trên điện thoại
    const [menuOpen, setMenuOpen] =
      useState(false);
  
    // Xác định tiêu đề trang hiện tại
    const currentPage =
      menuItems.find(
        (item) =>
          item.path === location.pathname
      )?.label ?? "Quản trị";
  
    // Lấy ký tự đại diện cho Avatar
    const avatarLetter =
      user?.fullName
        ?.trim()
        .charAt(0)
        .toUpperCase() || "A";
  
    // ==========================================
// XỬ LÝ ĐĂNG XUẤT ADMIN
// ==========================================

const handleLogout = () => {

    // Xóa phiên đăng nhập
    logout();
  
    // Chuyển về đăng nhập
    // Không giữ đường dẫn Admin cũ
    navigate("/login", {
      replace: true,
      state: {
        from: "/",
      },
    });
  
  };
  
    return (
      <div className="pxh-admin-layout">
  
        {/* Lớp nền khi mở Sidebar trên điện thoại */}
        {menuOpen && (
          <button
            className="pxh-admin-overlay"
            type="button"
            aria-label="Đóng menu"
            onClick={() => setMenuOpen(false)}
          />
        )}
  
        {/* =====================================
            SIDEBAR QUẢN TRỊ
            ===================================== */}
  
        <aside
          className={
            `pxh-admin-sidebar ${
              menuOpen ? "is-open" : ""
            }`
          }
        >
  
          {/* Logo */}
          <div className="pxh-admin-logo">
            Shop <span>PXH</span>
  
            <small>ADMIN PANEL</small>
          </div>
  
          {/* Menu chức năng */}
          <div className="pxh-admin-menu">
  
            <p className="pxh-admin-menu-title">
              QUẢN TRỊ HỆ THỐNG
            </p>
  
            <nav aria-label="Menu quản trị">
  
              {menuItems.map((item) => (
  
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/admin"}
                  className={({ isActive }) =>
                    `pxh-admin-link ${
                      isActive ? "active" : ""
                    }`
                  }
                  onClick={() => setMenuOpen(false)}
                >
  
                  <span
                    className="pxh-admin-icon"
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
  
                  <span>{item.label}</span>
  
                </NavLink>
  
              ))}
  
            </nav>
  
          </div>
  
          {/* Tài khoản cuối Sidebar */}
          <div className="pxh-admin-sidebar-bottom">
  
            <div className="pxh-admin-account">
  
              <div className="pxh-admin-avatar">
                {avatarLetter}
              </div>
  
              <div>
                <strong>
                  {user?.fullName ?? "Admin"}
                </strong>
  
                <small>Quản trị viên</small>
              </div>
  
            </div>
  
            {/* Nút đăng xuất */}
            <button
              className="pxh-admin-logout"
              type="button"
              onClick={handleLogout}
            >
              Đăng xuất
            </button>
  
          </div>
  
        </aside>
  
        {/* =====================================
            NỘI DUNG CHÍNH
            ===================================== */}
  
        <div className="pxh-admin-main">
  
          {/* Header quản trị */}
          <header className="pxh-admin-header">
  
            <div className="pxh-admin-header-left">
  
              <button
                className="pxh-admin-menu-toggle"
                type="button"
                aria-label="Mở menu"
                aria-expanded={menuOpen}
                onClick={() =>
                  setMenuOpen(!menuOpen)
                }
              >
                ☰
              </button>
  
              <div>
                <h2>{currentPage}</h2>
  
                <p>
                  Quản trị viên / {currentPage}
                </p>
              </div>
  
            </div>
  
            {/* Thông tin Admin */}
            <div className="pxh-admin-header-user">
  
              <div className="pxh-admin-avatar">
                {avatarLetter}
              </div>
  
              <div>
                <strong>
                  {user?.fullName ?? "Admin"}
                </strong>
  
                <small>Quản trị viên</small>
              </div>
  
            </div>
  
          </header>
  
          {/* Hiển thị trang quản trị tương ứng */}
          <main className="pxh-admin-content">
            <Outlet />
          </main>
  
        </div>
  
      </div>
    );
  }