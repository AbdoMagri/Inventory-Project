import { useState } from "react";
import Input from "../../components/Input";
import Button from "../../components/Button";

export default function AdjustStockForm({ product, onSubmit, onCancel, saving }) {
  const [change, setChange] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const delta = Number(change);
  const valid = change !== "" && Number.isInteger(delta) && delta !== 0;
  const newQty = valid ? product.quantity + delta : product.quantity;

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!valid) return setError("Enter a whole number other than 0");
    if (newQty < 0) return setError("Stock can't go below 0");

    setError("");
    onSubmit({
      productId: product.id,
      qtyChange: delta,
      note: note.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="adjust-summary">
        <div>
          <div className="eyebrow">Current stock</div>
          <strong>{product.quantity}</strong>
        </div>
        <span className="adjust-arrow">→</span>
        <div>
          <div className="eyebrow">New stock</div>
          <strong className={newQty < 0 ? "adjust-bad" : ""}>{newQty}</strong>
        </div>
      </div>

      <Input
        label="Quantity change"
        type="number"
        step="1"
        value={change}
        onChange={(e) => setChange(e.target.value)}
        hint="Use a positive number to add stock and a negative number to remove it (e.g. -5)."
        error={error}
        required
      />

      <div className="field">
        <label>Note</label>
        <textarea
          className="input"
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Reason for the adjustment (damaged, recount, returned...)"
          required
        />
      </div>

      <div className="modal-footer">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Apply adjustment"}
        </Button>
      </div>
    </form>
  );
}