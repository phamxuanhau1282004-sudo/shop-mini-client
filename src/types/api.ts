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


// ==========================================
// KIỂU DỮ LIỆU CHI TIẾT ĐƠN HÀNG
// ==========================================

export type Order = {

  // Mã đơn hàng
  id: number;

  // Mã tài khoản đặt hàng
  userId?: number;

  // Họ tên người nhận
  customerName: string;

  // Số điện thoại
  phone: string;

  // Địa chỉ giao hàng
  address: string;

  // Tổng tiền
  total: number;

  // Trạng thái đơn hàng
  status: string;

  // Ngày đặt hàng
  createdAt: string;

  // Phương thức thanh toán
  paymentMethod: PaymentMethod | "sepay";

  // Trạng thái thanh toán
  paymentStatus: PaymentStatus;

  // Trạng thái giao dịch payOS
  payosStatus?: string | null;

  // Thời gian hết hạn thanh toán
  paymentExpiresAt?: number | null;

  // Số tiền thực tế đã nhận
  paymentAmountReceived?: number | null;

  // Danh sách sản phẩm đã đặt
  items: {

    // Mã sản phẩm
    productId: number;

    // Tên sản phẩm
    name: string;

    // Hình ảnh sản phẩm
    image?: string | null;

    // Số lượng mua
    quantity: number;

    // Đơn giá tại thời điểm đặt hàng
    unitPrice: number;

  }[];

};


// ==========================================
// THÔNG TIN THANH TOÁN PAYOS
// ==========================================

export type PayOSPaymentInfo = {

  // Đường dẫn thanh toán dự phòng
  checkoutUrl: string;

  // Mã giao dịch payOS
  orderCode: number;

  // Tổng số tiền phải thanh toán
  amount: number;

  // Thời điểm hết hạn Unix Timestamp
  expiresAt: number;

  // Dữ liệu tạo ảnh QR
  qrCode: string | null;

  // Mã ngân hàng
  bin: string | null;

  // Số tài khoản nhận tiền
  accountNumber: string | null;

  // Tên chủ tài khoản
  accountName: string | null;

  // Nội dung chuyển khoản
  description: string | null;

};
