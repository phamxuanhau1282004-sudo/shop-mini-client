// Import Hook quản lý state và gọi API
import { useEffect, useState } from "react";

// Import các công cụ điều hướng
import {
  Link,
  useNavigate,
  useParams,
} from "react-router";

// Import kiểu dữ liệu sản phẩm
import type { Product } from "../data/products";

// Import các hàm gọi API sản phẩm
import {
  getProductById,
  getProducts,
} from "../services/productService";

// Import hàm xử lý thông báo lỗi
import { getErrorMessage } from "../services/api";

// Import hàm định dạng tiền
import { formatPrice } from "../utils/format";

// Import Hook sử dụng giỏ hàng
import { useCart } from "../hooks/useCart";

// Import danh sách sản phẩm
import ProductList from "../components/ProductList";

// Import kiểu chi tiết sản phẩm
import type {
  ProductDetail
} from "../types/api";

// Import bộ ảnh sản phẩm
import ProductGallery
  from "../components/ProductGallery";

// Import component hiển thị mô tả HTML
import RichDescription
  from "../components/RichDescription";

// Kiểu dữ liệu kết quả tải sản phẩm
type DetailResult = {
  id: string | undefined;
  product?: ProductDetail;
  error?: string;
};

// Kiểu dữ liệu sản phẩm liên quan
type RelatedResult = {
  id: number;
  items?: Product[];
  error?: string;
};

