import { useState } from "react";
import Input from "../../components/Input";
import Select from "../../components/Select";
import Button from "../../components/Button";

export const ROLES = [
  { id: 1, name: "Admin" },
  { id: 2, name: "Manager" },
  { id: 3, name: "Cashier" },
  { id: 4, name: "Storekeeper" },
];

export default function UserForm({ user, onSubmit, onCancel, saving }) {
  const isEdit = !!user;

  const [form, setForm] = useState({
    user: {
      id: user?.id ?? 0,
      userName: user?.userName ?? "",
      roleName: user?.roleName ?? "",
      isActive: user?.isActive ?? true,
    },
    password: "",
    confirm: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "password" || name === "confirm") {
      setForm((prev) => ({ ...prev, [name]: value }));
    } else {
      setForm((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          [name]: value,
        },
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let payload ;
    if (!isEdit) {
      if (form.password.length < 8)
        return setError("Password must be at least 8 characters");

      if (form.password !== form.confirm)
        return setError("Passwords do not match");
      payload = {
         user: {
           ...form.user,
           roleName: ROLES.find(
             (r) => r.id === Number(form.user.roleName)
           )?.name,
         },
         password: form.password,
       };
    }
    else {
      payload = {
    id: form.user.id,
    userName: form.user.userName.trim(),
    roleName: ROLES.find(
             (r) => r.id === Number(form.user.roleName)
           )?.name,
    isActive: form.user.isActive,
  }
    }

    setError("");


    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit}>
      <Input
        label="Username"
        name="userName"
        value={form.user.userName}
        onChange={handleChange}
        disabled={isEdit}
        required
      />

      <Select
        label="Role"
        name="roleName"
        value={form.user.roleName}
        onChange={handleChange}
        options={ROLES.map((r) => ({
          id: r.id,
          name: r.name,
        }))}
        placeholder="Select role..."
        required
      />

      {!isEdit && (
        <div className="form-row">
          <Input
            label="Password"
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            required
          />

          <Input
            label="Confirm password"
            type="password"
            name="confirm"
            value={form.confirm}
            onChange={handleChange}
            required
          />
        </div>
      )}

      {error && <div className="login-error">{error}</div>}

      <div className="modal-footer">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>

        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : isEdit ? "Save changes" : "Add user"}
        </Button>
      </div>
    </form>
  );
}