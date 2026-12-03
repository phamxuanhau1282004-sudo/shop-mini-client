import ProductCard from "./ProductCard";
import type { Product } from "../data/products";

// Không cần prop onAdd vì đã sử dụng Context
type Props = {
  title: string;
  items: Product[];
};

export default function ProductList({
  title,
  items,
}: Props) {
  return (
    <section className="container">

      {/* Tiêu đề và số lượng sản phẩm */}
      <h2 className="section-title">
        {title} <small>({items.length})</small>
      </h2>

      {/* Thông báo khi không có kết quả */}
      {items.length === 0 ? (

        <p className="empty">
          Không tìm thấy sản phẩm phù hợp.
        </p>

      ) : (

        <div className="product-grid">

          {/* Hiển thị từng sản phẩm */}
          {items.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
            />
          ))}

        </div>
      )}

    </section>
  );
}