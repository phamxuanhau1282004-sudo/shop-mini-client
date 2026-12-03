import { Link } from "react-router";

import { products } from "../data/products";
import { getCategories } from "../utils/product";

export default function CategoryList() {

  // Lấy danh sách danh mục không trùng lặp
  const categories = getCategories(products);

  return (
    <section className="container">

      <h2 className="section-title">
        Danh mục sản phẩm
      </h2>

      <div className="category-list">

        {/* Duyệt qua từng danh mục */}
        {categories.map((category) => (

          <Link
            key={category}
            className="category-item"
            to={`/category/${encodeURIComponent(category)}`}
          >
            {category}
          </Link>

        ))}

      </div>

    </section>
  );
}