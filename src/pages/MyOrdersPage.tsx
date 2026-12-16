// Import các Hook React
import { useEffect, useState } from "react";

// Import Link điều hướng
import { Link } from "react-router";

// Import hàm lấy đơn hàng của tôi
import { getMyOrders } from "../services/orderService";

// Import kiểu dữ liệu đơn hàng
import type {
  OrderSummary,
} from "../services/orderService";

// Import hàm xử lý lỗi
import { getErrorMessage } from "../services/api";

// Import hàm định dạng tiền
import { formatPrice } from "../utils/format";

// Tên các trạng thái đơn hàng
const STATUS_NAMES: Record<string, string> = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  shipping: "Đang giao",
  done: "Hoàn thành",
  completed: "Hoàn thành",
  cancelled: "Đã hủy",
};

// Component đơn hàng của tôi
export default function MyOrdersPage() {

  // State lưu danh sách đơn hàng
  const [orders, setOrders] =
    useState<OrderSummary[] | null>(null);

  // State lưu thông báo lỗi
  const [error, setError] = useState("");

  // Gọi API khi mở trang
  useEffect(() => {

    // Kiểm soát kết quả bất đồng bộ
    let active = true;

    // Gọi API đơn hàng của tôi
    getMyOrders()

      // Lưu danh sách đơn hàng
      .then((data) => {
        if (active) setOrders(data);
      })

      // Lưu thông báo lỗi
      .catch((err) => {
        if (active) {
          setError(getErrorMessage(err));
        }
      });

    // Cleanup khi rời khỏi trang
    return () => {
      active = false;
    };

  }, []);

  // Hiển thị lỗi
  if (error) {
    return (
      <p className="container status error">
        {error}
      </p>
    );
  }

  // Hiển thị trạng thái đang tải
  if (!orders) {
    return (
      <p className="container status">
        Đang tải đơn hàng...
      </p>
    );
  }

  return (
    <div className="container my-orders">

      <h2 className="section-title">
        Đơn hàng của tôi
      </h2>

      {/* Kiểm tra danh sách đơn hàng rỗng */}
      {orders.length === 0 ? (

        <div className="status">

          <p>Bạn chưa có đơn hàng nào.</p>

          <Link to="/">
            Tiếp tục mua sắm
          </Link>

        </div>

      ) : (

        <div className="order-table-wrapper">

          <table className="order-table">

            {/* Tiêu đề bảng */}
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Ngày đặt</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
              </tr>
            </thead>

            {/* Danh sách đơn hàng */}
            <tbody>

              {orders.map((order) => (

                <tr key={order.id}>

                  {/* Link xem chi tiết đơn */}
                  <td>
                    <Link to={`/orders/${order.id}`}>
                      #{order.id}
                    </Link>
                  </td>

                  {/* Ngày đặt hàng */}
                  <td>
                    {new Date(order.createdAt)
                      .toLocaleString("vi-VN")}
                  </td>

                  {/* Tổng tiền */}
                  <td>
                    {formatPrice(order.total)}
                  </td>

                  {/* Trạng thái đơn hàng */}
                  <td>
                    {STATUS_NAMES[order.status] ||
                      order.status}
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      )}

    </div>
  );
}