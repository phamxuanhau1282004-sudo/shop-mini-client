// Import các Hook React
import { useEffect, useRef, useState } from "react";

// Import công cụ điều hướng
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router";

// Import Hook xác thực
import { useAuth } from "../hooks/useAuth";

// Component menu tài khoản khách hàng
export default function AccountMenu() {

  // Lấy thông tin tài khoản
  const { user, logout } = useAuth();

  // Hook điều hướng
  const navigate = useNavigate();

  // Lấy thông tin trang hiện tại
  const location = useLocation();

  // State quản lý trạng thái menu
  const [openAt, setOpenAt] =
    useState<string | null>(null);

  // Kiểm tra menu có đang mở không
  const open = openAt === location.key;

  // Tham chiếu đến vùng tài khoản
  const menuRef = useRef<HTMLDivElement>(null);

  // Tham chiếu đến nút avatar
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Hàm đóng menu
  const closeMenu = () => setOpenAt(null);

  // ==========================================
  // 1. XỬ LÝ ĐÓNG MENU
  // ==========================================

  useEffect(() => {

    if (!open) return;

    // Đóng menu khi bấm bên ngoài
    const handleOutside = (event: PointerEvent) => {

      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setOpenAt(null);
      }

    };

    // Đóng menu khi nhấn phím Escape
    const handleEscape = (event: KeyboardEvent) => {

      if (event.key === "Escape") {

        setOpenAt(null);

        buttonRef.current?.focus();

      }

    };

    // Đăng ký sự kiện
    document.addEventListener(
      "pointerdown",
      handleOutside
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    // Hủy sự kiện khi không sử dụng
    return () => {

      document.removeEventListener(
        "pointerdown",
        handleOutside
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );

    };

  }, [open]);

  // ==========================================
  // 2. CHƯA ĐĂNG NHẬP
  // ==========================================

  if (!user) {

    return (
      <Link
        to="/login"
        className="pxh-login-link"
      >
        Đăng nhập
      </Link>
    );

  }

  // Lấy ký tự đầu tiên của tên khách hàng
  const initials =
    user.fullName.trim().charAt(0).toUpperCase() || "U";

  // ==========================================
  // 3. ĐĂNG XUẤT
  // ==========================================

  const handleLogout = () => {

    // Đóng menu
    closeMenu();

    // Xóa phiên đăng nhập
    logout();

    // Quay về trang chủ
    navigate("/", { replace: true });

  };

  // ==========================================
  // 4. HIỂN THỊ GIAO DIỆN
  // ==========================================

  return (
    <div
      className="pxh-account"
      ref={menuRef}
    >

      {/* Nút Avatar */}
      <button
        ref={buttonRef}
        type="button"
        className="pxh-avatar-button"
        aria-label="Mở menu tài khoản"
        aria-expanded={open}
        aria-controls="pxh-account-dropdown"
        onClick={() =>
          setOpenAt(open ? null : location.key)
        }
      >
        {user.avatarUrl ? (

            <img
            src={user.avatarUrl}
            alt={user.fullName}
            className="pxh-avatar-image"
            />

            ) : (

            initials

            )}
      </button>

      {/* Lời chào khách hàng */}
      <span
        className="pxh-greeting"
        title={`Xin chào, ${user.fullName}`}
      >
        Xin chào, <strong>{user.fullName}</strong>
      </span>

      {/* Menu tài khoản */}
      {open && (

        <div
          className="pxh-account-dropdown"
          id="pxh-account-dropdown"
        >

          {/* Thông tin người dùng */}
          <div className="pxh-account-heading">

            <div className="pxh-avatar-large">
            {user.avatarUrl ? (
                <img
                src={user.avatarUrl}
                alt={user.fullName}
                className="pxh-avatar-image"
                />

                ) : (

                initials

                )}
            </div>

            <div className="pxh-account-identity">

              <strong>{user.fullName}</strong>

              <small>{user.email}</small>

            </div>

          </div>

          <div className="pxh-dropdown-divider" />

          {/* Thông tin tài khoản */}
          <Link
            to="/account"
            className="pxh-menu-item"
            onClick={closeMenu}
          >
            <span aria-hidden="true">👤</span>
            Thông tin tài khoản
          </Link>

          {/* Đơn hàng của tôi */}
          <Link
            to="/my-orders"
            className="pxh-menu-item"
            onClick={closeMenu}
          >
            <span aria-hidden="true">📦</span>
            Đơn hàng của tôi
          </Link>

          {/* Chỉ quản trị viên mới nhìn thấy */}
          {user.role === "admin" && (

            <Link
              to="/admin"
              className="pxh-menu-item"
              onClick={closeMenu}
            >
              <span aria-hidden="true">⚙️</span>
              Về trang quản trị
            </Link>

          )}

          <div className="pxh-dropdown-divider" />

          {/* Nút đăng xuất */}
          <button
            type="button"
            className="pxh-menu-item pxh-logout"
            onClick={handleLogout}
          >
            <span aria-hidden="true">↪</span>
            Đăng xuất
          </button>

        </div>

      )}

    </div>
  );
}