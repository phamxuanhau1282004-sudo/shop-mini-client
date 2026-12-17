
// Import Hook React
import { useState } from "react";

// Kiểu dữ liệu Props
type Props = {

  image?: string | null;

  name: string;

};

// ==========================================
// COMPONENT ẢNH SẢN PHẨM TRONG ĐƠN
// ==========================================

export default function OrderItemImage({
  image,
  name,
}: Props) {

  // Lưu đường dẫn ảnh bị lỗi
  const [failedImage, setFailedImage] =
    useState<string | null>(null);

  // Kiểm tra có thể hiển thị ảnh không
  const canShowImage =
    Boolean(image) &&
    failedImage !== image;

  return (

    <div className="pxh-order-item-image">

      {canShowImage ? (

        <img

          src={image ?? undefined}

          alt={name}

          loading="lazy"

          onError={() =>
            setFailedImage(image ?? null)
          }

        />

      ) : (

        // Hiển thị biểu tượng khi không có ảnh
        <span

          role="img"

          aria-label="Không có hình ảnh"

        >
          📦
        </span>

      )}

    </div>

  );

}
