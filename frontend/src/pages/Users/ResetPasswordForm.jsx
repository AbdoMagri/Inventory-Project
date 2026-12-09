import { useState } from "react";
import Input from "../../components/Input";
import Button from "../../components/Button";

export default function ResetPasswordForm({ onSubmit, onCancel, saving }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password.length < 6) return setError("Password must be at least 6 characters");
    if (password !== confirm) return setError("Passwords do not match");
    setError("");
    onSubmit(password);
  };

  return (
    <form onSubmit={handleSubmit}>
      <Input label="New password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      <Input label="Confirm password" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
      {error && <div className="login-error">{error}</div>}

      <div className="modal-footer">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Reset password"}</Button>
      </div>
    </form>
  );
}