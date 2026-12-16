// Import kiểu dữ liệu danh mục và sắp xếp
import type {
  Category,
  ProductSort,
} from "../types/api";

// Khai báo dữ liệu truyền vào SearchBar
type Props = {
  keyword: string;                                  // Từ khóa
  categoryId: string;                               // ID danh mục
  sort: ProductSort;                                // Kiểu sắp xếp
  categories: Category[];                          // Danh sách danh mục
  onKeywordChange: (value: string) => void;         // Đổi từ khóa
  onCategoryChange: (value: string) => void;        // Đổi danh mục
  onSortChange: (value: ProductSort) => void;       // Đổi sắp xếp
};

// Component thanh tìm kiếm
export default function SearchBar(props: Props) {

  return (
    <div className="container search-bar">

      {/* Ô tìm kiếm sản phẩm */}
      <input
        type="text"
        placeholder="Tìm sản phẩm..."
        value={props.keyword}
        onChange={(e) =>
          props.onKeywordChange(e.target.value)
        }
      />

      {/* Danh sách lựa chọn danh mục */}
      <select
        value={props.categoryId}
        onChange={(e) =>
          props.onCategoryChange(e.target.value)
        }
      >

        {/* Hiển thị tất cả danh mục */}
        <option value="">
          Tất cả danh mục
        </option>

        {/* Duyệt danh sách danh mục từ API */}
        {props.categories.map((category) => (
          <option
            key={category.id}
            value={category.id}
          >
            {category.name}
          </option>
        ))}

      </select>

      {/* Danh sách lựa chọn kiểu sắp xếp */}
      <select
        value={props.sort}
        onChange={(e) =>
          props.onSortChange(
            e.target.value as ProductSort
          )
        }
      >

        {/* Sắp xếp sản phẩm mới nhất */}
        <option value="newest">
          Mới nhất
        </option>

        {/* Sắp xếp giá tăng dần */}
        <option value="price_asc">
          Giá tăng dần
        </option>

        {/* Sắp xếp giá giảm dần */}
        <option value="price_desc">
          Giá giảm dần
        </option>

      </select>

    </div>
  );
}