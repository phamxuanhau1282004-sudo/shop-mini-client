
import type {
    OrderSummary,
  } from "../services/orderService";
  
  // ==========================================
  // 1. TÊN PHƯƠNG THỨC THANH TOÁN
  // ==========================================
  
  export const PAYMENT_METHOD_LABELS = {
  
    cod: "Thanh toán khi nhận hàng",
  
    payos: "Chuyển khoản payOS",
  
    sepay: "Chuyển khoản SePay",
  
  };
  
  // ==========================================
  // 2. TÊN TRẠNG THÁI THANH TOÁN
  // ==========================================
  
  export const PAYMENT_STATUS_LABELS = {
  
    unpaid: "Chưa thanh toán",
  
    paid: "Đã thanh toán",
  
    refund_required: "Cần hoàn tiền",
  
    refunded: "Đã hoàn tiền",
  
  };
  
  // ==========================================
  // 3. KIỂM TRA GIAO DỊCH CẦN ĐỐI SOÁT
  // ==========================================
  
  export function needsPaymentReview(
    order: OrderSummary
  ): boolean {
  
    return (
  
      order.paymentMethod === "payos" &&
  
      order.paymentStatus === "unpaid" &&
  
      (
        order.payosStatus === "review" ||
        Number(order.paymentAmountReceived ?? 0) > 0
      )
  
    );
  
  }
  
  // ==========================================
  // 4. KIỂM TRA HẾT THỜI GIAN THANH TOÁN
  // ==========================================
  
  export function isPaymentExpired(
    order: OrderSummary,
    now: number
  ): boolean {
  
    return (
  
      order.paymentMethod === "payos" &&
  
      order.paymentStatus === "unpaid" &&
  
      (
        order.payosStatus === "expired" ||
  
        (
          order.paymentExpiresAt !== null &&
          order.paymentExpiresAt <= now
        )
      )
  
    );
  
  }
  
  // ==========================================
  // 5. KIỂM TRA CÓ THỂ TIẾP TỤC THANH TOÁN
  // ==========================================
  
  export function canResumePayment(
    order: OrderSummary,
    now: number
  ): boolean {
  
    return (
  
      // Chỉ hỗ trợ payOS
      order.paymentMethod === "payos" &&
  
      // Đơn đang chờ xác nhận
      order.status === "pending" &&
  
      // Chưa thanh toán
      order.paymentStatus === "unpaid" &&
  
      // Giao dịch đang chờ
      order.payosStatus === "pending" &&
  
      // Có thời hạn thanh toán hợp lệ
      order.paymentExpiresAt !== null &&
  
      // Chưa hết thời gian
      order.paymentExpiresAt > now &&
  
      // Không có giao dịch cần đối soát
      !needsPaymentReview(order)
  
    );
  
  }
  