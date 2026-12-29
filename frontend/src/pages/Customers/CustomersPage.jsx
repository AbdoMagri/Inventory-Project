import { useEffect, useMemo, useState } from "react";
import {
  getCustomers,
  addCustomer,
  updateCustomer,
  toggleCustomer,
} from "../../api/customersApi";
import Card from "../../components/Card";
import Table from "../../components/Table";
import Button from "../../components/Button";
import Input from "../../components/Input";
import Modal from "../../components/Modal";
import ConfirmDialog from "../../components/ConfirmDialog";
import CustomerForm from "./CustomerForm";
import Badge from "antd/es/badge/Badge";
import "../Products/products.css";

export default function CustomersPage() {
  const [Customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");

  const [editing, setEditing] = useState(null); // Customer | {} (new) | null
  const [toggling, setToggling] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    getCustomers()
      .then((list) =>
        setCustomers(list.map((c) => ({ ...c, id: c.customerID }))),
      )
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  const tabs = [
    { key: "all", label: "All customers" },
    { key: "active", label: "Active" },
    { key: "inactive", label: "Inactive" },
  ];

  const matchTab = (c, tab) =>
    tab === "all" || (tab === "active" ? c.isActive : !c.isActive);

  useEffect(() => load(), []);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return Customers.filter(
      (u) => matchTab(u, tab) && (!q || u.userName.toLowerCase().includes(q)),
    );
  }, [Customers, tab, search]);

  const handleSave = async (data) => {
    setSaving(true);
    try {
      if (editing.customerID) await updateCustomer(editing.customerID, data);
      else await addCustomer(data);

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
      await toggleCustomer(toggling.customerID);
      setToggling(null);
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const columns = [
    {
      key: "name",
      title: "Customer",
      sortable: true,
      render: (r) => <strong>{r.name}</strong>,
    },
    { key: "phone", title: "Phone", render: (r) => r.phone || "—" },
    {
      key: "isActive",
      title: "Status",
      render: (r) => (
        <Badge type={r.isActive ? "ok" : "bad"}>
          {r.isActive ? "Active" : "Inactive"}
        </Badge>
      ),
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
          <div className="eyebrow">Manage / Customers</div>
          <h1>Customers</h1>
          <p className="page-subtitle">
            Group your products so they're easier to find.
          </p>
        </div>
        <Button icon="+" onClick={() => setEditing({})}>
          Add Customer
        </Button>
      </div>

      <Card title="All Customers" subtitle={`${Customers.length} total`}>
        <div className="toolbar">
          <div className="tabs">
            {tabs.map((t) => (
              <button
                key={t.key}
                className={tab === t.key ? "tab-link active" : "tab-link"}
                onClick={() => setTab(t.key)}
              >
                {t.label}{" "}
                <span className="tab-count">
                  {Customers.filter((c) => matchTab(c, t.key)).length}
                </span>
              </button>
            ))}
          </div>
          <div />
          <div className="toolbar-search">
            <Input
              icon="🔍"
              placeholder="Search Customers..."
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
          emptyText={loading ? "Loading..." : "No Customers found"}
        />
      </Card>

      <Modal
        open={!!editing}
        title={editing?.customerID ? "Edit Customer" : "Add Customer"}
        onClose={() => setEditing(null)}
      >
        {editing && (
          <CustomerForm
            key={editing.customerID ?? "new"}
            Customer={editing.customerID ? editing : null}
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
