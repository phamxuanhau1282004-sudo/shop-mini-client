
import { useEffect, useState } from "react";

import {
  Link,
  useNavigate,
  useParams,
} from "react-router";

// Import kiểu dữ liệu sản phẩm
import type { Product } from "../data/products";

// Import các hàm lấy dữ liệu sản phẩm
import {
  getProductById,
  getProducts,
} from "../services/productService";

// Import hàm định dạng giá
import { formatPrice } from "../utils/format";

// Import Hook quản lý giỏ hàng
import { useCart } from "../hooks/useCart";

// Import component hiển thị danh sách sản phẩm
import ProductList from "../components/ProductList";

export default function ProductDetailPage() {

  // Lấy ID sản phẩm từ URL
  const { id } = useParams();

  // Hook điều hướng
  const navigate = useNavigate();

  // Lấy giỏ hàng từ Context
  const { add, items } = useCart();


  // ==========================================
  // 1. KHAI BÁO STATE
  // ==========================================

  // Kết quả tải gắn với ID hiện tại
  const [result, setResult] = useState<{
    id: string | undefined;
    product?: Product;
    error?: string;
  } | null>(null);

  // Số lượng sản phẩm muốn mua
  const [selection, setSelection] = useState({
    id,
    quantity: 1,
  });

  // Khi chuyển ID thì số lượng mặc định về 1
  const quantity =
    selection.id === id ? selection.quantity : 1;

  // Bài tập 7.2: State lưu sản phẩm tương tự
  const [related, setRelated] = useState<{
    id: string | undefined;
    items: Product[];
  }>({
    id: undefined,
    items: [],
  });


  // ==========================================
  // 2. GỌI API LẤY SẢN PHẨM THEO ID
  // ==========================================

  useEffect(() => {

    let active = true;

    getProductById(Number(id))

      // Lưu sản phẩm tìm được
      .then((data) => {
        if (active) {
          setResult({ id, product: data });
        }
      })

      // Xử lý lỗi
      .catch((err: Error) => {
        if (active) {
          setResult({ id, error: err.message });
        }
      });

    // Cleanup khi ID thay đổi
    return () => {
      active = false;
    };

  }, [id]);


  // ==========================================
  // 3. BÀI TẬP 7.2 - SẢN PHẨM TƯƠNG TỰ
  // ==========================================

  useEffect(() => {

    let active = true;

    // Lấy toàn bộ danh sách sản phẩm
    getProducts()

      .then((data) => {

        // Tìm sản phẩm đang được xem
        const current = data.find(
          (p) => p.id === Number(id)
        );

        // Kiểm tra sản phẩm hiện tại có tồn tại không
        const relatedProducts = current
          ? data

              // Lọc sản phẩm cùng danh mục
              // Loại bỏ sản phẩm đang xem
              .filter(
                (p) =>
                  p.category === current.category &&
                  p.id !== current.id
              )

              // Chỉ lấy tối đa 3 sản phẩm
              .slice(0, 3)

          // Nếu không tìm thấy thì trả về mảng rỗng
          : [];

        // Cập nhật danh sách sản phẩm tương tự
        if (active) {
          setRelated({
            id,
            items: relatedProducts,
          });
        }

      })

      // Nếu gọi API thất bại
      .catch(() => {
        if (active) {
          setRelated({
            id,
            items: [],
          });
        }
      });

    // Cleanup khi rời trang hoặc thay đổi ID
    return () => {
      active = false;
    };

  }, [id]);


  // ==========================================
  // 4. KIỂM TRA TRẠNG THÁI
  // ==========================================

  // Đang tải dữ liệu của ID hiện tại
  if (!result || result.id !== id) {
    return (
      <p className="container status">
        Đang tải sản phẩm...
      </p>
    );
  }

  // Có lỗi khi gọi API
  if (result.error) {
    return (
      <p className="container status error">
        {result.error}
      </p>
    );
  }

  // Lấy sản phẩm từ kết quả
  const product = result.product;

  // Không tìm thấy sản phẩm
  if (!product) {
    return (
      <div className="container status">

        <h2>Không tìm thấy sản phẩm.</h2>

        <Link to="/">
          ← Về trang chủ
        </Link>

      </div>
    );
  }


  // ==========================================
  // 5. KIỂM TRA SỐ LƯỢNG
  // ==========================================

  // Số lượng sản phẩm đã có trong giỏ hàng
  const quantityInCart =
    items.find(
      (item) => item.product.id === product.id
    )?.quantity ?? 0;

  // Số lượng còn được phép mua
  const remaining = Math.max(
    0,
    product.stock - quantityInCart
  );

  // Kiểm tra số lượng mua có hợp lệ không
  const canBuy =
    Number.isInteger(quantity) &&
    quantity >= 1 &&
    quantity <= remaining;


  // ==========================================
  // 6. HÀM MUA NGAY
  // ==========================================

  const handleBuy = () => {

    // Kiểm tra số lượng trước khi mua
    if (!canBuy) return;

    // Thêm sản phẩm vào giỏ hàng
    add(product, quantity);

    // Chuyển đến trang giỏ hàng
    navigate("/cart");
  };


  // ==========================================
  // 7. HIỂN THỊ GIAO DIỆN
  // ==========================================

  return (
    <div className="container detail-page">

      {/* Đường dẫn điều hướng */}
      {/* Breadcrumb điều hướng trang chi tiết */}
        <div className="breadcrumb">

        {/* Quay về trang chủ */}
        <Link to="/">
        Trang chủ
        </Link>

        <span>›</span>

        {/* Chuyển đến danh mục sản phẩm */}
        <Link
        to={`/category/${encodeURIComponent(product.category)}`}
        >
        {product.category}
        </Link>

        <span>›</span>

        {/* Tên sản phẩm đang xem */}
        <span>{product.name}</span>

        </div>


      {/* =====================================
          THÔNG TIN CHI TIẾT SẢN PHẨM
      ====================================== */}

      <div className="detail">

        {/* Hình ảnh sản phẩm */}
        <img
          src={product.image}
          alt={product.name}
        />

        {/* Thông tin chi tiết */}
        <div className="detail-info">

          {/* Bài tập 7.1: Link danh mục sản phẩm */}
          <Link
            className="product-category"
            to={`/category/${encodeURIComponent(product.category)}`}
          >
            {product.category}
          </Link>

          {/* Tên sản phẩm */}
          <h1>{product.name}</h1>

          {/* Giá sản phẩm */}
          <p className="product-price detail-price">
            {formatPrice(product.price)}
          </p>

          {/* Mô tả sản phẩm */}
          <p>
            {product.description ||
              "Chưa có mô tả sản phẩm."}
          </p>

          {/* Số lượng tồn kho */}
          <p>
            Còn lại: {product.stock} sản phẩm
          </p>

          {/* Kiểm tra sản phẩm còn hàng hay không */}
          {product.stock > 0 ? (

            <div className="detail-actions">

              {/* Nhập số lượng muốn mua */}
              <input
                type="number"
                min={1}
                max={Math.max(1, remaining)}
                value={quantity}
                disabled={remaining <= 0}
                onChange={(e) =>
                  setSelection({
                    id,
                    quantity: Number(e.target.value),
                  })
                }
              />

              {/* Nút mua ngay */}
              <button
                className="btn"
                onClick={handleBuy}
                disabled={!canBuy}
              >
                {remaining > 0
                  ? "Mua ngay"
                  : "Đã đạt tồn kho"}
              </button>

            </div>

          ) : (

            /* Thông báo sản phẩm hết hàng */
            <span className="badge-out">
              Hết hàng
            </span>

          )}

        </div>

      </div>


      {/* =====================================
          BÀI TẬP 7.2 - SẢN PHẨM TƯƠNG TỰ
      ====================================== */}

      {/* Chỉ hiển thị khi có sản phẩm tương tự */}
      {related.id === id &&
        related.items.length > 0 && (

          <div className="related-products">

            {/* Tái sử dụng component ProductList */}
            <ProductList
              title="Sản phẩm tương tự"
              items={related.items}
            />

          </div>

      )}

    </div>
  );
}
