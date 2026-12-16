// Kiểu trạng thái đơn hàng
export type DashboardOrderStatus =
  | "pending"
  | "confirmed"
  | "shipping"
  | "done"
  | "cancelled";

// Kiểu dữ liệu đơn hàng gần đây
export type RecentOrder = {
  id: number;
  customerName: string;
  total: number;
  status: DashboardOrderStatus;
  paymentStatus: string;
  createdAt: string;
};

// Kiểu sản phẩm sắp hết hàng
export type LowStockProduct = {
  id: number;
  name: string;
  stock: number;
  image: string | null;
};

// Kiểu dữ liệu thống kê Dashboard
export type DashboardStats = {
  totalProducts: number;
  totalCategories: number;
  totalOrders: number;
  totalCustomers: number;

  completedOrderValue: number;
  pendingOrders: number;

  orderStatus: Record<
    DashboardOrderStatus,
    number
  >;

  recentOrders: RecentOrder[];
  lowStockProducts: LowStockProduct[];
};