import { useState } from "react";
import Input from "../../components/Input";
import Select from "../../components/Select";
import Button from "../../components/Button";

// IDs must match your enRole values
export const ROLES = [
  { id: 1, name: "Admin" },
  { id: 2, name: "Manager" },
  { id: 3, name: "Cashier" },
  { id: 4, name: "Storekeeper" },
];

export default function UserForm({ user, onSubmit, onCancel, saving }) {
  const isEdit = !!user;

  const [form, setForm] = useState({
    fullName: user?.fullName ?? "",
    userName: user?.userName ?? "",
    roleID: user?.roleID ?? "",
    password: "",
    confirm: "",
  });
  const [error, setError] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!isEdit) {
      if (form.password.length < 6) return setError("Password must be at least 6 characters");
      if (form.password !== form.confirm) return setError("Passwords do not match");
    }
    setError("");

    onSubmit(
      isEdit
        ? { fullName: form.fullName.trim(), roleID: Number(form.roleID) }
        : {
            fullName: form.fullName.trim(),
            userName: form.userName.trim(),
            password: form.password,
            roleID: Number(form.roleID),
          }
    );
  };

  return (
    <form onSubmit={handleSubmit}>
      <Input label="Full name" name="fullName" value={form.fullName} onChange={handleChange} required />
      <Input
        label="Username"
        name="userName"
        value={form.userName}
        onChange={handleChange}
        disabled={isEdit}
        hint={isEdit ? "The username can't be changed." : undefined}
        required
      />
      <Select
        label="Role"
        name="roleID"
        value={form.roleID}
        onChange={handleChange}
        options={ROLES}
        placeholder="Select role..."
        required
      />

      {!isEdit && (
        <div className="form-row">
          <Input label="Password" type="password" name="password" value={form.password} onChange={handleChange} required />
          <Input label="Confirm password" type="password" name="confirm" value={form.confirm} onChange={handleChange} required />
        </div>
      )}

      {error && <div className="login-error">{error}</div>}

      <div className="modal-footer">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : isEdit ? "Save changes" : "Add user"}
        </Button>
      </div>
    </form>
  );
}