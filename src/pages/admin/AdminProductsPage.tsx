// Import các Hook React
import { useEffect, useState } from "react";

// Import kiểu dữ liệu sự kiện form
import type { FormEvent } from "react";

// Import kiểu dữ liệu sản phẩm
import type { Product } from "../../data/products";

// Import kiểu dữ liệu danh mục và phân trang
import type {
  Category,
  ProductPage,
} from "../../types/api";

// Import kiểu dữ liệu thêm, sửa sản phẩm
import type {
  ProductInput,
} from "../../services/productService";

// Import các hàm gọi API sản phẩm
import {
  getProducts,
  getCategories,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../../services/productService";

// Import hàm xử lý lỗi
import { getErrorMessage } from "../../services/api";

// Import hàm định dạng tiền
import { formatPrice } from "../../utils/format";

// Import component phân trang
import Pagination from "../../components/Pagination";

// Giá trị mặc định của form sản phẩm
const EMPTY: ProductInput = {
  name: "",
  price: 0,
  stock: 0,
  categoryId: 0,
  image: "",
  description: "",
};

// Component trang quản trị sản phẩm
export default function AdminProductsPage() {

  // State lưu danh sách sản phẩm
  const [data, setData] =
    useState<ProductPage | null>(null);

  // State lưu danh mục
  const [categories, setCategories] =
    useState<Category[]>([]);

  // State lưu form sản phẩm
  const [form, setForm] =
    useState<ProductInput>({ ...EMPTY });

  // State lưu mã sản phẩm đang sửa
  const [editingId, setEditingId] =
    useState<number | null>(null);

  // State lưu trang hiện tại
  const [page, setPage] = useState(1);

  // State dùng để yêu cầu tải lại dữ liệu
  const [version, setVersion] = useState(0);

  // State lưu lỗi tải dữ liệu
  const [loadError, setLoadError] =
    useState("");

  // State lưu lỗi thao tác
  const [error, setError] = useState("");

  // State lưu thông báo thành công
  const [message, setMessage] =
    useState("");

  // State kiểm tra đang xử lý
  const [submitting, setSubmitting] =
    useState(false);

  // ==========================================
  // 1. TẢI DANH MỤC
  // ==========================================

  useEffect(() => {

    // Kiểm soát kết quả bất đồng bộ
    let active = true;

    // Gọi API danh mục
    getCategories()

      // Lưu danh sách danh mục
      .then((items) => {
        if (active) {
          setCategories(items);
        }
      })

      // Xử lý lỗi
      .catch((err) => {
        if (active) {
          setError(getErrorMessage(err));
        }
      });

    // Cleanup
    return () => {
      active = false;
    };

  }, []);

  // ==========================================
  // 2. TẢI DANH SÁCH SẢN PHẨM
  // ==========================================

  useEffect(() => {

    // Kiểm soát kết quả bất đồng bộ
    let active = true;

    // Gọi API sản phẩm có phân trang
    getProducts({
      page,
      limit: 8,
      sort: "newest",
    })

      // Lưu kết quả sản phẩm
      .then((result) => {

        if (!active) return;

        // Quay về trang trước nếu trang hiện tại bị rỗng
        if (
          result.items.length === 0 &&
          page > 1
        ) {
          setPage(page - 1);
          return;
        }

        // Cập nhật danh sách
        setData(result);

        // Xóa lỗi tải cũ
        setLoadError("");
      })

      // Hiển thị lỗi
      .catch((err) => {
        if (active) {
          setLoadError(getErrorMessage(err));
        }
      });

    // Cleanup khi đổi trang
    return () => {
      active = false;
    };

  }, [page, version]);

  // ==========================================
  // 3. ĐẶT LẠI FORM
  // ==========================================

  const resetForm = () => {

    // Xóa thông tin sản phẩm đang nhập
    setForm({ ...EMPTY });

    // Thoát chế độ chỉnh sửa
    setEditingId(null);
  };

  // ==========================================
  // 4. THAY ĐỔI DỮ LIỆU FORM
  // ==========================================

  function changeField<K extends keyof ProductInput>(
    field: K,
    value: ProductInput[K]
  ) {

    // Cập nhật trường dữ liệu được thay đổi
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  // ==========================================
  // 5. THÊM HOẶC CẬP NHẬT SẢN PHẨM
  // ==========================================

  const handleSubmit = async (e: FormEvent) => {

    // Ngăn tải lại trang
    e.preventDefault();

    // Không gửi lại khi đang xử lý
    if (submitting) return;

    // Xóa thông báo cũ
    setError("");
    setMessage("");

    // Kiểm tra đã chọn danh mục chưa
    if (form.categoryId <= 0) {
      setError("Vui lòng chọn danh mục");
      return;
    }

    // Bật trạng thái đang xử lý
    setSubmitting(true);

    try {

      // Kiểm tra đang ở chế độ sửa
      if (editingId !== null) {

        // Gọi API cập nhật sản phẩm
        await updateProduct(editingId, form);

        // Thông báo thành công
        setMessage("Đã cập nhật sản phẩm");

      } else {

        // Gọi API thêm sản phẩm
        await createProduct(form);

        // Thông báo thành công
        setMessage("Đã thêm sản phẩm");

        // Sản phẩm mới hiển thị ở trang đầu
        setPage(1);
      }

      // Đặt lại form
      resetForm();

      // Tải lại danh sách sản phẩm
      setVersion((value) => value + 1);

    } catch (err) {

      // Hiển thị lỗi từ Backend
      setError(getErrorMessage(err));

    } finally {

      // Tắt trạng thái đang xử lý
      setSubmitting(false);
    }
  };

  // ==========================================
  // 6. CHỌN SẢN PHẨM CẦN SỬA
  // ==========================================

  const handleEdit = (product: Product) => {

    // Lưu ID sản phẩm đang sửa
    setEditingId(product.id);

    // Đưa dữ liệu sản phẩm vào form
    setForm({
      name: product.name,
      price: product.price,
      stock: product.stock,
      categoryId: product.categoryId || 0,
      image: product.image || "",
      description: product.description || "",
    });

    // Xóa thông báo cũ
    setError("");
    setMessage("");

    // Cuộn lên đầu trang
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ==========================================
  // 7. XÓA SẢN PHẨM
  // ==========================================

  const handleDelete = async (product: Product) => {

    // Không thực hiện khi đang xử lý
    if (submitting) return;

    // Yêu cầu xác nhận trước khi xóa
    if (!window.confirm(
      `Bạn có chắc muốn xóa "${product.name}"?`
    )) return;

    // Bật trạng thái xử lý
    setSubmitting(true);

    // Xóa thông báo cũ
    setError("");
    setMessage("");

    try {

      // Gọi API xóa sản phẩm
      await deleteProduct(product.id);

      // Xóa form nếu đang sửa sản phẩm vừa xóa
      if (editingId === product.id) {
        resetForm();
      }

      // Thông báo thành công
      setMessage("Đã xóa sản phẩm");

      // Tải lại danh sách
      setVersion((value) => value + 1);

    } catch (err) {

      // Hiển thị lỗi như sản phẩm đã có đơn hàng
      setError(getErrorMessage(err));

    } finally {

      // Tắt trạng thái xử lý
      setSubmitting(false);
    }
  };

  // ==========================================
  // 8. HIỂN THỊ GIAO DIỆN
  // ==========================================

  return (
    <div className="container admin-page">

      <h1>Quản trị sản phẩm</h1>

      {/* Form thêm và sửa sản phẩm */}
      <form
        className="form admin-form"
        onSubmit={handleSubmit}
      >

        <h2>
          {editingId !== null
            ? "Cập nhật sản phẩm"
            : "Thêm sản phẩm"}
        </h2>

        {/* Khóa form trong quá trình xử lý */}
        <fieldset
          disabled={submitting}
          className="admin-fields"
        >

          {/* Tên sản phẩm */}
          <label>
            Tên sản phẩm
            <input
              type="text"
              value={form.name}
              required
              onChange={(e) =>
                changeField("name", e.target.value)
              }
            />
          </label>

          {/* Giá bán */}
          <label>
            Giá bán
            <input
              type="number"
              min={0}
              value={form.price}
              required
              onChange={(e) =>
                changeField(
                  "price",
                  Number(e.target.value)
                )
              }
            />
          </label>

          {/* Tồn kho */}
          <label>
            Số lượng tồn kho
            <input
              type="number"
              min={0}
              step={1}
              value={form.stock}
              required
              onChange={(e) =>
                changeField(
                  "stock",
                  Number(e.target.value)
                )
              }
            />
          </label>

          {/* Danh mục */}
          <label>
            Danh mục
            <select
              value={form.categoryId}
              onChange={(e) =>
                changeField(
                  "categoryId",
                  Number(e.target.value)
                )
              }
            >
              <option value={0}>
                Chọn danh mục
              </option>

              {categories.map((category) => (
                <option
                  key={category.id}
                  value={category.id}
                >
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          {/* Đường dẫn hình ảnh */}
          <label>
            Hình ảnh
            <input
              type="text"
              placeholder="/images/product.jpg"
              value={form.image}
              onChange={(e) =>
                changeField("image", e.target.value)
              }
            />
          </label>

          {/* Mô tả sản phẩm */}
          <label>
            Mô tả
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) =>
                changeField(
                  "description",
                  e.target.value
                )
              }
            />
          </label>

        </fieldset>

        {/* Thông báo lỗi thao tác */}
        {error && (
          <p className="error">{error}</p>
        )}

        {/* Thông báo thành công */}
        {message && (
          <p className="success-message">
            {message}
          </p>
        )}

        {/* Các nút thao tác */}
        <div className="admin-actions">

          <button
            className="btn"
            type="submit"
            disabled={submitting}
          >
            {submitting
              ? "Đang xử lý..."
              : editingId !== null
                ? "Lưu thay đổi"
                : "Thêm sản phẩm"}
          </button>

          {/* Nút hủy chỉnh sửa */}
          {editingId !== null && (
            <button
              type="button"
              disabled={submitting}
              onClick={resetForm}
            >
              Hủy
            </button>
          )}

        </div>

      </form>

      {/* Bảng danh sách sản phẩm */}
      <section className="admin-list">

        <h2>Danh sách sản phẩm</h2>

        {loadError ? (

          <div className="status error">
            <p>{loadError}</p>
            <button onClick={() => {
              setLoadError("");
              setData(null);
              setVersion((value) => value + 1);
            }}>
              Thử lại
            </button>
          </div>

        ) : !data ? (

          <p className="status">
            Đang tải sản phẩm...
          </p>

        ) : data.items.length === 0 ? (

          <p className="status">
            Chưa có sản phẩm nào.
          </p>

        ) : (

          <>

            <div className="order-table-wrapper">

              <table className="order-table admin-table">

                {/* Tiêu đề bảng */}
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Hình ảnh</th>
                    <th>Tên sản phẩm</th>
                    <th>Danh mục</th>
                    <th>Giá bán</th>
                    <th>Tồn kho</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>

                {/* Nội dung bảng */}
                <tbody>

                  {data.items.map((product) => (

                    <tr key={product.id}>

                      <td>{product.id}</td>

                      <td>
                        <img
                          src={
                            product.image ||
                            "https://placehold.co/80x80"
                          }
                          alt={product.name}
                        />
                      </td>

                      <td>{product.name}</td>

                      <td>{product.category}</td>

                      <td>
                        {formatPrice(product.price)}
                      </td>

                      <td>{product.stock}</td>

                      <td>

                        <div className="admin-actions">

                          {/* Nút sửa sản phẩm */}
                          <button
                            className="edit-btn"
                            disabled={submitting}
                            onClick={() =>
                              handleEdit(product)
                            }
                          >
                            Sửa
                          </button>

                          {/* Nút xóa sản phẩm */}
                          <button
                            className="delete-btn"
                            disabled={submitting}
                            onClick={() =>
                              handleDelete(product)
                            }
                          >
                            Xóa
                          </button>

                        </div>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

            {/* Thanh phân trang */}
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              onChange={setPage}
            />

          </>

        )}

      </section>

    </div>
  );
}