
import type { SortOrder } from "../utils/product";

// Khai báo props nhận từ App
type Props = {

  // Từ khóa tìm kiếm
  keyword: string;

  // Danh mục đang được chọn
  category: string;

  // Kiểu sắp xếp: asc, desc hoặc mặc định
  sort: SortOrder | "";

  // Danh sách các danh mục
  categories: string[];

  // Callback cập nhật từ khóa
  onKeywordChange: (value: string) => void;

  // Callback cập nhật danh mục
  onCategoryChange: (value: string) => void;

  // Callback cập nhật kiểu sắp xếp
  onSortChange: (value: SortOrder | "") => void;
};

export default function SearchBar(props: Props) {
  return (
    <div className="container search-bar">

      {/* Ô nhập từ khóa tìm kiếm */}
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

        {/* Chuỗi rỗng đại diện cho tất cả danh mục */}
        <option value="">
          Tất cả danh mục
        </option>

        {/* Tạo các lựa chọn từ danh sách danh mục */}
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

    </div>
  );
}
