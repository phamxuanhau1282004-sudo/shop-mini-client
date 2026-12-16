// Import Hook React
import {
    useEffect,
    useRef,
  } from "react";
  
  // Import kiểu dữ liệu
  import type { ReactNode } from "react";
  
  // Import CSS dùng chung
  import "../styles/admin-crud.css";
  
  // Kiểu dữ liệu Modal
  type Props = {
    title: string;
    children: ReactNode;
    onClose: () => void;
    busy?: boolean;
    wide?: boolean;
  };
  
  // Component Modal dùng chung
  export default function AdminModal({
    title,
    children,
    onClose,
    busy = false,
    wide = false,
  }: Props) {
  
    // Tham chiếu đến dialog
    const dialogRef =
      useRef<HTMLDialogElement>(null);
  
    // Mở Modal khi component được tạo
    useEffect(() => {
  
      const dialog = dialogRef.current;
  
      if (!dialog) return;
  
      // Hiển thị Modal
      if (!dialog.open) {
        dialog.showModal();
      }
  
      // Cleanup khi Modal bị hủy
      return () => {
        if (dialog.open) {
          dialog.close();
        }
      };
  
    }, []);
  
    return (
      <dialog
        ref={dialogRef}
        className={
          `pxh-crud-modal ${
            wide ? "wide" : ""
          }`
        }
        aria-label={title}
        onCancel={(e) => {
  
          // Kiểm soát đóng bằng phím ESC
          e.preventDefault();
  
          if (!busy) {
            onClose();
          }
        }}
      >
  
        {/* Tiêu đề Modal */}
        <div className="pxh-modal-header">
  
          <h2>{title}</h2>
  
          <button
            type="button"
            className="pxh-modal-close"
            aria-label="Đóng cửa sổ"
            disabled={busy}
            onClick={onClose}
          >
            ×
          </button>
  
        </div>
  
        {/* Nội dung Modal */}
        <div className="pxh-modal-body">
          {children}
        </div>
  
      </dialog>
    );
  }