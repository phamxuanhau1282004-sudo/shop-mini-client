
// Khai báo props nhận từ App
type Props = {

  // Tổng số lượng sản phẩm trong giỏ hàng
  cartCount: number;

  // Callback mở hoặc đóng giỏ hàng
  onCartClick: () => void;
};

export default function Header({ cartCount, onCartClick }: Props) {
  return (
    <header className="header">
      <div className="container header-inner">

        {/* Logo website */}
        <a href="/" className="logo">
          Shop<span> PXH</span>
        </a>

        {/* Thanh điều hướng */}
        <nav className="nav">
          <a href="/">Trang chủ</a>
          <a href="/products">Sản phẩm</a>
          <a href="/about">Giới thiệu</a>
        </nav>

        {/* Nút mở hoặc đóng giỏ hàng */}
        <button
          className="cart-link"
          onClick={onCartClick}
        >
          🛒 Giỏ hàng ({cartCount})
        </button>

      </div>
    </header>
  );
}
