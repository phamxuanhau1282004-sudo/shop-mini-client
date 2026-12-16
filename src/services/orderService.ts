// Import Axios instance dùng chung
import { api } from "./api";

// Import kiểu dữ liệu đơn hàng
import type {
  Order,
  OrderInput,
} from "../types/api";

// Hàm tạo đơn hàng mới
export async function createOrder(
  input: OrderInput
): Promise<Order> {

  // Gọi POST /api/orders
  const res = await api.post<Order>(
    "/orders",
    input
  );

  // Trả về đơn hàng vừa được tạo
  return res.data;
}

// Hàm lấy chi tiết đơn hàng theo ID
export async function getOrderById(
  id: number
): Promise<Order> {

  // Gọi GET /api/orders/:id
  const res = await api.get<Order>(
    `/orders/${id}`
  );

  // Trả về thông tin đơn hàng
  return res.data;
}

// Kiểu dữ liệu tóm tắt đơn hàng
export type OrderSummary = {
  id: number;          // Mã đơn hàng
  total: number;       // Tổng tiền
  status: string;      // Trạng thái
  createdAt: string;   // Ngày đặt
};

// Hàm lấy danh sách đơn hàng của tài khoản hiện tại
export async function getMyOrders():
  Promise<OrderSummary[]> {

  // Gọi API đơn hàng của tôi
  const res = await api.get<OrderSummary[]>(
    "/orders/my"
  );

  // Trả về danh sách đơn hàng
  return res.data;
}