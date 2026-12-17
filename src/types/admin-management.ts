// Các trạng thái đơn hàng
export type AdminOrderStatus =
  | "pending"
  | "confirmed"
  | "shipping"
  | "done"
  | "cancelled";

// Kiểu trạng thái thanh toán
export type PaymentStatus =
  | "unpaid"
  | "paid"
  | "refund_required"
  | "refunded";

// Kiểu sắp xếp đơn hàng
export type OrderSort =
  | "newest"
  | "oldest"
  | "total_asc"
  | "total_desc"
  | "name_asc"
  | "name_desc";

// Kiểu sắp xếp khách hàng
export type CustomerSort =
  | "newest"
  | "oldest"
  | "name_asc"
  | "name_desc"
  | "orders_desc"
  | "orders_asc"
  | "total_desc";

// Kiểu phân trang dùng chung
export type PageResult<T> = {
  items: T[];
  total: number;
  page: number;
  totalPages: number;
};

// Query đơn hàng
export type AdminOrderQuery = {
  keyword: string;
  page: number;
  limit: number;
  status: AdminOrderStatus | "all";
  paymentStatus: PaymentStatus | "all";
  sort: OrderSort;
  // Phương thức thanh toán cần lọc
  paymentMethod?: "all" | "cod" | "payos" | "sepay";
};

// Query khách hàng
export type AdminCustomerQuery = {
  keyword: string;
  page: number;
  limit: number;
  sort: CustomerSort;
};

// Dữ liệu danh sách đơn hàng
export type AdminOrder = {
  id: number;
  userId: number | null;
  customerName: string;
  phone: string;
  address: string;
  email: string | null;
  total: number;
  status: AdminOrderStatus;
  paymentMethod: "cod" | "sepay" | "payos";
  paymentStatus: PaymentStatus;
  createdAt: string;
  // Trạng thái giao dịch tại payOS
  payosStatus?: string | null;

  // Thời điểm hết hạn thanh toán
  paymentExpiresAt?: number | null;

  // Số tiền thực nhận qua payOS
  paymentAmountReceived?: number | null;
};

// Dữ liệu chi tiết đơn hàng
export type AdminOrderDetail = AdminOrder & {
  items: {
    productId: number;
    name: string;
    quantity: number;
    unitPrice: number;
    image?: string | null;
  }[];
};

// Dữ liệu khách hàng
export type AdminCustomer = {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  address: string | null;
  avatar: string | null;
  createdAt: string;
  totalOrders: number;
  completedOrderValue: number;
};

// Chi tiết khách hàng
export type AdminCustomerDetail = AdminCustomer & {
  orders: {
    id: number;
    total: number;
    status: AdminOrderStatus;
    paymentStatus: PaymentStatus;
    createdAt: string;
  }[];
};