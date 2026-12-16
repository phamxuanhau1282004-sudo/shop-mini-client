// Khai báo dữ liệu truyền vào component phân trang
type Props = {
    page: number;                        // Trang hiện tại
    totalPages: number;                  // Tổng số trang
    onChange: (page: number) => void;    // Hàm thay đổi trang
  };
  
  // Component phân trang
  export default function Pagination({
    page,
    totalPages,
    onChange,
  }: Props) {
  
    // Không hiển thị nếu chỉ có tối đa một trang
    if (totalPages <= 1) return null;
  
    return (
      <div className="container pagination">
  
        {/* Nút quay về trang trước */}
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          ← Trước
        </button>
  
        {/* Hiển thị trang hiện tại */}
        <span>
          Trang {page}/{totalPages}
        </span>
  
        {/* Nút chuyển sang trang sau */}
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
        >
          Sau →
        </button>
  
      </div>
    );
  }