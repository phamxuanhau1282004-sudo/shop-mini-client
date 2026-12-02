
import type { SortOrder } from "../utils/product";

// Khai báo các props nhận từ App
type Props = {
  // Từ khóa tìm kiếm
  keyword: string;

  // Danh mục đang được chọn
  category: string;

  // Kiểu sắp xếp sản phẩm
  sort: SortOrder | "";

  // Danh sách danh mục
  categories: string[];

  // Hàm cập nhật từ khóa
  onKeywordChange: (value: string) => void;

  // Hàm cập nhật danh mục
  onCategoryChange: (value: string) => void;

  // Hàm cập nhật kiểu sắp xếp
  onSortChange: (value: SortOrder | "") => void;

  // Bài tập 2: Trạng thái checkbox
  inStockOnly: boolean;

  // Hàm cập nhật trạng thái checkbox
  onInStockOnlyChange: (value: boolean) => void;
};

export default function SearchBar(props: Props) {
  return (
    <div className="container search-bar">

      {/* Ô nhập từ khóa tìm kiếm sản phẩm */}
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
        value={props.category}
        onChange={(e) =>
          props.onCategoryChange(e.target.value)
        }
      >
        <option value="">
          Tất cả danh mục
        </option>

        {/* Duyệt danh sách danh mục */}
        {props.categories.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      {/* Danh sách lựa chọn sắp xếp */}
      <select
        value={props.sort}
        onChange={(e) =>
          props.onSortChange(
            e.target.value as SortOrder | ""
          )
        }
      >
        <option value="">
          Sắp xếp mặc định
        </option>

        <option value="asc">
          Giá tăng dần
        </option>

        <option value="desc">
          Giá giảm dần
        </option>
      </select>

      {/* Bài tập 2: Checkbox lọc sản phẩm còn hàng */}
      <label className="stock-filter">
        <input
          type="checkbox"
          checked={props.inStockOnly}
          onChange={(e) =>
            props.onInStockOnlyChange(e.target.checked)
          }
        />

        Chỉ hiện sản phẩm còn hàng
      </label>

    </div>
  );
}
