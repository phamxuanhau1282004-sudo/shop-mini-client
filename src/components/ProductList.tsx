
import ProductCard from "./ProductCard";
import type { Product } from "../data/products";

// Khai báo các props nhận từ App
type Props = {
  title: string;
  items: Product[];

  // Callback thêm sản phẩm vào giỏ
  onAdd: (product: Product) => void;
};

export default function ProductList({ title, items, onAdd }: Props) {
  return (
    <section className="container">

      {/* Tiêu đề và số lượng sản phẩm */}
      <h2 className="section-title">
        {title} <small>({items.length})</small>
      </h2>

      {/* Kiểm tra danh sách có sản phẩm không */}
      {items.length === 0 ? (

        // Thông báo khi tìm kiếm không có kết quả
        <p className="empty">
          Không tìm thấy sản phẩm phù hợp.
        </p>

      ) : (

        <div className="product-grid">

          {/* Duyệt qua danh sách sản phẩm */}
          {items.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              onAdd={onAdd}
            />
          ))}

        </div>

      )}

    </section>
  );
}