// Component trang chi tiết
export default function ProductDetailPage() {

  // Lấy ID sản phẩm từ URL
  const { id } = useParams();

  // Hook điều hướng
  const navigate = useNavigate();

  // Lấy các chức năng và dữ liệu giỏ hàng
  const { add, items } = useCart();

  // State lưu kết quả tải sản phẩm
  const [result, setResult] =
    useState<DetailResult | null>(null);

  // State lưu sản phẩm cùng danh mục
  const [related, setRelated] =
    useState<RelatedResult | null>(null);

  // State lưu số lượng khách muốn mua
  const [selection, setSelection] = useState({
    id,
    quantity: 1,
  });

  // Khi đổi sản phẩm, đặt số lượng mặc định về 1
  const quantity =
    selection.id === id
      ? selection.quantity
      : 1;

  // ==========================================
  // 1. GỌI API CHI TIẾT
  // ==========================================

  useEffect(() => {

    // Kiểm soát kết quả bất đồng bộ
    let active = true;

    // Gọi API theo ID sản phẩm
    getProductById(Number(id))

      // Lưu sản phẩm nhận được
      .then((product) => {
        if (active) {
          setResult({ id, product });
        }
      })

      // Xử lý lỗi từ Backend
      .catch((err) => {
        if (active) {
          setResult({
            id,
            error: getErrorMessage(err),
          });
        }
      });

    // Cleanup khi chuyển sang sản phẩm khác
    return () => {
      active = false;
    };

  }, [id]);

  // Chỉ sử dụng dữ liệu của ID hiện tại
  const product =
    result?.id === id
      ? result?.product
      : undefined;

  // ==========================================
  // 2. LẤY SẢN PHẨM CÙNG DANH MỤC
  // ==========================================

  useEffect(() => {

    // Chỉ gọi API khi đã có danh mục sản phẩm
    if (!product || !product.categoryId) return;

    // Kiểm soát kết quả bất đồng bộ
    let active = true;

    // Gọi API lấy tối đa 4 sản phẩm cùng danh mục
    getProducts({
      categoryId: product.categoryId,
      limit: 4,
    })

      // Lưu danh sách sản phẩm cùng danh mục
      .then((data) => {
        if (active) {
          setRelated({
            id: product.id,

            // Loại bỏ sản phẩm đang được xem
            items: data.items.filter(
              (item) => item.id !== product.id
            ),
          });
        }
      })

      // Xử lý lỗi tải sản phẩm cùng danh mục
      .catch((err) => {
        if (active) {
          setRelated({
            id: product.id,
            error: getErrorMessage(err),
          });
        }
      });

    // Cleanup khi đổi sản phẩm
    return () => {
      active = false;
    };

  }, [product]);

  // ==========================================
  // 3. KIỂM TRA TRẠNG THÁI
  // ==========================================

  // Hiển thị trạng thái đang tải
  if (!result || result.id !== id) {
    return (
      <p className="container status">
        Đang tải sản phẩm...
      </p>
    );
  }

  // Hiển thị lỗi hoặc sản phẩm không tồn tại
  if (result.error || !product) {
    return (
      <div className="container status">

        {/* Thông báo lỗi từ Backend */}
        <p className="error">
          {result.error || "Không tìm thấy sản phẩm"}
        </p>

        {/* Quay về trang chủ */}
        <Link to="/">
          ← Về trang chủ
        </Link>

      </div>
    );
  }

  // Lấy kết quả sản phẩm liên quan đúng với ID hiện tại
  const relatedResult =
    related?.id === product.id
      ? related
      : null;

  // ==========================================
  // 4. KIỂM TRA SỐ LƯỢNG MUA
  // ==========================================

  // Lấy số lượng đã tồn tại trong giỏ hàng
  const quantityInCart =
    items.find(
      (item) => item.product.id === product.id
    )?.quantity ?? 0;

  // Tính số lượng còn được phép mua
  const remaining = Math.max(
    0,
    product.stock - quantityInCart
  );

  // Kiểm tra số lượng mua có hợp lệ hay không
  const canBuy =
    Number.isInteger(quantity) &&
    quantity >= 1 &&
    quantity <= remaining;

  // ==========================================
  // 5. CÁC HÀM XỬ LÝ GIỎ HÀNG
  // ==========================================

  // Hàm thêm sản phẩm vào giỏ
  const handleAdd = () => {

    // Không thêm nếu vượt số lượng tồn kho
    if (!canBuy) return;

    // Thêm sản phẩm vào giỏ hàng
    add(product, quantity);
  };

  // Hàm mua ngay
  const handleBuy = () => {

    // Kiểm tra số lượng hợp lệ
    if (!canBuy) return;

    // Thêm sản phẩm vào giỏ hàng
    add(product, quantity);

    // Chuyển sang trang giỏ hàng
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

        <Link
          to={
            product.categoryId
              ? `/?categoryId=${product.categoryId}`
              : "/"
          }
        >
          {product.category}
        </Link>

        <span> / </span>

        <span>{product.name}</span>

      </div>

      {/* Khung thông tin chi tiết sản phẩm */}
      <div className="detail">

        {/* Bộ ảnh chi tiết sản phẩm */}
        <ProductGallery
          key={product.id}
          name={product.name}
          image={product.image}
          images={product.images}
        />

        {/* Thông tin sản phẩm */}
        <div className="detail-info">

          {/* Danh mục sản phẩm */}
          <Link
            className="product-category"
            to={
              product.categoryId
                ? `/?categoryId=${product.categoryId}`
                : "/"
            }
          >
            {product.category}
          </Link>

          {/* Tên sản phẩm */}
          <h1>{product.name}</h1>

          {/* Giá sản phẩm */}
          <p className="product-price detail-price">
            {formatPrice(product.price)}
          </p>

          {/* Mô tả sản phẩm từ CKEditor */}
          <RichDescription
            content={product.description}
          />

          {/* Số lượng tồn kho */}
          <p>
            Còn lại: {product.stock} sản phẩm
          </p>

          {/* Kiểm tra tình trạng tồn kho */}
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

              {/* Nút thêm vào giỏ hàng */}
              <button
                className="btn"
                disabled={!canBuy}
                onClick={handleAdd}
              >
                Thêm vào giỏ
              </button>

              {/* Nút mua ngay */}
              <button
                className="btn"
                disabled={!canBuy}
                onClick={handleBuy}
              >
                {remaining > 0
                  ? "Mua ngay"
                  : "Đã đạt tồn kho"}
              </button>

            </div>

          ) : (

            /* Hiển thị khi sản phẩm hết hàng */
            <span className="badge-out">
              Hết hàng
            </span>

          )}

        </div>

      </div>

      {/* Bài tập về nhà: Sản phẩm cùng danh mục */}
      <section className="related-products">

        {product.categoryId && !relatedResult ? (

          <p className="status">
            Đang tải sản phẩm cùng danh mục...
          </p>

        ) : relatedResult?.error ? (

          <p className="error">
            {relatedResult.error}
          </p>

        ) : relatedResult?.items?.length ? (

          <ProductList
            title="Sản phẩm cùng danh mục"
            items={relatedResult.items}
          />

        ) : (

          <p>Không có sản phẩm cùng danh mục khác.</p>

        )}

      </section>

    </div>
  );
}