// Import kiểu dữ liệu sản phẩm
import type { Product } from "../data/products";

// Kiểu dữ liệu danh mục
export type Category = {
  id: number;       // Mã danh mục
  name: string;     // Tên danh mục
};

// Kiểu sắp xếp sản phẩm
export type ProductSort =
  | "newest"
  | "oldest"
  | "name_asc"
  | "name_desc"
  | "price_asc"
  | "price_desc"
  | "stock_asc"
  | "stock_desc";

// Kiểu lọc tồn kho
export type ProductStockStatus =
  | "all"
  | "in_stock"
  | "low_stock"
  | "out_of_stock";

// Kiểu dữ liệu truy vấn
export type ProductQuery = {
  keyword?: string;
  categoryId?: number;
  sort?: ProductSort;
  page?: number;
  limit?: number;
  stockStatus?: ProductStockStatus;
  inStockOnly?: boolean;
};

// Kiểu chi tiết sản phẩm có bộ ảnh
export type ProductDetail = Product & {
  images: string[];
};

// Kiểu dữ liệu phân trang trả về từ API
export type ProductPage = {
  items: Product[];       // Danh sách sản phẩm
  total: number;          // Tổng số sản phẩm
  page: number;           // Trang hiện tại
  totalPages: number;     // Tổng số trang
};

// Phương thức thanh toán được hỗ trợ
export type PaymentMethod =
  | "cod"
  | "payos";

// Trạng thái thanh toán
export type PaymentStatus =
  | "unpaid"
  | "paid"
  | "refund_required"
  | "refunded";

// Kiểu dữ liệu gửi lên khi đặt hàng
export type OrderInput = {
  customerName: string;   // Họ tên khách hàng
  phone: string;          // Số điện thoại
  address: string;        // Địa chỉ giao hàng
  paymentMethod?: PaymentMethod;
  // Danh sách sản phẩm đặt mua
  items: {
    productId: number;    // Mã sản phẩm
    quantity: number;     // Số lượng mua
  }[];
};

// Kiểu dữ liệu đơn hàng nhận từ Backend
export type Order = {
  id: number;             // Mã đơn hàng
  customerName: string;   // Tên khách hàng
  phone: string;          // Số điện thoại
  address: string;        // Địa chỉ
  total: number;          // Tổng tiền đơn hàng
  status: string;         // Trạng thái đơn hàng
  createdAt: string;      // Ngày tạo đơn hàng
  paymentMethod: PaymentMethod | "sepay";

  paymentStatus: PaymentStatus;
  // Danh sách chi tiết đơn hàng
  items: {
    productId: number;    // Mã sản phẩm
    name: string;         // Tên sản phẩm
    quantity: number;     // Số lượng
    unitPrice: number;    // Đơn giá
  }[];
};