import { useEffect, useMemo, useState } from "react";
import {
  getUnits,
  addUnit,
  updateUnit,
  toggleUnit,
} from "../../api/unitsApi";
import Card from "../../components/Card";
import Table from "../../components/Table";
import Button from "../../components/Button";
import Input from "../../components/Input";
import Modal from "../../components/Modal";
import ConfirmDialog from "../../components/ConfirmDialog";
import UnitForm from "./UnitForm";
import "../Products/products.css";

export default function UnitsPage() {
  const [Units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [editing, setEditing] = useState(null);   // Unit | {} (new) | null
  const [toggling, setToggling] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    getUnits()
      .then((list) => setUnits(list.map((c) => ({ ...c, id: c.UnitID }))))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => load(), []);

  const visible = useMemo(
    () => Units.filter((c) => c.name.toLowerCase().includes(search.toLowerCase())),
    [Units, search]
  );

  const handleSave = async (data) => {
    setSaving(true);
    try {
      if (editing.unitID) await updateUnit(editing.unitID, data);
      else await addUnit(data);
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
      await toggleUnit(toggling.unitID);
      setToggling(null);
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const columns = [
    { key: "name", title: "Unit", sortable: true, render: (r) => <strong>{r.name}</strong> },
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
          <div className="eyebrow">Manage / Units</div>
          <h1>Units</h1>
          <p className="page-subtitle">Group your products so they're easier to find.</p>
        </div>
        <Button icon="+" onClick={() => setEditing({})}>Add Unit</Button>
      </div>

      <Card title="All Units" subtitle={`${Units.length} total`}>
        <div className="toolbar">
          <div />
          <div className="toolbar-search">
            <Input
              icon="🔍"
              placeholder="Search Units..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {error && <div className="login-error" style={{ margin: 16 }}>{error}</div>}

        <Table
          columns={columns}
          data={visible}
          emptyText={loading ? "Loading..." : "No Units found"}
        />
      </Card>

      <Modal
        open={!!editing}
        title={editing?.unitID ? "Edit Unit" : "Add Unit"}
        onClose={() => setEditing(null)}
      >
        {editing && (
          <UnitForm
            key={editing.unitID ?? "new"}
            Unit={editing.unitID ? editing : null}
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