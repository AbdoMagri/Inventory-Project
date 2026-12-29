import { useEffect, useMemo, useState } from "react";
import { Auth } from "../../context/AuthContext";
import {
  getProducts,
  addProduct,
  updateProduct,
  toggleProduct,
} from "../../api/productsApi";
import { adjustStock } from "../../api/stockMovementsApi";
import Card from "../../components/Card";
import Table from "../../components/Table";
import Button from "../../components/Button";
import Input from "../../components/Input";
import Modal from "../../components/Modal";
import ConfirmDialog from "../../components/ConfirmDialog";
import StockBar from "../../components/StockBar";
import StockStatus from "../../components/StockStatus";
import ProductForm from "./ProductForm";
import Badge from "../../components/Badge";
import "./products.css";
import AdjustStockForm from "./AdjustStockForm";

const tabs = [
  { key: "all", label: "All items" },
  { key: "in", label: "In stock" },
  { key: "low", label: "Low stock" },
  { key: "out", label: "Out of stock" },
  { key: "active", label: "Active" },
  { key: "inactive", label: "Inactive" },
];

const matchTab = (p, tab) => {
  if (tab === "inactive") return !p.isActive;
  if (tab === "active") return p.isActive;
  if (tab === "all") return true;
  if (!p.isActive) return false;
  if (tab === "out") return p.quantity === 0;
  if (tab === "low") return p.quantity > 0 && p.quantity <= p.minStock;
  return p.quantity > p.minStock; // "in"
};

export default function ProductsPage() {
  const { user } = Auth();
  const can = (perm) => user.permissions?.includes(perm);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");

  const [editing, setEditing] = useState(null); // product | {} (new) | null
  const [adjusting, setAdjusting] = useState(null); // product | {} (new) | null
  const [toggling, setToggling] = useState(null); // product | null
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    getProducts()
      .then((list) => setProducts(list.map((p) => ({ ...p, id: p.productID }))))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() =>{ load}, []);

  const visible = useMemo(
    () =>
      products.filter(
        (p) =>
          matchTab(p, tab) &&
          p.name.toLowerCase().includes(search.toLowerCase()),
      ),
    [products, tab, search],
  );

  const count = (key) => products.filter((p) => matchTab(p, key)).length;

  const handleSave = async (data) => {
    setSaving(true);
    try {
      if (editing.id) await updateProduct(editing.id, data);
      else await addProduct(data);
      setEditing(null);
      setAdjusting(null);
      load();
    } catch (e) {
      alert(e.message);
    } finally {
      setSaving(false);
    }
  };
  const handleAdjust = async (data) => {
    setSaving(true);
    try {
      await adjustStock(data);
      setAdjusting(null);
      load();
    } catch (e) {
      alert(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async () => {
    try {
      await toggleProduct(toggling.id);
      setToggling(null);
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const columns = [
    {
      key: "name",
      title: "Product",
      sortable: true,
      render: (r) => (
        <div>
          <strong>{r.name}</strong>
          <div className="mono">{r.sku}</div>
        </div>
      ),
    },
    { key: "categoryName", title: "Category", sortable: true },
    { key: "unitName", title: "Unit" },
    {
      key: "quantity",
      title: "Stock level",
      sortable: true,
      render: (r) => (
        <StockBar
          qty={r.quantity}
          low={r.minStock}
          max={Math.max(r.minStock * 4, 1)}
        />
      ),
    },
    {
      key: "status",
      title: "Status",
      render: (r) =>
        r.isActive ? (
          <StockStatus qty={r.quantity} low={r.minStock} />
        ) : (
          <Badge type="bad">Inactive</Badge>
        ),
    },
    ...(can("ViewCostAndProfit")
      ? [
          {
            key: "costPrice",
            title: "Cost",
            sortable: true,
            render: (r) => `${r.costPrice} DA`,
          },
        ]
      : []),
    {
      key: "sellPrice",
      title: "Sell price",
      sortable: true,
      render: (r) => `${r.sellPrice} DA`,
    },
    {
      key: "actions",
      title: "",
      render: (r) => (
        <div className="row-actions">
          {can("AdjustStock") && (
            <Button size="sm" variant="outline" onClick={() => setAdjusting(r)}>
              Adjust
            </Button>
          )}
          {can("ManageProducts") && (
            <>
              <Button size="sm" variant="outline" onClick={() => setEditing(r)}>
                Edit
              </Button>
              <Button size="sm" variant="outline" onClick={() => setToggling(r)}>
  {r.isActive ? "Deactivate" : "Activate"}
</Button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="eyebrow">Operations / Inventory</div>
          <h1>Inventory</h1>
          <p className="page-subtitle">
            Track stock levels and stay ahead of demand.
          </p>
        </div>
        {can("ManageProducts") && (
          <Button
            icon="+"
            onClick={() => {
              setEditing({});
            }}
          >
            Add product
          </Button>
        )}
      </div>

      <Card
        title="All products"
        subtitle="Manage and monitor your product stock."
      >
        <div className="toolbar">
          <div className="tabs">
            {tabs.map((t) => (
              <button
                key={t.key}
                className={tab === t.key ? "tab-link active" : "tab-link"}
                onClick={() => setTab(t.key)}
              >
                {t.label} <span className="tab-count">{count(t.key)}</span>
              </button>
            ))}
          </div>
          <div className="toolbar-search">
            <Input
              icon="🔍"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {error && (
          <div className="login-error" style={{ margin: 16 }}>
            {error}
          </div>
        )}

        <Table
          columns={columns}
          data={visible}
          emptyText={loading ? "Loading..." : "No products found"}
        />
      </Card>

      <Modal
        open={!!editing}
        title={editing?.id ? "Edit product" : "Add product"}
        onClose={() => {
          setAdjusting(null);
          setEditing(null);
        }}
      >
        {editing && (
          <ProductForm
            key={editing.id ?? "new"}
            product={editing.id ? editing : null}
            onSubmit={handleSave}
            onCancel={() => {
              setAdjusting(null);
              setEditing(null);
            }}
            saving={saving}
          />
        )}
      </Modal>
      <Modal
        open={!!adjusting}
        title="Adjust stock"
        subtitle={adjusting?.name}
        onClose={() => setAdjusting(null)}
      >
        {adjusting && (
          <AdjustStockForm
            key={adjusting.id}
            product={adjusting}
            onSubmit={handleAdjust}
            onCancel={() => setAdjusting(null)}
            saving={saving}
          />
        )}
      </Modal>

      <ConfirmDialog
  open={!!toggling}
  title={toggling?.isActive ? "Deactivate product" : "Activate product"}
  message={
    toggling?.isActive
      ? `Deactivate "${toggling?.name}"? It won't be available for new sales or purchases.`
      : `Activate "${toggling?.name}" again?`
  }
  confirmText={toggling?.isActive ? "Deactivate" : "Activate"}
  confirmVariant={toggling?.isActive ? "danger" : "primary"}
  onConfirm={handleToggle}
  onCancel={() => setToggling(null)}
/>
    </div>
  );
}
