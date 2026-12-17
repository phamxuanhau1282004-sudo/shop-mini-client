
// Import Axios instance dùng chung
import { api } from "./api";

// Import kiểu dữ liệu đơn hàng
import type {
  Order,
  OrderInput,
  PaymentStatus,
} from "../types/api";

// ==========================================
// 1. TẠO ĐƠN HÀNG
// ==========================================

export async function createOrder(
  input: OrderInput
): Promise<Order> {

  const res = await api.post<Order>(
    "/orders",
    input
  );

  return res.data;

}

// ==========================================
// 2. LẤY CHI TIẾT ĐƠN HÀNG
// ==========================================

export async function getOrderById(
  id: number
): Promise<Order> {

  const res = await api.get<Order>(
    `/orders/${id}`
  );

  return res.data;

}

// ==========================================
// 3. KIỂU DỮ LIỆU TÓM TẮT ĐƠN HÀNG
// ==========================================

export type OrderSummary = {

  // Mã đơn hàng
  id: number;

  // Tổng tiền
  total: number;

  // Trạng thái xử lý đơn hàng
  status: string;

  // Ngày đặt
  createdAt: string;

  // Phương thức thanh toán
  paymentMethod: Order["paymentMethod"];

  // Trạng thái thanh toán
  paymentStatus: PaymentStatus;

  // Trạng thái giao dịch payOS
  payosStatus: string | null;

  // Thời điểm hết hạn thanh toán
  paymentExpiresAt: number | null;

  // Số tiền thực tế đã nhận
  paymentAmountReceived: number | null;

};

// ==========================================
// 4. LẤY DANH SÁCH ĐƠN HÀNG CỦA TÔI
// ==========================================

export async function getMyOrders():
  Promise<OrderSummary[]> {

  const res = await api.get<OrderSummary[]>(
    "/orders/my"
  );

  return res.data;

}
