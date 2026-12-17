import { useState } from "react";
import Input from "../../components/Input";
import Button from "../../components/Button";

export default function CategoryForm({ Category, onSubmit, onCancel, saving }) {
  const [name, setName] = useState(Category?.name ?? "");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ name: name.trim() });
  };

  return (
    <form onSubmit={handleSubmit}>
      <Input
        label="Category name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />

      <div className="modal-footer">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : Category ? "Save changes" : "Add Category"}
        </Button>
      </div>
    </form>
  );
}