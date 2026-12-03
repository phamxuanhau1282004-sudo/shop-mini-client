import { Link, NavLink } from "react-router";
import { useCart } from "../hooks/useCart";

export default function Header() {

  // Lấy tổng số lượng sản phẩm từ Context
  const { count } = useCart();

  return (
    <header className="header">
      <div className="container header-inner">

        {/* Logo chuyển về trang chủ */}
        <Link to="/" className="logo">
          Shop<span> PXH</span>
        </Link>

        {/* Thanh điều hướng */}
        <nav className="nav">

          {/* end giúp chỉ active tại trang chủ */}
          <NavLink to="/" end>
            Trang chủ
          </NavLink>

          {/* Chuyển đến trang giới thiệu */}
          <NavLink to="/about">
            Giới thiệu
          </NavLink>

        </nav>

        {/* Chuyển đến trang giỏ hàng */}
        <Link to="/cart" className="cart-link">
          🛒 Giỏ hàng ({count})
        </Link>

      </div>
    </header>
  );
}