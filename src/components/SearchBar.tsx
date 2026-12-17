// Import kiểu dữ liệu
import type {
  Category,
  ProductSort,
} from "../types/api";

// Import component tìm kiếm dùng chung
import SearchInput from "./SearchInput";

// ==========================================
// 1. KHAI BÁO PROPS
// ==========================================

type Props = {

  // Từ khóa tìm kiếm
  keyword: string;

  // ID danh mục đang chọn
  categoryId: string;

  // Kiểu sắp xếp
  sort: ProductSort;

  // Danh sách danh mục
  categories: Category[];

  // Trạng thái đang tải
  loading?: boolean;

  // Thay đổi từ khóa
  onKeywordChange: (value: string) => void;

  // Thay đổi danh mục
  onCategoryChange: (value: string) => void;

  // Thay đổi kiểu sắp xếp
  onSortChange: (value: ProductSort) => void;

  // Làm mới dữ liệu
  onRefresh: () => void;

};

// ==========================================
// 2. COMPONENT THANH TÌM KIẾM
// ==========================================

export default function SearchBar({

  keyword,

  categoryId,

  sort,

  categories,

  loading = false,

  onKeywordChange,

  onCategoryChange,

  onSortChange,

  onRefresh,

}: Props) {

  return (

    <div className="container search-bar">

      {/* Ô tìm kiếm có nút X và Refresh */}
      <SearchInput

        value={keyword}

        onChange={onKeywordChange}

        onRefresh={onRefresh}

        loading={loading}

        placeholder="Tìm sản phẩm..."

      />

      {/* Bộ lọc danh mục */}
      <select

        value={categoryId}

        aria-label="Lọc theo danh mục"

        onChange={(e) => {

          onCategoryChange(e.target.value);

        }}

      >

        <option value="">

          Tất cả danh mục

        </option>

        {/* Duyệt danh mục từ Backend */}
        {categories.map((category) => (

          <option

            key={category.id}

            value={String(category.id)}

          >

            {category.name}

          </option>

        ))}

      </select>

      {/* Bộ lọc sắp xếp */}
      <select

        value={sort}

        aria-label="Sắp xếp sản phẩm"

        onChange={(e) => {

          onSortChange(
            e.target.value as ProductSort
          );

        }}

      >

        <option value="newest">

          Mới nhất

        </option>

        <option value="oldest">

          Cũ nhất

        </option>

        <option value="name_asc">

          Tên A-Z

        </option>

        <option value="name_desc">

          Tên Z-A

        </option>

        <option value="price_asc">

          Giá thấp đến cao

        </option>

        <option value="price_desc">

          Giá cao đến thấp

        </option>

      </select>

    </div>

  );

}