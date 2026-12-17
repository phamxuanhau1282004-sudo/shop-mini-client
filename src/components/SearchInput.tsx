// Import Hook React
import { useRef } from "react";

// Import CSS
import "../styles/search-input.css";

// ==========================================
// 1. KHAI BÁO PROPS
// ==========================================

type Props = {

  // Nội dung tìm kiếm
  value: string;

  // Hàm cập nhật nội dung
  onChange: (value: string) => void;

  // Hàm làm mới dữ liệu
  onRefresh: () => void;

  // Nội dung gợi ý
  placeholder?: string;

  // Trạng thái đang tải
  loading?: boolean;

};

// ==========================================
// 2. COMPONENT THANH TÌM KIẾM
// ==========================================

export default function SearchInput({

  value,

  onChange,

  onRefresh,

  placeholder = "Tìm sản phẩm...",

  loading = false,

}: Props) {

  // Tham chiếu đến ô nhập tìm kiếm
  const inputRef =
    useRef<HTMLInputElement>(null);

  // ==========================================
  // 3. XÓA NỘI DUNG TÌM KIẾM
  // ==========================================

  const handleClear = () => {

    // Xóa toàn bộ nội dung
    onChange("");

    // Đưa con trỏ trở lại ô tìm kiếm
    inputRef.current?.focus();

  };

  // ==========================================
  // 4. HIỂN THỊ GIAO DIỆN
  // ==========================================

  return (

    <div className="pxh-search-control">

      {/* Khung tìm kiếm */}
      <div className="pxh-search-input-wrapper">

        {/* Biểu tượng tìm kiếm */}
        <span
          className="pxh-search-icon"
          aria-hidden="true"
        />

        {/* Ô nhập từ khóa */}
        <input

          ref={inputRef}

          type="text"

          className="pxh-search-input"

          placeholder={placeholder}

          aria-label={placeholder}

          value={value}

          onChange={(e) => {

            onChange(e.target.value);

          }}

          onKeyDown={(e) => {

            // Nhấn Escape để xóa nhanh
            if (e.key === "Escape") {

              handleClear();

            }

          }}

        />

        {/* Chỉ hiển thị nút X khi có nội dung */}
        {value.length > 0 && (

          <button

            type="button"

            className="pxh-search-clear"

            title="Xóa tìm kiếm"

            aria-label="Xóa nội dung tìm kiếm"

            onClick={handleClear}

          >

            ×

          </button>

        )}

      </div>

      {/* Nút làm mới */}
      <button

        type="button"

        className="pxh-search-refresh"

        title="Làm mới dữ liệu"

        aria-label="Làm mới dữ liệu"

        disabled={loading}

        onClick={onRefresh}

      >

        <span

          aria-hidden="true"

          className={
            `pxh-refresh-icon ${
              loading ? "pxh-refresh-spinning" : ""
            }`
          }

        >

          ↻

        </span>

      </button>

    </div>

  );

}