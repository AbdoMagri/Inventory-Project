import { useState } from "react";
import Input from "../../components/Input";
import Button from "../../components/Button";

export default function CustomerForm({ Customer, onSubmit, onCancel, saving }) {
  const [name, setName] = useState(Customer?.Name ?? "");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ name: name.trim() });
  };

  return (
    <form onSubmit={handleSubmit}>
      <Input
        label="Customer name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />

      <div className="modal-footer">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : Customer ? "Save changes" : "Add Customer"}
        </Button>
      </div>
    </form>
  );
}