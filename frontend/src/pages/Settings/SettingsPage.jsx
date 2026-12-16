import { useState } from "react";
import { Auth } from "../../context/AuthContext"; // use the name your AuthContext exports
import { updateAccount } from "../../api/accountsApi";
import Card from "../../components/Card";
import Input from "../../components/Input";
import Button from "../../components/Button";
import "./settings.css";

export default function SettingsPage() {
  const { user, updateUser } = Auth();

  const [name, setName] = useState(user.udto.accountName ?? "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null); // { type: "ok" | "bad", text }

  const unchanged = name.trim() === (user.udto.accountName ?? "");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const updated = await updateAccount({ name: name.trim() });
      updateUser({ accountName: updated.name });
      setMessage({ type: "ok", text: "Changes saved." });
    } catch (err) {
      setMessage({ type: "bad", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="eyebrow">Settings</div>
          <h1>Account settings</h1>
          <p className="page-subtitle">Manage your store's details.</p>
        </div>
      </div>

      <div className="settings-wrap">
        <Card title="Store details" subtitle="This name shows in the sidebar for all your users.">
          <form className="settings-form" onSubmit={handleSubmit}>
            <Input
              label="Store name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            {message && (
              <div className={message.type === "ok" ? "form-success" : "login-error"}>
                {message.text}
              </div>
            )}

            <div className="settings-actions">
              <Button type="submit" disabled={saving || unchanged || !name.trim()}>
                {saving ? "Saving..." : "Save changes"}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}