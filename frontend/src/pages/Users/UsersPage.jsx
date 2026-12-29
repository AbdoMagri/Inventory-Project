import { useEffect, useMemo, useState } from "react";
import { Auth } from "../../context/AuthContext"; // use the name your AuthContext exports
import { getUsers, addUser, updateUser, toggleUser, ChangePassword } from "../../api/usersApi";
import Card from "../../components/Card";
import Table from "../../components/Table";
import Button from "../../components/Button";
import Input from "../../components/Input";
import Modal from "../../components/Modal";
import Badge from "../../components/Badge";
import ConfirmDialog from "../../components/ConfirmDialog";
import UserForm from "./UserForm";
import ChangePasswordForm from "./ChangePasswordForm";
import "../Products/products.css";
import "./users.css";

const tabs = [
  { key: "all", label: "All users" },
  { key: "active", label: "Active" },
  { key: "inactive", label: "Inactive" },
];

export default function UsersPage() {
  const { user: me } = Auth();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");

  const [editing, setEditing] = useState(null);     // user | {} (new) | null
  const [toggling, setToggling] = useState(null);
  const [changing, setChanging] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    getUsers()
      .then((list) => setUsers(list.map((u) => ({ ...u, id: u.id }))))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() =>{ load}, []);

  const matchTab = (u, t) => t === "all" || (t === "active" ? u.isActive : !u.isActive);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter(
      (u) =>
        matchTab(u, tab) &&
        (!q || u.userName.toLowerCase().includes(q))
    );
  }, [users, tab, search]);

  const run = async (action, after) => {
    setSaving(true);
    try {
      await action();
      after();
      load();
    } catch (e) {
      alert(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSave = (data) =>
    run(
      () => (editing.id ? updateUser(editing.id, data) : addUser(data)),
      () => setEditing(null)
    );

  const handleToggle = () =>
    run(() => toggleUser(toggling.id), () => setToggling(null));

  const handleChangePassword = (u) =>
    run(() => ChangePassword(changing.id, u), () => setChanging(null));

  const isMe = (u) => u.id === me.udto.id; // check the id field name on your saved user

  const columns = [
    {
      key: "fullName",
      title: "User",
      sortable: true,
      render: (r) => (
        <div>
          <strong>{r.userName}{isMe(r) && <span className="muted"> (you)</span>}</strong>
        </div>
      ),
    },
    { key: "roleName", title: "Role", sortable: true, render: (r) => <span className="role-chip">{r.roleName}</span> },
    {
      key: "isActive",
      title: "Status",
      render: (r) => <Badge type={r.isActive ? "ok" : "bad"}>{r.isActive ? "Active" : "Inactive"}</Badge>,
    },
    {
      key: "actions",
      title: "",
      render: (r) => (
        <div className="row-actions">
          <Button size="sm" variant="outline" onClick={() => setEditing(r)}>Edit</Button>
          <Button size="sm" variant="outline" onClick={() => setChanging(r)}>Change password</Button>
          {!isMe(r) && (
            <Button size="sm" variant="outline" onClick={() => setToggling(r)}>
              {r.isActive ? "Deactivate" : "Activate"}
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="eyebrow">Manage / Users</div>
          <h1>Users</h1>
          <p className="page-subtitle">People who can sign in to this account.</p>
        </div>
        <Button icon="+" onClick={() => setEditing({})}>Add user</Button>
      </div>

      <Card title="All users" subtitle={`${users.length} total`}>
        <div className="toolbar">
          <div className="tabs">
            {tabs.map((t) => (
              <button
                key={t.key}
                className={tab === t.key ? "tab-link active" : "tab-link"}
                onClick={() => setTab(t.key)}
              >
                {t.label} <span className="tab-count">{users.filter((u) => matchTab(u, t.key)).length}</span>
              </button>
            ))}
          </div>
          <div className="toolbar-search">
            <Input icon="🔍" placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>

        {error && <div className="login-error" style={{ margin: 16 }}>{error}</div>}

        <Table columns={columns} data={visible} emptyText={loading ? "Loading..." : "No users found"} />
      </Card>

      <Modal open={!!editing} title={editing?.id ? "Edit user" : "Add user"} onClose={() => setEditing(null)}>
        {editing && (
          <UserForm
            key={editing.id ?? "new"}
            user={editing.id ? editing : null}
            onSubmit={handleSave}
            onCancel={() => setEditing(null)}
            saving={saving}
          />
        )}
      </Modal>

      <Modal
        open={!!changing}
        title="Change password"
        subtitle=""
        onClose={() => setChanging(null)}
      >
        {changing && (
          <ChangePasswordForm
            key={changing.id}
            onSubmit={handleChangePassword}
            onCancel={() => setChanging(null)}
            saving={saving}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={!!toggling}
        title={toggling?.isActive ? "Deactivate user" : "Activate user"}
        message={
          toggling?.isActive
            ? `Deactivate "${toggling?.userName}"? They will be signed out and won't be able to log in.`
            : `Activate "${toggling?.userName}" again?`
        }
        confirmText={toggling?.isActive ? "Deactivate" : "Activate"}
        confirmVariant={toggling?.isActive ? "danger" : "primary"}
        loading={saving}
        onConfirm={handleToggle}
        onCancel={() => setToggling(null)}
      />
    </div>
  );
}