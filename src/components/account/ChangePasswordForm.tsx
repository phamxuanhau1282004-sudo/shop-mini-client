import { useState } from "react";
import type { FormEvent } from "react";

import { useNavigate } from "react-router";

import { useAuth } from "../../hooks/useAuth";

import {
  changePassword,
} from "../../services/accountService";

import { getErrorMessage } from "../../services/api";

import PasswordStrength from "../PasswordStrength";

export default function ChangePasswordForm() {

  const navigate = useNavigate();

  const { logout } = useAuth();

  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] =
    useState(false);

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Xử lý đổi mật khẩu
  const handleSubmit = async (e: FormEvent) => {

    e.preventDefault();

    if (submitting) return;

    setError("");

    // Kiểm tra mật khẩu xác nhận
    if (form.newPassword !== form.confirmPassword) {

      setError("Mật khẩu nhập lại không khớp");
      return;

    }

    setSubmitting(true);

    try {

      await changePassword(form);

      alert(
        "Đổi mật khẩu thành công. Vui lòng đăng nhập lại."
      );

      // Đăng xuất khỏi phiên hiện tại
      logout();

      navigate("/login", {
        replace: true,
      });

    } catch (err) {

      setError(getErrorMessage(err));

    } finally {

      setSubmitting(false);

    }
  };

  return (
    <section className="pxh-account-content">

      <h3>Đổi mật khẩu</h3>

      <form onSubmit={handleSubmit}>

        <label>
          Mật khẩu hiện tại

          <input
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={form.currentPassword}
            required
            onChange={(e) => setForm({
              ...form,
              currentPassword: e.target.value,
            })}
          />
        </label>

        <label>
          Mật khẩu mới

          <input
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={form.newPassword}
            required
            minLength={8}
            onChange={(e) => setForm({
              ...form,
              newPassword: e.target.value,
            })}
          />

          <PasswordStrength
            password={form.newPassword}
          />

          <small>Tối thiểu 8 ký tự, có chữ và số.</small>

        </label>

        <label>
          Nhập lại mật khẩu mới

          <input
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={form.confirmPassword}
            required
            onChange={(e) => setForm({
              ...form,
              confirmPassword: e.target.value,
            })}
          />
        </label>

        <label className="pxh-show-password">

          <input
            type="checkbox"
            checked={showPassword}
            onChange={(e) =>
              setShowPassword(e.target.checked)
            }
          />

          Hiển thị mật khẩu

        </label>

        {error && (
          <p className="pxh-account-error">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="pxh-primary-button"
          disabled={submitting}
        >
          {submitting
            ? "Đang cập nhật..."
            : "Đổi mật khẩu"}
        </button>

      </form>

    </section>
  );
}