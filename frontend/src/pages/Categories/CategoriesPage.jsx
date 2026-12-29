import { useEffect, useMemo, useState } from "react";
import {
  getCategories,
  addCategory,
  updateCategory,
  toggleCategory,
} from "../../api/categoriesApi";
import Card from "../../components/Card";
import Table from "../../components/Table";
import Button from "../../components/Button";
import Input from "../../components/Input";
import Modal from "../../components/Modal";
import ConfirmDialog from "../../components/ConfirmDialog";
import CategoryForm from "./CategoryForm";
import "../Products/products.css";

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [editing, setEditing] = useState(null); // category | {} (new) | null
  const [toggling, setToggling] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    getCategories()
      .then((list) =>
        setCategories(list.map((c) => ({ ...c, id: c.categoryID }))),
      )
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => load(), []);

  const visible = useMemo(
    () =>
      categories.filter((c) =>
        c.name.toLowerCase().includes(search.toLowerCase()),
      ),
    [categories, search],
  );

  const handleSave = async (data) => {
    setSaving(true);
    try {
      if (editing.id) await updateCategory(editing.id, data);
      else await addCategory(data);
      setEditing(null);
      load();
    } catch (e) {
      alert(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async () => {
    try {
      await toggleCategory(toggling.id);
      setToggling(null);
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const columns = [
    {
      key: "name",
      title: "Category",
      sortable: true,
      render: (r) => <strong>{r.name}</strong>,
    },
    {
      key: "actions",
      title: "",
      render: (r) => (
        <div className="row-actions">
          <Button size="sm" variant="outline" onClick={() => setEditing(r)}>
            Edit
          </Button>
          <Button size="sm" variant="outline" onClick={() => setToggling(r)}>
            {r.isActive ? "Deactivate" : "Activate"}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="eyebrow">Manage / Categories</div>
          <h1>Categories</h1>
          <p className="page-subtitle">
            Group your products so they're easier to find.
          </p>
        </div>
        <Button icon="+" onClick={() => setEditing({})}>
          Add category
        </Button>
      </div>

      <Card title="All categories" subtitle={`${categories.length} total`}>
        <div className="toolbar">
          <div />
          <div className="toolbar-search">
            <Input
              icon="🔍"
              placeholder="Search categories..."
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
          emptyText={loading ? "Loading..." : "No categories found"}
        />
      </Card>

      <Modal
        open={!!editing}
        title={editing?.id ? "Edit category" : "Add category"}
        onClose={() => setEditing(null)}
      >
        {editing && (
          <CategoryForm
            key={editing.id ?? "new"}
            Category={editing.id ? editing : null}
            onSubmit={handleSave}
            onCancel={() => setEditing(null)}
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
