// Import Hook React
import { useState } from "react";

// Kiểu dữ liệu của bộ ảnh
type Props = {
  name: string;
  image?: string | null;
  images?: string[];
};

// Component hiển thị bộ ảnh
export default function ProductGallery({
  name,
  image,
  images = [],
}: Props) {

  // Gộp ảnh đại diện và ảnh chi tiết
  const gallery = [
    ...new Set(
      [image, ...images].filter(
        (url): url is string => Boolean(url)
      )
    ),
  ];

  // State lưu ảnh đang xem
  const [selected, setSelected] =
    useState(0);

  // Lấy ảnh hiện tại
  const currentImage =
    gallery[selected] ??
    gallery[0] ??
    "https://placehold.co/400x300?text=ShopPXH";

  return (
    <div className="pxh-product-gallery">

      {/* Ảnh chính */}
      <div className="pxh-gallery-main">

        <img
          src={currentImage}
          alt={name}
        />

      </div>

      {/* Danh sách ảnh nhỏ */}
      {gallery.length > 1 && (

        <div className="pxh-gallery-thumbnails">

          {gallery.map((url, index) => (

            <button
              key={url}
              type="button"
              className={
                `pxh-gallery-thumbnail ${
                  index === selected
                    ? "active"
                    : ""
                }`
              }
              aria-label={`Xem ảnh ${index + 1}`}
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
            >

              <img
                src={url}
                alt={`${name} - ảnh ${index + 1}`}
                loading="lazy"
              />

            </button>

          ))}

        </div>

      )}

    </div>
  );
}