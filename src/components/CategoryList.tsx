// Import Link để điều hướng giữa các trang
import { Link } from "react-router";

// Import kiểu dữ liệu danh mục từ API
import type { Category } from "../types/api";

// Khai báo dữ liệu truyền vào component
type Props = {
  categories: Category[];
};

// Component hiển thị danh mục
export default function CategoryList({
  categories,
}: Props) {

  return (
    <section className="container categories">

      {/* Tiêu đề danh mục */}
      <h2>Danh mục sản phẩm</h2>

      {/* Danh sách danh mục */}
      <div className="category-list">

        {/* Duyệt các danh mục từ API */}
        {categories.map((category) => (

          // Chuyển về danh sách sản phẩm thuộc danh mục
          <Link
            key={category.id}
            className="category-item"
            to={`/?categoryId=${category.id}`}
          >

            {/* Tên danh mục */}
            {category.name}

          </Link>
        ))}

      </div>

    </section>
  );
}