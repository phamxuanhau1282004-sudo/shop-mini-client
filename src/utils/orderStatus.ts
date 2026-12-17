import type {
    AdminOrderStatus,
    PaymentStatus,
  } from "../types/admin-management";
  
  // Tên các trạng thái đơn hàng
  export const ORDER_STATUS_LABELS: Record<
    AdminOrderStatus,
    string
  > = {
    pending: "Chờ xác nhận",
    confirmed: "Đã xác nhận",
    shipping: "Đang giao hàng",
    done: "Hoàn thành",
    cancelled: "Đã hủy",
  };
  
  // Tên các trạng thái thanh toán
  export const PAYMENT_STATUS_LABELS: Record<
    PaymentStatus,
    string
  > = {
    unpaid: "Chưa thanh toán",
    paid: "Đã thanh toán",
    refund_required: "Chờ hoàn tiền",
    refunded: "Đã hoàn tiền",
  };
  
  // Các trạng thái được phép chuyển tiếp
  export const ORDER_TRANSITIONS: Record<
    AdminOrderStatus,
    AdminOrderStatus[]
  > = {
    pending: ["confirmed", "cancelled"],
    confirmed: ["shipping", "cancelled"],
    shipping: ["done"],
    done: [],
    cancelled: [],
  };
  
  // Phương thức thanh toán
  export const PAYMENT_METHOD_LABELS = {
    cod: "Thanh toán khi nhận hàng",
    sepay: "Chuyển khoản SePay",
    payos: "Chuyển khoản payOS",
  };