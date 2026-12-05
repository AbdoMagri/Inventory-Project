import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProducts } from "../../api/productsApi";
import { getCustomers } from "../../api/customersApi";
import { createSale } from "../../api/salesApi";
import { money } from "../../utils/formatters";
import Card from "../../components/Card";
import Button from "../../components/Button";
import Input from "../../components/Input";
import Select from "../../components/Select";
import "./sales.css";


export default function NewSalePage() {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);

  const [customerId, setCustomerId] = useState("");

  const [lines, setLines] = useState([]);
  const [search, setSearch] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getCustomers(true)
        .then((res) => {
          setCustomers(res);
        })
        .catch((e) => setError(e.message));
    getProducts(true)
        .then((res) => {
          setProducts(res);
        })
        .catch((e) => setError(e.message));
  }, []);

  const matches = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.isActive &&
          !lines.some((l) => l.productId === p.productID) &&
          (p.name.toLowerCase().includes(q) || p.sku?.toLowerCase().includes(q))
      )
      .slice(0, 8);
  }, [search, products, lines]);

  const addLine = (p) => {
    setLines([
      ...lines,
      { productId: p.productID, name: p.name, sku: p.sku, quantity: 1, unitPrice: p.sellPrice ?? 0 },
    ]);
    setSearch("");
  };

  const updateLine = (productId, field, value) =>
    setLines(lines.map((l) => (l.productId === productId ? { ...l, [field]: value } : l)));

  const removeLine = (productId) => setLines(lines.filter((l) => l.productId !== productId));

  const total = lines.reduce((sum, l) => sum + Number(l.quantity) * Number(l.unitPrice), 0);

  const handleSave = async () => {
    setError("");

    if (!customerId) return setError("Select a customer");
    if (lines.length === 0) return setError("Add at least one product");
    if (lines.some((l) => !Number.isInteger(Number(l.quantity)) || Number(l.quantity) <= 0))
      return setError("Every quantity must be a whole number above 0");
    if (lines.some((l) => l.unitPrice === "" || Number(l.unitPrice) < 0))
      return setError("Every unit cost must be 0 or more");

    setSaving(true);
    try {
      await createSale({
  customerID: Number(customerId),
  items: lines.map((l) => ({
    productID: l.productId,
    qty: Number(l.quantity),
    unitPrice: Number(l.unitPrice),
  })),
});
      navigate("/sales");
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="eyebrow">Workspace / Sales / New</div>
          <h1>New sale</h1>
          <p className="page-subtitle">Record stock received from a customer.</p>
        </div>
        <Button variant="outline" onClick={() => navigate("/sales")}>Cancel</Button>
      </div>

      <Card title="Details">
        <div className="sale-header">
  <Select
    label="Customer"
    value={customerId}
    onChange={(e) => setCustomerId(e.target.value)}
    options={customers.filter((s) => s.isActive)}
    valueKey="customerID"
    labelKey="name"
    placeholder="Select customer..."
  />
</div>
      </Card>

      <div style={{ height: 16 }} />

      <Card title="Products">
        <div className="product-search">
          <Input
            icon="🔍"
            placeholder="Search a product by name or SKU to add it..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {matches.length > 0 && (
            <ul className="search-results">
              {matches.map((p) => (
                <li key={p.productID} onClick={() => addLine(p)}>
                  <strong>{p.name}</strong>
                  <span className="mono">{p.sku}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <table className="table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Quantity</th>
              <th>Unit Price</th>
              <th>Total</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {lines.length === 0 ? (
              <tr><td colSpan={5} className="table-empty">No products added yet</td></tr>
            ) : (
              lines.map((l) => (
                <tr key={l.productId}>
                  <td>
                    <strong>{l.name}</strong>
                    <div className="mono">{l.sku}</div>
                  </td>
                  <td>
                    <input
                      className="input line-input"
                      type="number"
                      min="1"
                      step="1"
                      value={l.quantity}
                      onChange={(e) => updateLine(l.productId, "quantity", e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      className="input line-input"
                      type="number"
                      min="0"
                      step="0.01"
                      value={l.unitPrice}
                      onChange={(e) => updateLine(l.productId, "unitPrice", e.target.value)}
                    />
                  </td>
                  <td>{money(Number(l.quantity) * Number(l.unitPrice))}</td>
                  <td>
                    <Button size="sm" variant="outline" onClick={() => removeLine(l.productId)}>Remove</Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <div className="sale-footer">
          <div className="sale-total">Total: <strong>{money(total)}</strong></div>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save sale"}
          </Button>
        </div>

        {error && <div className="login-error" style={{ margin: 16 }}>{error}</div>}
      </Card>
    </div>
  );
}