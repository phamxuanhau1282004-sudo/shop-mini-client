// Import Hook quản lý state và gọi API
import { useEffect, useState } from "react";

// Import Link và Hook lấy tham số URL
import { Link, useParams } from "react-router";

// Import kiểu dữ liệu đơn hàng
import type { Order } from "../types/api";

// Import hàm lấy chi tiết đơn hàng
import { getOrderById } from "../services/orderService";

// Import hàm xử lý lỗi API
import { getErrorMessage } from "../services/api";

// Import hàm định dạng giá tiền
import { formatPrice } from "../utils/format";

// Kiểu dữ liệu kết quả tải đơn hàng
type OrderResult = {
  id: string | undefined;
  order?: Order;
  error?: string;
};

// Component xác nhận đơn hàng
export default function OrderSuccessPage() {

  // Lấy ID đơn hàng trên URL
  const { id } = useParams();

  // State lưu kết quả đơn hàng
  const [result, setResult] =
    useState<OrderResult | null>(null);

  // ==========================================
  // 1. GỌI API LẤY CHI TIẾT ĐƠN HÀNG
  // ==========================================

  useEffect(() => {

    // Kiểm soát kết quả bất đồng bộ
    let active = true;

    // Gọi API lấy đơn hàng theo ID
    getOrderById(Number(id))

      // Lưu thông tin đơn hàng
      .then((order) => {
        if (active) {
          setResult({
            id,
            order,
          });
        }
      })

      // Xử lý lỗi từ Backend
      .catch((err) => {
        if (active) {
          setResult({
            id,
            error: getErrorMessage(err),
          });
        }
      });

    // Cleanup khi chuyển trang
    return () => {
      active = false;
    };

  }, [id]);

  // ==========================================
  // 2. KIỂM TRA TRẠNG THÁI
  // ==========================================

  // Hiển thị trạng thái đang tải
  if (!result || result.id !== id) {
    return (
      <p className="container status">
        Đang tải thông tin đơn hàng...
      </p>
    );
  }

  // Hiển thị lỗi nếu không tìm thấy đơn hàng
  if (result.error || !result.order) {
    return (
      <div className="container status">

        <p className="error">
          {result.error || "Không tìm thấy đơn hàng"}
        </p>

        <Link to="/">
          ← Về trang chủ
        </Link>

      </div>
    );
  }

  // Lấy dữ liệu đơn hàng đã tải
  const order = result.order;

  // Khai báo tên trạng thái bằng tiếng Việt
  const statusNames: Record<string, string> = {
    pending: "Chờ xác nhận",
    confirmed: "Đã xác nhận",
    shipping: "Đang giao hàng",
    completed: "Hoàn thành",
    cancelled: "Đã hủy",
  };

  // ==========================================
  // 3. HIỂN THỊ ĐƠN HÀNG
  // ==========================================

  return (
    <div className="container order-success">

      {/* Thông báo xác nhận đơn hàng */}
      <div className="success-heading">

        <div className="success-icon">✓</div>

        <h1>
          {order.status === "cancelled"
            ? "Đơn hàng đã hủy"
            : "Đặt hàng thành công!"}
        </h1>

        <p>
          Cảm ơn bạn đã mua sắm tại ShopMini.
        </p>

      </div>

      {/* Khung thông tin đơn hàng */}
      <section className="order-info">

        <h2>Thông tin đơn hàng</h2>

        {/* Mã đơn hàng */}
        <p>
          Mã đơn hàng: <strong>#{order.id}</strong>
        </p>

        {/* Ngày đặt hàng */}
        <p>
          Ngày đặt:{" "}
          {new Date(order.createdAt)
            .toLocaleString("vi-VN")}
        </p>

        {/* Trạng thái đơn hàng */}
        <p>
          Trạng thái:{" "}
          <strong>
            {statusNames[order.status] || order.status}
          </strong>
        </p>

        {/* Họ tên người nhận */}
        <p>
          Người nhận: {order.customerName}
        </p>

        {/* Số điện thoại */}
        <p>
          Số điện thoại: {order.phone}
        </p>

        {/* Địa chỉ giao hàng */}
        <p>
          Địa chỉ: {order.address}
        </p>

      </section>

      {/* Danh sách sản phẩm đã đặt */}
      <section className="order-info">

        <h2>Chi tiết đơn hàng</h2>

        <div className="order-table-wrapper">

          <table className="order-table">

            {/* Tiêu đề các cột */}
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th>Đơn giá</th>
                <th>Số lượng</th>
                <th>Thành tiền</th>
              </tr>
            </thead>

            {/* Nội dung chi tiết đơn hàng */}
            <tbody>

              {order.items.map((item) => (

                <tr key={item.productId}>

                  {/* Tên sản phẩm */}
                  <td>{item.name}</td>

                  {/* Giá tại thời điểm đặt hàng */}
                  <td>
                    {formatPrice(item.unitPrice)}
                  </td>

                  {/* Số lượng đã đặt */}
                  <td>{item.quantity}</td>

                  {/* Thành tiền từng sản phẩm */}
                  <td>
                    {formatPrice(
                      item.unitPrice * item.quantity
                    )}
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

        {/* Tổng tiền do Backend trả về */}
        <p className="order-total">

          Tổng thanh toán

          <strong>
            {formatPrice(order.total)}
          </strong>

        </p>

      </section>

      {/* Nút trở về trang chủ */}
      <div className="success-actions">

        <Link className="btn" to="/">
          Tiếp tục mua sắm
        </Link>

      </div>

    </div>
  );
}