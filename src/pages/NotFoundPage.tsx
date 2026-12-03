import { Link } from "react-router";

// Trang hiển thị khi URL không tồn tại
export default function NotFoundPage() {
  return (
    <div className="container status not-found">

      {/* Mã lỗi */}
      <h1>404</h1>

      {/* Thông báo lỗi */}
      <h2>Không tìm thấy trang</h2>

      <p>
        Đường dẫn bạn truy cập không tồn tại
        hoặc đã bị thay đổi.
      </p>

      {/* Quay về trang chủ */}
      <Link to="/" className="btn">
        ← Về trang chủ
      </Link>

    </div>
  );
}