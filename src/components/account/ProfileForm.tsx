import { useState } from "react";
import type { FormEvent, ChangeEvent } from "react";

import { useAuth } from "../../hooks/useAuth";

import {
  updateProfile,
  uploadAvatar,
} from "../../services/accountService";

import { getErrorMessage } from "../../services/api";

export default function ProfileForm() {

  // Lấy tài khoản và hàm đồng bộ Context
  const { user, updateUser } = useAuth();

  // State thông tin cá nhân
  const [form, setForm] = useState({
    fullName: user?.fullName ?? "",
    phone: user?.phone ?? "",
    address: user?.address ?? "",
  });

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  if (!user) return null;

  // ==========================================
  // LƯU THÔNG TIN CÁ NHÂN
  // ==========================================

  const handleSubmit = async (e: FormEvent) => {

    e.preventDefault();

    if (saving || uploading) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {

      // Gọi API cập nhật
      const account = await updateProfile(form);

      // Đồng bộ Header
      updateUser(account);

      setMessage("Cập nhật thông tin thành công");

    } catch (err) {

      setError(getErrorMessage(err));

    } finally {

      setSaving(false);

    }
  };

  // ==========================================
  // THAY ĐỔI AVATAR
  // ==========================================

  const handleAvatar = async (
    e: ChangeEvent<HTMLInputElement>
  ) => {

    const file = e.currentTarget.files?.[0];

    e.currentTarget.value = "";

    if (!file || saving || uploading) return;

    setError("");
    setMessage("");

    // Kiểm tra kích thước ảnh
    if (file.size > 5 * 1024 * 1024) {

      setError("Ảnh không được vượt quá 5 MB");
      return;

    }

    setUploading(true);

    try {

      // Upload ảnh lên Backend
      const account = await uploadAvatar(file);

      // Cập nhật avatar trong Context
      updateUser(account);

      setMessage("Cập nhật ảnh đại diện thành công");

    } catch (err) {

      setError(getErrorMessage(err));

    } finally {

      setUploading(false);

    }
  };

  return (
    <section className="pxh-account-content">

      <h3>Thông tin cá nhân</h3>

      {/* Khu vực ảnh đại diện */}
      <div className="pxh-profile-avatar-editor">

        {user.avatarUrl ? (

          <img
            src={user.avatarUrl}
            alt={user.fullName}
            className="pxh-profile-photo"
          />

        ) : (

          <div className="pxh-profile-photo pxh-photo-fallback">
            {user.fullName.charAt(0).toUpperCase()}
          </div>

        )}

        <div>

          <label
            htmlFor="avatar-upload"
            className="pxh-upload-button"
          >
            {uploading
              ? "Đang tải ảnh..."
              : "Thay đổi ảnh đại diện"}
          </label>

          <input
            id="avatar-upload"
            type="file"
            accept="image/*"
            hidden
            disabled={uploading || saving}
            onChange={handleAvatar}
          />

          <small>Hình ảnh tối đa 5 MB.</small>

        </div>

      </div>

      {/* Form thông tin cá nhân */}
      <form onSubmit={handleSubmit}>

        <label>
          Họ và tên
          <input
            value={form.fullName}
            required
            minLength={2}
            maxLength={100}
            onChange={(e) => setForm({
              ...form,
              fullName: e.target.value,
            })}
          />
        </label>

        <label>
          Email
          <input
            type="email"
            value={user.email}
            readOnly
          />
        </label>

        <label>
          Số điện thoại
          <input
            type="tel"
            value={form.phone}
            placeholder="Nhập số điện thoại"
            onChange={(e) => setForm({
              ...form,
              phone: e.target.value,
            })}
          />
        </label>

        <label>
          Địa chỉ giao hàng
          <textarea
            rows={4}
            value={form.address}
            maxLength={255}
            placeholder="Nhập địa chỉ giao hàng"
            onChange={(e) => setForm({
              ...form,
              address: e.target.value,
            })}
          />
        </label>

        {error && (
          <p className="pxh-account-error">
            {error}
          </p>
        )}

        {message && (
          <p className="pxh-account-success">
            {message}
          </p>
        )}

        <button
          type="submit"
          className="pxh-primary-button"
          disabled={saving || uploading}
        >
          {saving
            ? "Đang lưu..."
            : "Lưu thay đổi"}
        </button>

      </form>

    </section>
  );
}