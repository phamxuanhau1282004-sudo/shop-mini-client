// Import Hook React
import { useEffect, useState } from "react";
import type { FormEvent } from "react";

// Import kiểu dữ liệu
import type { Product } from "../../data/products";

import type {
  Category,
  ProductPage,
  ProductSort,
  ProductStockStatus,
} from "../../types/api";

import type {
  ProductInput,
} from "../../services/productService";

// Import các API sản phẩm
import {
  getProducts,
  getProductById,
  getCategories,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../../services/productService";

// Import API upload
import { uploadImage }
  from "../../services/uploadService";

// Import chức năng hỗ trợ
import { getErrorMessage }
  from "../../services/api";

import { formatPrice }
  from "../../utils/format";

// Import component dùng chung
import AdminModal
  from "../../components/AdminModal";

import RichTextEditor
  from "../../components/RichTextEditor";

import RichDescription
  from "../../components/RichDescription";

import Pagination
  from "../../components/Pagination";

// Kiểu dữ liệu của Modal
type ModalMode =
  | "add"
  | "edit"
  | "view"
  | null;

// Kiểu dữ liệu form có nhiều ảnh
type ProductForm = ProductInput & {
  images: string[];
};

// Giá trị form mặc định
const EMPTY: ProductForm = {
  name: "",
  price: 0,
  stock: 0,
  categoryId: 0,
  image: "",
  description: "",
  images: [],
};

// Component quản lý sản phẩm
export default function AdminProductsPage() {

  // ==========================================
  // 1. KHAI BÁO STATE
  // ==========================================

  const [data, setData] =
    useState<ProductPage | null>(null);

  const [categories, setCategories] =
    useState<Category[]>([]);

  const [form, setForm] =
    useState<ProductForm>({ ...EMPTY });

  // Modal và sản phẩm đang thao tác
  const [mode, setMode] =
    useState<ModalMode>(null);

  const [selectedId, setSelectedId] =
    useState<number | null>(null);

  // Tìm kiếm
  const [keyword, setKeyword] = useState("");

  const [queryKeyword, setQueryKeyword] =
    useState("");

  // Lọc danh mục
  const [categoryId, setCategoryId] =
    useState("");

  // Lọc tồn kho
  const [stockStatus, setStockStatus] =
    useState<ProductStockStatus>("all");

  // Sắp xếp sản phẩm
  const [sort, setSort] =
    useState<ProductSort>("newest");

  // Phân trang
  const [page, setPage] = useState(1);

  const [version, setVersion] = useState(0);

  // Trạng thái tải dữ liệu
  const [loading, setLoading] = useState(true);

  const [detailLoading, setDetailLoading] =
    useState(false);

  const [saving, setSaving] = useState(false);

  const [uploading, setUploading] =
    useState(false);

  const [deletingId, setDeletingId] =
    useState<number | null>(null);

  // Thông báo
  const [error, setError] = useState("");

  const [formError, setFormError] =
    useState("");

  const [message, setMessage] =
    useState("");

  // Trạng thái chỉ xem
  const readOnly = mode === "view";

  const busy =
    saving || uploading || detailLoading;

  // ==========================================
  // 2. TẢI DANH MỤC
  // ==========================================

  useEffect(() => {

    let active = true;

    getCategories()
      .then((items) => {

        if (active) {
          setCategories(items);
        }

      })
      .catch((err) => {

        if (active) {
          setError(getErrorMessage(err));
        }

      });

    return () => {
      active = false;
    };

  }, []);

  // ==========================================
  // 3. DEBOUNCE TÌM KIẾM 400MS
  // ==========================================

  useEffect(() => {

    const timer = window.setTimeout(() => {

      setQueryKeyword(keyword.trim());
      setPage(1);

    }, 400);

    return () => {
      window.clearTimeout(timer);
    };

  }, [keyword]);

  // ==========================================
  // 4. TẢI SẢN PHẨM TỪ API
  // ==========================================

  useEffect(() => {

    let active = true;

    setLoading(true);

    getProducts({

      keyword: queryKeyword || undefined,

      categoryId: categoryId
        ? Number(categoryId)
        : undefined,

      stockStatus,
      sort,
      page,

      // Giữ phân trang 8 sản phẩm
      limit: 8,

    })

      .then((result) => {

        if (!active) return;

        // Kiểm tra trang sau khi xóa sản phẩm
        if (page > result.totalPages) {

          setPage(result.totalPages);

          return;
        }

        setData(result);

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

  }, [
    queryKeyword,
    categoryId,
    stockStatus,
    sort,
    page,
    version,
  ]);

  // Tải lại danh sách
  const reload = () => {
    setVersion((prev) => prev + 1);
  };

  // ==========================================
  // 5. CẬP NHẬT FORM
  // ==========================================

  function changeField<
    K extends keyof ProductForm
  >(
    key: K,
    value: ProductForm[K]
  ) {

    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  }

  // ==========================================
  // 6. MỞ MODAL THÊM SẢN PHẨM
  // ==========================================

  const openAdd = () => {

    setSelectedId(null);

    setForm({
      ...EMPTY,
      images: [],
    });

    setFormError("");
    setMessage("");
    setMode("add");
  };

  // ==========================================
  // 7. MỞ MODAL SỬA HOẶC XEM
  // ==========================================

  const openProduct = async (
    product: Product,
    modalMode: "edit" | "view"
  ) => {

    setSelectedId(product.id);
    setMode(modalMode);
    setFormError("");
    setMessage("");
    setDetailLoading(true);

    try {

      // Lấy chi tiết gồm toàn bộ ảnh
      const detail =
        await getProductById(product.id);

      setForm({
        name: detail.name,
        price: Number(detail.price),
        stock: Number(detail.stock),
        categoryId: detail.categoryId ?? 0,
        image: detail.image ?? "",
        description: detail.description ?? "",
        images: detail.images ?? [],
      });

    } catch (err) {

      setMode(null);
      setSelectedId(null);
      setError(getErrorMessage(err));

    } finally {

      setDetailLoading(false);
    }
  };

  // Đóng Modal
  const closeModal = () => {

    if (busy) return;

    setMode(null);
    setSelectedId(null);
    setFormError("");
  };

  // ==========================================
  // 8. KIỂM TRA FILE ẢNH
  // ==========================================

  const validateImage = (file: File) => {

    if (
      ![
        "image/jpeg",
        "image/png",
        "image/webp",
      ].includes(file.type)
    ) {

      throw new Error(
        "Chỉ chấp nhận ảnh JPG, PNG hoặc WebP"
      );
    }

    if (file.size > 5 * 1024 * 1024) {

      throw new Error(
        "Mỗi ảnh không được vượt quá 5 MB"
      );
    }
  };

  // ==========================================
  // 9. UPLOAD ẢNH ĐẠI DIỆN
  // ==========================================

  const handleMainImage = async (
    file: File | undefined
  ) => {

    if (!file || busy) return;

    setFormError("");
    setUploading(true);

    try {

      validateImage(file);

      // Gọi Backend xử lý và trả URL ảnh
      const url = await uploadImage(file);

      changeField("image", url);

    } catch (err) {

      setFormError(
        getErrorMessage(err)
      );

    } finally {

      setUploading(false);
    }
  };

  // ==========================================
  // 10. UPLOAD NHIỀU ẢNH CHI TIẾT
  // ==========================================

  const handleGalleryImages = async (
    files: FileList | null
  ) => {

    if (!files || busy) return;

    setFormError("");

    const selectedFiles = Array.from(files);

    // Giới hạn số ảnh
    if (
      form.images.length +
      selectedFiles.length > 8
    ) {

      setFormError(
        "Chỉ được thêm tối đa 8 ảnh chi tiết"
      );

      return;
    }

    setUploading(true);

    try {

      // Kiểm tra toàn bộ ảnh trước khi upload
      selectedFiles.forEach(validateImage);

      // Upload lần lượt từng ảnh
      for (const file of selectedFiles) {

        const url = await uploadImage(file);

        setForm((prev) => ({
          ...prev,
          images: [...prev.images, url],
        }));

      }

    } catch (err) {

      setFormError(
        getErrorMessage(err)
      );

    } finally {

      setUploading(false);
    }
  };

  // ==========================================
  // 11. XÓA VÀ SẮP XẾP ẢNH
  // ==========================================

  const removeImage = (index: number) => {

    setForm((prev) => ({
      ...prev,
      images: prev.images.filter(
        (_, i) => i !== index
      ),
    }));
  };

  const moveImage = (
    index: number,
    direction: -1 | 1
  ) => {

    setForm((prev) => {

      const images = [...prev.images];

      const target = index + direction;

      if (
        target < 0 ||
        target >= images.length
      ) {
        return prev;
      }

      [images[index], images[target]] =
        [images[target], images[index]];

      return {
        ...prev,
        images,
      };
    });
  };

  // ==========================================
  // 12. THÊM HOẶC CẬP NHẬT SẢN PHẨM
  // ==========================================

  const handleSubmit = async (
    e: FormEvent
  ) => {

    e.preventDefault();

    if (busy || readOnly) return;

    setFormError("");

    // Kiểm tra tên sản phẩm
    if (form.name.trim().length < 2) {

      setFormError(
        "Vui lòng nhập tên sản phẩm"
      );

      return;
    }

    // Kiểm tra danh mục
    if (!form.categoryId) {

      setFormError(
        "Vui lòng chọn danh mục"
      );

      return;
    }

    // Kiểm tra ảnh đại diện
    if (!form.image) {

      setFormError(
        "Vui lòng thêm ảnh đại diện"
      );

      return;
    }

    setSaving(true);

    try {

      if (
        mode === "edit" &&
        selectedId !== null
      ) {

        await updateProduct(
          selectedId,
          form
        );

        setMessage("Đã cập nhật sản phẩm");

      } else {

        await createProduct(form);

        setMessage("Đã thêm sản phẩm");

        setPage(1);
      }

      setMode(null);
      setSelectedId(null);

      reload();

    } catch (err) {

      setFormError(
        getErrorMessage(err)
      );

    } finally {

      setSaving(false);
    }
  };

  // ==========================================
  // 13. XÓA SẢN PHẨM
  // ==========================================

  const handleDelete = async (
    product: Product
  ) => {

    if (deletingId !== null) return;

    if (
      !window.confirm(
        `Bạn có chắc muốn xóa "${product.name}"?`
      )
    ) {
      return;
    }

    setDeletingId(product.id);

    setError("");
    setMessage("");

    try {

      await deleteProduct(product.id);

      setMessage("Đã xóa sản phẩm");

      reload();

    } catch (err) {

      setError(getErrorMessage(err));

    } finally {

      setDeletingId(null);
    }
  };

  // ==========================================
  // 14. GIAO DIỆN QUẢN LÝ SẢN PHẨM
  // ==========================================

  return (
    <div className="pxh-crud-page">

      {/* Tiêu đề trang */}
      <div className="pxh-crud-heading">

        <div>
          <h1>Quản lý sản phẩm</h1>

          <p>
            Tổng số sản phẩm phù hợp:{" "}
            {data?.total ?? 0}
          </p>
        </div>

        <button
          className="pxh-crud-primary"
          onClick={openAdd}
          disabled={categories.length === 0}
        >
          + Thêm sản phẩm
        </button>

      </div>

      {/* Thông báo */}
      {message && (
        <p
          className="pxh-crud-success"
          role="status"
        >
          {message}
        </p>
      )}

      {error && (
        <div
          className="pxh-crud-error"
          role="alert"
        >
          {error}

          <button
            className="pxh-crud-secondary"
            onClick={() => {
              setError("");
              reload();
            }}
          >
            Thử lại
          </button>
        </div>
      )}

      <div className="pxh-crud-card">

        {/* Thanh tìm kiếm và bộ lọc */}
        <div className="pxh-crud-toolbar">

          {/* Ô tìm kiếm */}
          <div className="pxh-search-wrapper">

            <span
              className="pxh-search-icon"
              aria-hidden="true"
            >
              🔍
            </span>

            <input
              className="pxh-crud-search"
              placeholder="Tìm kiếm sản phẩm..."
              aria-label="Tìm kiếm sản phẩm"
              value={keyword}
              onChange={(e) =>
                setKeyword(e.target.value)
              }
            />

            {/* Nút xóa từ khóa */}
            {keyword && (

              <button
                type="button"
                className="pxh-search-clear"
                aria-label="Xóa từ khóa"
                onClick={() => {

                  setKeyword("");
                  setQueryKeyword("");
                  setPage(1);

                }}
              >
                ×
              </button>

            )}

          </div>

          {/* Lọc danh mục */}
          <select
            className="pxh-crud-sort"
            aria-label="Lọc danh mục"
            value={categoryId}
            onChange={(e) => {

              setCategoryId(e.target.value);
              setPage(1);

            }}
          >

            <option value="">
              Tất cả danh mục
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

          {/* Lọc tồn kho */}
          <select
            className="pxh-crud-sort"
            aria-label="Lọc tồn kho"
            value={stockStatus}
            onChange={(e) => {

              setStockStatus(
                e.target.value as ProductStockStatus
              );

              setPage(1);
            }}
          >

            <option value="all">
              Tất cả tồn kho
            </option>

            <option value="in_stock">
              Còn hàng
            </option>

            <option value="low_stock">
              Sắp hết hàng
            </option>

            <option value="out_of_stock">
              Hết hàng
            </option>

          </select>

          {/* Sắp xếp sản phẩm */}
          <select
            className="pxh-crud-sort"
            aria-label="Sắp xếp sản phẩm"
            value={sort}
            onChange={(e) => {

              setSort(
                e.target.value as ProductSort
              );

              setPage(1);
            }}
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

            <option value="price_asc">
              Giá thấp đến cao
            </option>

            <option value="price_desc">
              Giá cao đến thấp
            </option>

            <option value="stock_asc">
              Tồn kho tăng dần
            </option>

            <option value="stock_desc">
              Tồn kho giảm dần
            </option>

          </select>

        </div>

        {/* Số kết quả */}
        <p className="pxh-crud-result">
          Tìm thấy <strong>{data?.total ?? 0}</strong>
          {" "}sản phẩm
        </p>

        {/* Danh sách sản phẩm */}
        {loading ? (

          <p className="pxh-crud-empty">
            Đang tải sản phẩm...
          </p>

        ) : !data?.items.length ? (

          <p className="pxh-crud-empty">
            Không tìm thấy sản phẩm.
          </p>

        ) : (

          <>

            <div className="pxh-crud-table-wrapper">

              <table className="pxh-crud-table">

                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Ảnh</th>
                    <th>Tên sản phẩm</th>
                    <th>Danh mục</th>
                    <th>Giá bán</th>
                    <th>Tồn kho</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>

                <tbody>

                  {data.items.map((product) => (

                    <tr key={product.id}>

                      <td>#{product.id}</td>

                      <td>
                        {product.image ? (

                          <img
                            className="pxh-category-image"
                            src={product.image}
                            alt={product.name}
                          />

                        ) : (

                          <div className="pxh-category-placeholder">
                            📦
                          </div>

                        )}
                      </td>

                      <td>
                        <strong>{product.name}</strong>
                      </td>

                      <td>{product.category}</td>

                      <td>
                        {formatPrice(product.price)}
                      </td>

                      <td>
                        <span
                          className={
                            product.stock === 0
                              ? "pxh-stock-danger"
                              : product.stock <= 5
                                ? "pxh-stock-warning"
                                : "pxh-stock-success"
                          }
                        >
                          {product.stock === 0
                            ? "Hết hàng"
                            : product.stock}
                        </span>
                      </td>

                      <td>

                        <div className="pxh-crud-actions">

                          <button
                            className="pxh-action-view"
                            onClick={() =>
                              openProduct(product, "view")
                            }
                          >
                            Xem
                          </button>

                          <button
                            className="pxh-action-edit"
                            onClick={() =>
                              openProduct(product, "edit")
                            }
                          >
                            Sửa
                          </button>

                          <button
                            className="pxh-action-delete"
                            disabled={deletingId !== null}
                            onClick={() =>
                              handleDelete(product)
                            }
                          >
                            {deletingId === product.id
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

            {/* Phân trang */}
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              onChange={setPage}
            />

          </>

        )}

      </div>

      {/* =====================================
          MODAL THÊM / SỬA / XEM
          ===================================== */}

      {mode && (

        <AdminModal
          wide
          busy={busy}
          onClose={closeModal}
          title={
            mode === "add"
              ? "Thêm sản phẩm"
              : mode === "edit"
                ? "Cập nhật sản phẩm"
                : "Chi tiết sản phẩm"
          }
        >

          {detailLoading ? (

            <p className="pxh-crud-empty">
              Đang tải chi tiết sản phẩm...
            </p>

          ) : (

            <form
              className="pxh-crud-form"
              onSubmit={handleSubmit}
            >

              <div className="pxh-product-form-grid">

                {/* Tên sản phẩm */}
                <label>

                  Tên sản phẩm

                  <input
                    value={form.name}
                    required
                    maxLength={200}
                    readOnly={readOnly}
                    disabled={busy}
                    onChange={(e) =>
                      changeField("name", e.target.value)
                    }
                  />

                </label>

                {/* Danh mục */}
                <label>

                  Danh mục

                  <select
                    value={form.categoryId || ""}
                    required
                    disabled={readOnly || busy}
                    onChange={(e) =>
                      changeField(
                        "categoryId",
                        Number(e.target.value)
                      )
                    }
                  >

                    <option value="">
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

                {/* Giá bán */}
                <label>

                  Giá bán (VNĐ)

                  <input
                    type="number"
                    min={0}
                    max={4294967295}
                    step={1}
                    value={form.price}
                    required
                    readOnly={readOnly}
                    disabled={busy}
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
                    max={4294967295}
                    step={1}
                    value={form.stock}
                    required
                    readOnly={readOnly}
                    disabled={busy}
                    onChange={(e) =>
                      changeField(
                        "stock",
                        Number(e.target.value)
                      )
                    }
                  />

                </label>

              </div>

              {/* =================================
                  ẢNH ĐẠI DIỆN
                  ================================= */}

              <div className="pxh-upload-field">

                <strong>
                  Ảnh đại diện sản phẩm
                </strong>

                {form.image ? (

                  <img
                    className="pxh-upload-preview"
                    src={form.image}
                    alt={form.name || "Ảnh đại diện"}
                  />

                ) : (

                  <div className="pxh-upload-empty">
                    📷
                    <p>Chưa có ảnh đại diện</p>
                  </div>

                )}

                {!readOnly && (

                  <>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      aria-label="Chọn ảnh đại diện"
                      disabled={busy}
                      onChange={(e) => {

                        const file = e.target.files?.[0];

                        e.target.value = "";

                        void handleMainImage(file);

                      }}
                    />

                    {form.image && (

                      <button
                        type="button"
                        className="pxh-action-delete"
                        disabled={busy}
                        onClick={() =>
                          changeField("image", "")
                        }
                      >
                        Bỏ ảnh đại diện
                      </button>

                    )}
                  </>

                )}

              </div>

              {/* =================================
                  DANH SÁCH ẢNH CHI TIẾT
                  ================================= */}

              <div className="pxh-upload-field">

                <strong>
                  Ảnh chi tiết ({form.images.length}/8)
                </strong>

                <div className="pxh-product-gallery-grid">

                  {form.images.map((image, index) => (

                    <div
                      className="pxh-gallery-admin-item"
                      key={`${image}-${index}`}
                    >

                      <img
                        src={image}
                        alt={`Ảnh chi tiết ${index + 1}`}
                      />

                      {!readOnly && (

                        <div className="pxh-gallery-actions">

                          <button
                            type="button"
                            aria-label="Di chuyển ảnh sang trái"
                            disabled={
                              busy || index === 0
                            }
                            onClick={() =>
                              moveImage(index, -1)
                            }
                          >
                            ←
                          </button>

                          <button
                            type="button"
                            aria-label="Di chuyển ảnh sang phải"
                            disabled={
                              busy ||
                              index === form.images.length - 1
                            }
                            onClick={() =>
                              moveImage(index, 1)
                            }
                          >
                            →
                          </button>

                          <button
                            type="button"
                            aria-label="Xóa ảnh chi tiết"
                            className="pxh-gallery-remove"
                            disabled={busy}
                            onClick={() =>
                              removeImage(index)
                            }
                          >
                            ×
                          </button>

                        </div>

                      )}

                    </div>

                  ))}

                </div>

                {!readOnly && form.images.length < 8 && (

                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    aria-label="Chọn nhiều ảnh chi tiết"
                    disabled={busy}
                    onChange={(e) => {

                      const files = e.target.files;

                      // Sao chép file trước khi reset input
                      const list = files
                        ? Array.from(files)
                        : [];

                      // Dùng DataTransfer tạo lại FileList
                      const transfer = new DataTransfer();

                      list.forEach((file) =>
                        transfer.items.add(file)
                      );

                      e.target.value = "";

                      void handleGalleryImages(
                        transfer.files
                      );

                    }}
                  />

                )}

                <small>
                  JPG, PNG, WebP. Tối đa 5 MB mỗi ảnh.
                </small>

                {uploading && (
                  <p>Đang tải hình ảnh lên...</p>
                )}

              </div>

              {/* =================================
                  MÔ TẢ SẢN PHẨM
                  ================================= */}

              <div className="pxh-product-description">

                <strong>Mô tả sản phẩm</strong>

                {readOnly ? (

                  <RichDescription
                    content={form.description}
                  />

                ) : (

                  <RichTextEditor
                    value={form.description}
                    disabled={busy}
                    onChange={(value) =>
                      changeField("description", value)
                    }
                  />

                )}

              </div>

              {/* Lỗi trong Modal */}
              {formError && (

                <p
                  className="pxh-crud-error"
                  role="alert"
                >
                  {formError}
                </p>

              )}

              {/* Footer Modal */}
              <div className="pxh-modal-footer">

                <button
                  className="pxh-crud-secondary"
                  type="button"
                  disabled={busy}
                  onClick={closeModal}
                >
                  {readOnly ? "Đóng" : "Hủy"}
                </button>

                {!readOnly && (

                  <button
                    className="pxh-crud-primary"
                    type="submit"
                    disabled={busy}
                  >
                    {saving
                      ? "Đang lưu..."
                      : "Lưu sản phẩm"}
                  </button>

                )}

              </div>

            </form>

          )}

        </AdminModal>

      )}

    </div>
  );
}