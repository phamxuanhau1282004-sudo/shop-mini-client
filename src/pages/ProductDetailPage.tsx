import { useEffect, useState } from "react";

import {
  Link,
  useNavigate,
  useParams,
} from "react-router";

import type { Product } from "../data/products";
import { getProductById } from "../services/productService";
import { formatPrice } from "../utils/format";
import { useCart } from "../hooks/useCart";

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


  // ==========================================
  // 2. GỌI API THEO ID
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
  // 3. KIỂM TRA TRẠNG THÁI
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
  // 4. KIỂM TRA SỐ LƯỢNG
  // ==========================================

  // Số lượng đã có trong giỏ
  const quantityInCart =
    items.find(
      (item) => item.product.id === product.id
    )?.quantity ?? 0;

  // Số lượng còn được phép mua
  const remaining = Math.max(
    0,
    product.stock - quantityInCart
  );

  const canBuy =
    Number.isInteger(quantity) &&
    quantity >= 1 &&
    quantity <= remaining;


  // ==========================================
  // 5. HÀM MUA NGAY
  // ==========================================

  const handleBuy = () => {

    // Kiểm tra số lượng trước khi mua
    if (!canBuy) return;

    // Thêm vào giỏ
    add(product, quantity);

    // Chuyển đến trang giỏ hàng
    navigate("/cart");
  };


  // ==========================================
  // 6. HIỂN THỊ GIAO DIỆN
  // ==========================================

  return (
    <div className="container detail-page">

      {/* Đường dẫn điều hướng */}
      <div className="breadcrumb">
        <Link to="/">Trang chủ</Link>
        <span> / </span>
        <span>{product.name}</span>
      </div>

      <div className="detail">

        {/* Hình ảnh sản phẩm */}
        <img
          src={product.image}
          alt={product.name}
        />

        {/* Thông tin chi tiết */}
        <div className="detail-info">

          <span className="product-category">
            {product.category}
          </span>

          {/* Tên sản phẩm */}
          <h1>{product.name}</h1>

          {/* Giá sản phẩm */}
          <p className="product-price detail-price">
            {formatPrice(product.price)}
          </p>

          {/* Mô tả */}
          <p>
            {product.description ||
              "Chưa có mô tả sản phẩm."}
          </p>

          {/* Số lượng tồn kho */}
          <p>
            Còn lại: {product.stock} sản phẩm
          </p>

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

            <span className="badge-out">
              Hết hàng
            </span>

          )}

        </div>

      </div>
    </div>
  );
}