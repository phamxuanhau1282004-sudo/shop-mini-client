import { Link } from "react-router";

// Trang giới thiệu website
export default function AboutPage() {
  return (
    <div className="container status about-page">

      <h1>Giới thiệu ShopMini</h1>

      <p>
        ShopMini là website bán hàng mẫu được xây dựng
        trong môn Công nghệ lập trình hiện đại.
      </p>

      <h2>Công nghệ sử dụng</h2>

      <p>
        React, TypeScript, Vite, CSS và React Router.
      </p>

      <h2>Chức năng chính</h2>

      <p>
        Tìm kiếm sản phẩm, lọc danh mục, sắp xếp giá,
        xem chi tiết và quản lý giỏ hàng.
      </p>

      <p>
        Giỏ hàng được lưu bằng localStorage để
        không bị mất khi tải lại trang.
      </p>

      {/* Quay về trang chủ */}
      <Link to="/" className="btn">
        Khám phá sản phẩm
      </Link>

    </div>
  );
}