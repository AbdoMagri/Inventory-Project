import { useEffect, useState } from "react";
import Input from "../../components/Input";
import Button from "../../components/Button";
import Select from "../../components/Select";
import { getCategories } from "../../api/categoriesApi";
import { getUnits } from "../../api/unitsApi";

export default function ProductForm({ product, onSubmit, onCancel, saving }) {
  const [form, setForm] = useState({
    name: product?.name ?? "",
    sku: product?.sku ?? "",
    categoryName: product?.categoryName ?? "",
    unitName: product?.unitName ?? "",
    costPrice: product?.costPrice ?? "",
    sellPrice: product?.sellPrice ?? "",
    minStock: product?.minStock ?? 0,
    quantity: product?.quantity ?? 0,
    isActive: product?.isActive ?? true,
  });
  const [categories, setCategories] = useState([]);
  const [units, setUnits] = useState([]);


useEffect(() => {
  console.log("useEffect executed");
    getCategories(true)
    .then((res) => {
      setCategories(res);
    })
    .catch(console.error);
    getUnits(true)
  .then((res) => setUnits(res))
  .catch(console.error);
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      costPrice: Number(form.costPrice),
      sellPrice: Number(form.sellPrice),
      minStock: Number(form.minStock),
      imagePath: ""
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <Input
        label="Product name"
        name="name"
        value={form.name}
        onChange={handleChange}
        required
      />
      <Input
        label="SKU"
        name="sku"
        value={form.sku}
        onChange={handleChange}
        required
      />
      <div className="form-row">
        <Select
          label="Category"
          name="categoryName"
          value={form.categoryName}
          onChange={handleChange}
          options={categories}
          valueKey="name"
          labelKey="name"
          required
        />
        <Select
          label="Unit"
          name="unitName"
          value={form.unitName}
          onChange={handleChange}
          options={units}
          valueKey="name"
          labelKey="name"
          required
        />
      </div>
      <div className="form-row">
        <Input
          label="Cost price"
          name="costPrice"
          type="number"
          min="0"
          step="0.01"
          value={form.costPrice}
          onChange={handleChange}
          required
        />
        <Input
          label="Sell price"
          name="sellPrice"
          type="number"
          min="0"
          step="0.01"
          value={form.sellPrice}
          onChange={handleChange}
          required
        />
      </div>
      <Input
        label="Minimum stock"
        name="minStock"
        type="number"
        min="0"
        value={form.minStock}
        onChange={handleChange}
        required
      />
      <Input
        label="Quantity"
        name="quantity"
        type="number"
        min="0"
        value={form.quantity}
        onChange={handleChange}
        required
      />
      <label className="check-row">
        <input
          type="checkbox"
          name="isActive"
          checked={form.isActive}
          onChange={handleChange}
        />
        Active
      </label>
      <div className="modal-footer">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : product ? "Save changes" : "Add product"}
        </Button>
      </div>
    </form>
  );
}
