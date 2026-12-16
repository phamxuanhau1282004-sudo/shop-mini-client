// Import Hook React
import {
    useEffect,
    useState,
  } from "react";
  
  import type { FormEvent } from "react";
  
  // Import Modal dùng chung
  import AdminModal from "../../components/AdminModal";
  
  // Import kiểu dữ liệu
  import type {
    AdminCategory,
    CategoryInput,
  } from "../../types/category";
  
  // Import các API danh mục
  import {
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory,
  } from "../../services/adminCategoryService";
  
  // Import API upload
  import {
    uploadImage
  } from "../../services/uploadService";
  
  // Import hàm xử lý lỗi
  import {
    getErrorMessage
  } from "../../services/api";
  
  // Các trạng thái Modal
  type ModalMode =
    | "add"
    | "edit"
    | "view"
    | null;
  
  // Dữ liệu khởi tạo form
  const EMPTY_FORM: CategoryInput = {
    name: "",
    image: "",
    description: "",
  };
  // Các lựa chọn sắp xếp danh mục
    type CategorySort =
    | "newest"
    | "oldest"
    | "name_asc"
    | "name_desc"
    | "products_desc"
    | "products_asc";

  // Component trang quản lý danh mục
  export default function AdminCategoriesPage() {
  
    // Danh sách danh mục
    const [categories, setCategories] =
      useState<AdminCategory[]>([]);
  
    // Từ khóa tìm kiếm
    const [keyword, setKeyword] = useState("");
  
    // Trạng thái sắp xếp danh mục
    const [sort, setSort] =
    useState<CategorySort>("newest");

    // Trạng thái Modal
    const [mode, setMode] =
      useState<ModalMode>(null);
  
    // Danh mục được chọn
    const [selected, setSelected] =
      useState<AdminCategory | null>(null);
  
    // Form thêm và sửa
    const [form, setForm] =
      useState<CategoryInput>(EMPTY_FORM);
  
    // File ảnh đang chọn
    const [imageFile, setImageFile] =
      useState<File | null>(null);
  
    // URL xem trước ảnh
    const [preview, setPreview] = useState("");
  
    // Trạng thái xử lý
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
  
    // Trạng thái đang xóa
    const [deletingId, setDeletingId] =
      useState<number | null>(null);
  
    // Thông báo lỗi
    const [error, setError] = useState("");
    const [formError, setFormError] = useState("");
  
    // Thông báo thành công
    const [message, setMessage] = useState("");
  
    // Trạng thái tải lại danh sách
    const [reload, setReload] = useState(0);
  
    // ==========================================
    // 1. TẢI DANH SÁCH DANH MỤC
    // ==========================================
  
    useEffect(() => {
  
      let active = true;
  
      getCategories()
        .then((data) => {
  
          if (active) {
            setCategories(data);
            setError("");
          }
  
        })
        .catch((err) => {
  
          if (active) {
            setError(getErrorMessage(err));
          }
  
        })
        .finally(() => {
  
          if (active) {
            setLoading(false);
          }
  
        });
  
      return () => {
        active = false;
      };
  
    }, [reload]);
  
    // Hàm yêu cầu tải lại danh sách
    const refreshCategories = () => {
      setLoading(true);
      setReload((prev) => prev + 1);
    };
  
    // ==========================================
    // 2. XEM TRƯỚC ẢNH
    // ==========================================
  
    useEffect(() => {
  
      if (!imageFile) {
        setPreview("");
        return;
      }
  
      // Tạo URL tạm để xem trước ảnh
      const url = URL.createObjectURL(imageFile);
  
      setPreview(url);
  
      // Giải phóng URL khi không còn sử dụng
      return () => {
        URL.revokeObjectURL(url);
      };
  
    }, [imageFile]);
  
    // ==========================================
    // 3. MỞ MODAL THÊM DANH MỤC
    // ==========================================
  
    const openAdd = () => {
  
      setMode("add");
      setSelected(null);
      setForm({ ...EMPTY_FORM });
      setImageFile(null);
      setFormError("");
      setMessage("");
    };
  
    // ==========================================
    // 4. MỞ MODAL SỬA HOẶC XEM
    // ==========================================
  
    const openCategory = (
      category: AdminCategory,
      modalMode: "edit" | "view"
    ) => {
  
      setSelected(category);
  
      setForm({
        name: category.name,
        image: category.image ?? "",
        description: category.description ?? "",
      });
  
      setImageFile(null);
      setFormError("");
      setMessage("");
      setMode(modalMode);
    };
  
    // ==========================================
    // 5. ĐÓNG MODAL
    // ==========================================
  
    const closeModal = () => {
  
      if (saving) return;
  
      setMode(null);
      setSelected(null);
      setImageFile(null);
      setFormError("");
    };
  
    // ==========================================
    // 6. CHỌN HÌNH ẢNH
    // ==========================================
  
    const handleSelectImage = (
      file: File | null
    ) => {
  
      setFormError("");
  
      if (!file) return;
  
      // Kiểm tra loại file
      if (
        ![
          "image/jpeg",
          "image/png",
          "image/webp",
        ].includes(file.type)
      ) {
        setFormError(
          "Chỉ chấp nhận ảnh JPG, PNG hoặc WebP"
        );
        return;
      }
  
      // Kiểm tra dung lượng
      if (file.size > 5 * 1024 * 1024) {
        setFormError(
          "Hình ảnh không được vượt quá 5 MB"
        );
        return;
      }
  
      // Lưu file để xem trước
      setImageFile(file);
    };
  
    // ==========================================
    // 7. LƯU DANH MỤC
    // ==========================================
  
    const handleSubmit = async (
      e: FormEvent
    ) => {
  
      e.preventDefault();
  
      if (saving || mode === "view") return;
  
      setFormError("");
  
      // Kiểm tra tên danh mục
      if (form.name.trim().length < 2) {
        setFormError(
          "Vui lòng nhập tên danh mục hợp lệ"
        );
        return;
      }
  
      setSaving(true);
  
      try {
  
        // Giữ ảnh hiện tại nếu không đổi ảnh
        let imageUrl = form.image;
  
        // Upload nếu người dùng chọn ảnh mới
        if (imageFile) {
  
          imageUrl = await uploadImage(imageFile);
  
          // Lưu URL sau khi upload thành công
          setForm((prev) => ({
            ...prev,
            image: imageUrl,
          }));
  
          setImageFile(null);
        }
  
        // Chuẩn bị dữ liệu gửi Backend
        const input: CategoryInput = {
          name: form.name.trim(),
          image: imageUrl,
          description: form.description.trim(),
        };
  
        // Kiểm tra thêm mới hay cập nhật
        if (mode === "edit" && selected) {
  
          await updateCategory(
            selected.id,
            input
          );
  
          setMessage("Đã cập nhật danh mục");
  
        } else {
  
          await createCategory(input);
  
          setMessage("Đã thêm danh mục");
        }
  
        // Đóng Modal sau khi thành công
        setMode(null);
        setSelected(null);
        setImageFile(null);
  
        // Tải lại danh sách
        refreshCategories();
  
      } catch (err) {
  
        setFormError(getErrorMessage(err));
  
      } finally {
  
        setSaving(false);
      }
    };
  
    // ==========================================
    // 8. XÓA DANH MỤC
    // ==========================================
  
    const handleDelete = async (
      category: AdminCategory
    ) => {
  
      if (deletingId !== null) return;
  
      if (
        !window.confirm(
          `Bạn có chắc muốn xóa "${category.name}"?`
        )
      ) return;
  
      setError("");
      setMessage("");
      setDeletingId(category.id);
  
      try {
  
        await deleteCategory(category.id);
  
        setMessage("Đã xóa danh mục");
  
        refreshCategories();
  
      } catch (err) {
  
        setError(getErrorMessage(err));
  
      } finally {
  
        setDeletingId(null);
      }
    };
  
    // ==========================================
// 9. TÌM KIẾM VÀ SẮP XẾP DANH MỤC
// ==========================================

// Chuẩn hóa chuỗi để tìm kiếm không dấu
const normalize = (value: string) =>
value
  .toLowerCase()
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .replace(/đ/g, "d");

// Lọc và sắp xếp danh mục
const filteredCategories = categories

// Lọc theo tên danh mục
.filter((category) =>
  normalize(category.name).includes(
    normalize(keyword.trim())
  )
)

// Sắp xếp theo lựa chọn
.sort((a, b) => {

  switch (sort) {

    // Tên danh mục A-Z
    case "name_asc":
      return a.name.localeCompare(
        b.name,
        "vi"
      );

    // Tên danh mục Z-A
    case "name_desc":
      return b.name.localeCompare(
        a.name,
        "vi"
      );

    // Danh mục cũ nhất
    case "oldest":
      return (
        new Date(a.createdAt).getTime() -
        new Date(b.createdAt).getTime() ||
        a.id - b.id
      );

    // Danh mục nhiều sản phẩm nhất
    case "products_desc":
      return (
        b.productCount - a.productCount
      );

    // Danh mục ít sản phẩm nhất
    case "products_asc":
      return (
        a.productCount - b.productCount
      );

    // Danh mục mới nhất
    case "newest":
    default:
      return (
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime() ||
        b.id - a.id
      );
  }

});
  
    // Trạng thái chỉ xem
    const readOnly = mode === "view";
  
    // Ảnh được hiển thị trong Modal
    const currentImage = imageFile
      ? preview
      : form.image;
  
    // ==========================================
    // 10. HIỂN THỊ TRANG
    // ==========================================
  
    return (
      <div className="pxh-crud-page">
  
        {/* Tiêu đề */}
        <div className="pxh-crud-heading">
  
          <div>
            <h1>Quản lý danh mục</h1>
  
            <p>
              Tổng cộng {categories.length} danh mục
            </p>
          </div>
  
          <button
            className="pxh-crud-primary"
            onClick={openAdd}
          >
            + Thêm danh mục
          </button>
  
        </div>
  
        {/* Thông báo thành công */}
        {message && (
          <p
            className="pxh-crud-success"
            role="status"
          >
            {message}
          </p>
        )}
  
        {/* Thông báo lỗi */}
        {error && (
          <p
            className="pxh-crud-error"
            role="alert"
          >
            {error}
          </p>
        )}
  
        {/* Danh sách danh mục */}
        <div className="pxh-crud-card">
  
          {/* Thanh tìm kiếm và sắp xếp */}
<div className="pxh-crud-toolbar">

{/* Khung tìm kiếm */}
<div className="pxh-search-wrapper">

  {/* Icon tìm kiếm */}
  <span
    className="pxh-search-icon"
    aria-hidden="true"
  >
    🔍
  </span>

  {/* Ô nhập từ khóa */}
  <input
    className="pxh-crud-search"
    type="text"
    placeholder="Tìm kiếm danh mục..."
    aria-label="Tìm kiếm danh mục"
    value={keyword}
    onChange={(e) =>
      setKeyword(e.target.value)
    }
  />

  {/* Nút xóa toàn bộ từ khóa */}
  {keyword.length > 0 && (

    <button
      className="pxh-search-clear"
      type="button"
      title="Xóa từ khóa"
      aria-label="Xóa từ khóa tìm kiếm"
      onClick={() => setKeyword("")}
    >
      ×
    </button>

  )}

</div>

{/* Bộ sắp xếp danh mục */}
<select
  className="pxh-crud-sort"
  aria-label="Sắp xếp danh mục"
  value={sort}
  onChange={(e) =>
    setSort(e.target.value as CategorySort)
  }
>

  <option value="newest">
    Mới nhất
  </option>

  <option value="oldest">
    Cũ nhất
  </option>

  <option value="name_asc">
    Tên A - Z
  </option>

  <option value="name_desc">
    Tên Z - A
  </option>

  <option value="products_desc">
    Nhiều sản phẩm nhất
  </option>

  <option value="products_asc">
    Ít sản phẩm nhất
  </option>

</select>

</div>

{/* Tổng số kết quả tìm kiếm */}
{!loading && (
<p className="pxh-crud-result">
  Tìm thấy <strong>{filteredCategories.length}</strong>
  {" "}danh mục
</p>
)}
  
          {/* Trạng thái đang tải */}
          {loading ? (
  
            <p className="pxh-crud-empty">
              Đang tải danh mục...
            </p>
  
          ) : filteredCategories.length === 0 ? (
  
            <p className="pxh-crud-empty">
              Không tìm thấy danh mục.
            </p>
  
          ) : (
  
            <div className="pxh-crud-table-wrapper">
  
              <table className="pxh-crud-table">
  
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Hình ảnh</th>
                    <th>Tên danh mục</th>
                    <th>Sản phẩm</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
  
                <tbody>
  
                  {filteredCategories.map((category) => (
  
                    <tr key={category.id}>
  
                      <td>#{category.id}</td>
  
                      <td>
                        {category.image ? (
  
                          <img
                            className="pxh-category-image"
                            src={category.image}
                            alt={category.name}
                          />
  
                        ) : (
  
                          <div className="pxh-category-placeholder">
                            📁
                          </div>
  
                        )}
                      </td>
  
                      <td>
                        <strong>
                          {category.name}
                        </strong>
                      </td>
  
                      <td>
                        {category.productCount} sản phẩm
                      </td>
  
                      <td>
  
                        <div className="pxh-crud-actions">
  
                          <button
                            className="pxh-action-view"
                            onClick={() =>
                              openCategory(category, "view")
                            }
                          >
                            Xem
                          </button>
  
                          <button
                            className="pxh-action-edit"
                            onClick={() =>
                              openCategory(category, "edit")
                            }
                          >
                            Sửa
                          </button>
  
                          <button
                            className="pxh-action-delete"
                            disabled={
                              deletingId !== null ||
                              category.productCount > 0
                            }
                            title={
                              category.productCount > 0
                                ? "Danh mục đang chứa sản phẩm"
                                : "Xóa danh mục"
                            }
                            onClick={() =>
                              handleDelete(category)
                            }
                          >
                            {deletingId === category.id
                              ? "Đang xóa"
                              : "Xóa"}
                          </button>
  
                        </div>
  
                      </td>
  
                    </tr>
  
                  ))}
  
                </tbody>
  
              </table>
  
            </div>
  
          )}
  
        </div>
  
        {/* =====================================
            MODAL THÊM / SỬA / XEM
            ===================================== */}
  
        {mode && (
  
          <AdminModal
            title={
              mode === "add"
                ? "Thêm danh mục"
                : mode === "edit"
                  ? "Cập nhật danh mục"
                  : "Chi tiết danh mục"
            }
            busy={saving}
            onClose={closeModal}
          >
  
            <form
              className="pxh-crud-form"
              onSubmit={handleSubmit}
            >
  
              {/* Tên danh mục */}
              <label>
  
                Tên danh mục
  
                <input
                  value={form.name}
                  placeholder="Nhập tên danh mục"
                  required
                  maxLength={100}
                  readOnly={readOnly}
                  disabled={saving}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      name: e.target.value,
                    }))
                  }
                />
  
              </label>
  
              {/* Hình ảnh danh mục */}
              <div className="pxh-upload-field">
  
                <strong>Hình ảnh đại diện</strong>
  
                {currentImage ? (
  
                  <img
                    className="pxh-upload-preview"
                    src={currentImage}
                    alt="Ảnh danh mục"
                  />
  
                ) : (
  
                  <div className="pxh-upload-empty">
                    📷
                    <p>Chưa có hình ảnh</p>
                  </div>
  
                )}
  
                {!readOnly && (
  
                  <>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      aria-label="Chọn hình ảnh"
                      disabled={saving}
                      onChange={(e) => {
  
                        handleSelectImage(
                          e.target.files?.[0] ?? null
                        );
  
                        // Cho phép chọn lại cùng file
                        e.target.value = "";
                      }}
                    />
  
                    <small>
                      JPG, PNG, WebP. Tối đa 5 MB.
                    </small>
  
                    {currentImage && (
                      <button
                        className="pxh-action-delete"
                        type="button"
                        disabled={saving}
                        onClick={() => {
  
                          setImageFile(null);
  
                          setForm((prev) => ({
                            ...prev,
                            image: "",
                          }));
  
                        }}
                      >
                        Bỏ hình ảnh
                      </button>
                    )}
                  </>
  
                )}
  
              </div>
  
              {/* Mô tả danh mục */}
              <label>
  
                Mô tả
  
                <textarea
                  rows={4}
                  maxLength={2000}
                  value={form.description}
                  readOnly={readOnly}
                  disabled={saving}
                  placeholder="Nhập mô tả danh mục"
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                />
  
              </label>
  
              {/* Thông tin bổ sung khi xem */}
              {readOnly && selected && (
  
                <div className="pxh-category-details">
  
                  <p>Mã danh mục: #{selected.id}</p>
  
                  <p>
                    Số sản phẩm: {selected.productCount}
                  </p>
  
                  <p>
                    Ngày tạo:{" "}
                    {new Date(
                      selected.createdAt
                    ).toLocaleString("vi-VN")}
                  </p>
  
                </div>
  
              )}
  
              {/* Lỗi trong Modal */}
              {formError && (
                <p
                  className="pxh-crud-error"
                  role="alert"
                >
                  {formError}
                </p>
              )}
  
              {/* Các nút chức năng */}
              <div className="pxh-modal-footer">
  
                <button
                  type="button"
                  className="pxh-crud-secondary"
                  disabled={saving}
                  onClick={closeModal}
                >
                  {readOnly ? "Đóng" : "Hủy"}
                </button>
  
                {!readOnly && (
  
                  <button
                    className="pxh-crud-primary"
                    type="submit"
                    disabled={saving}
                  >
                    {saving
                      ? "Đang lưu..."
                      : "Lưu danh mục"}
                  </button>
  
                )}
  
              </div>
  
            </form>
  
          </AdminModal>
  
        )}
  
      </div>
    );
  }