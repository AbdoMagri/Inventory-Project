import { useState } from "react";
import Input from "../../components/Input";
import Button from "../../components/Button";

export default function SupplierForm({ Supplier, onSubmit, onCancel, saving }) {
  const [form, setForm] = useState({
    name: Supplier?.name ?? "",
    phone: Supplier?.phone ?? "",
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      name: form.name.trim(),
      phone: form.phone.trim(),
      isActive: Supplier?.isActive ?? true, // see the note below
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <Input label="Supplier name" name="name" value={form.name} onChange={handleChange} required />
      <Input
        label="Phone"
        name="phone"
        type="tel"
        value={form.phone}
        onChange={handleChange}
        pattern="[0-9+ ]{8,15}"
        title="Digits only, 8 to 15 characters"
      />

      <div className="modal-footer">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : Supplier ? "Save changes" : "Add customer"}
        </Button>
      </div>
    </form>
  );
}