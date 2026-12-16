// Import công cụ điều hướng
import { Link, NavLink } from "react-router";

// Import component menu tài khoản
import AccountMenu from "./AccountMenu";

// Import component giỏ hàng xem nhanh
import MiniCart from "./MiniCart";

// Import CSS Header khách hàng
import "../styles/customer-header.css";

// Component Header khách hàng
export default function Header() {

  return (
    <header className="pxh-header">

      {/* Thanh thông tin trên cùng */}
      <div className="pxh-topbar">
        Mua sắm tiện lợi · Sản phẩm chất lượng · Giá cả hợp lý
      </div>

      {/* Nội dung Header */}
      <div className="container pxh-header-inner">

        {/* Logo Shop PXH */}
        <Link
          to="/"
          className="pxh-logo"
        >
          Shop <span>PXH</span>
        </Link>

        {/* Thanh điều hướng khách hàng */}
        <nav
          className="pxh-nav"
          aria-label="Điều hướng chính"
        >

          {/* Trang chủ */}
          <NavLink to="/" end>
            Trang chủ
          </NavLink>

          {/* Trang giới thiệu */}
          <NavLink to="/about">
            Giới thiệu
          </NavLink>

        </nav>

        {/* Khu vực tài khoản và giỏ hàng */}
        <div className="pxh-header-actions">

          {/* Avatar, lời chào và menu tài khoản */}
          <AccountMenu />

          {/* Giỏ hàng và popup xem nhanh */}
          <MiniCart />

        </div>

      </div>

    </header>
  );
}