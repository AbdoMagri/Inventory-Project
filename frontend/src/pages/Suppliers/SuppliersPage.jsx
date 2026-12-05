import { useEffect, useMemo, useState } from "react";
import {
  getSuppliers,
  addSupplier,
  updateSupplier,
  toggleSupplier,
} from "../../api/suppliersApi";
import Card from "../../components/Card";
import Table from "../../components/Table";
import Button from "../../components/Button";
import Input from "../../components/Input";
import Modal from "../../components/Modal";
import ConfirmDialog from "../../components/ConfirmDialog";
import SupplierForm from "./SupplierForm";
import "../Products/products.css";

export default function SuppliersPage() {
  const [Suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [editing, setEditing] = useState(null);   // Supplier | {} (new) | null
  const [toggling, setToggling] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    getSuppliers()
      .then((list) => setSuppliers(list.map((c) => ({ ...c, id: c.supplierID }))))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => load, []);

  const visible = useMemo(
    () => Suppliers.filter((c) => c.name.toLowerCase().includes(search.toLowerCase())),
    [Suppliers, search]
  );


  const handleSave = async (data) => {
    setSaving(true);
    try {
      if (editing.supplierID) await updateSupplier(editing.supplierID, data);
      else await addSupplier(data);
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
      await toggleSupplier(toggling.supplierID);
      setToggling(null);
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const columns = [
    { key: "name", title: "Supplier", sortable: true, render: (r) => <strong>{r.name}</strong> },
    {
      key: "actions",
      title: "",
      render: (r) => (
        <div className="row-actions">
          <Button size="sm" variant="outline" onClick={() => setEditing(r)}>Edit</Button>
          <Button size="sm" variant="outline" onClick={() => setToggling(r)}>{r.isActive? "Deactivate": "Activate"}</Button>
        </div>
      ),
    },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="eyebrow">Manage / Suppliers</div>
          <h1>Suppliers</h1>
          <p className="page-subtitle">Group your products so they're easier to find.</p>
        </div>
        <Button icon="+" onClick={() => setEditing({})}>Add Supplier</Button>
      </div>

      <Card title="All Suppliers" subtitle={`${Suppliers.length} total`}>
        <div className="toolbar">
          <div />
          <div className="toolbar-search">
            <Input
              icon="🔍"
              placeholder="Search Suppliers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {error && <div className="login-error" style={{ margin: 16 }}>{error}</div>}

        <Table
          columns={columns}
          data={visible}
          emptyText={loading ? "Loading..." : "No Suppliers found"}
        />
      </Card>

      <Modal
        open={!!editing}
        title={editing?.supplierID ? "Edit Supplier" : "Add Supplier"}
        onClose={() => setEditing(null)}
      >
        {editing && (
          <SupplierForm
            key={editing.supplierID ?? "new"}
            Supplier={editing.supplierID ? editing : null}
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