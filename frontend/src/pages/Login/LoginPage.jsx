import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Auth } from "../../context/AuthContext";
import { login, createAccount } from "../../api/authApi";
import Input from "../../components/Input";
import Button from "../../components/Button";
import "./login.css";


const emptyForm = {
  accountName: "",
  fullName: "",
  username: "",
  password: "",
  confirmPassword: "",
};



export default function LoginPage() {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { signIn } = Auth();
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const switchMode = (m) => {
    setMode(m);
    setError("");
    setForm(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    
    if (mode === "register") {
      if (form.password.length < 8 || form.password.length > 20)
      {
        setError("Password Length must be between 8 and 20");
        return;
      }
      if ( form.password !== form.confirmPassword) {
        setError("Passwords do not match");
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === "register") {
        await createAccount({
          accountName: form.accountName,
          username: form.username,
          password: form.password,
        });
      }
      let data ;
      try{
        data = await login(form.username, form.password);}
        catch {
throw new Error("Can't reach the server. Check your connection and try again.");
        }
signIn(data);
navigate("/");
console.log( "data:" , data)
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        {/* <h2>Inventory System</h2>

        <div className="login-tabs">
          <button
            type="button"
            className={mode === "login" ? "tab active" : "tab"}
            onClick={() => switchMode("login")}
          >
            Login
          </button>
          <button
            type="button"
            className={mode === "register" ? "tab active" : "tab"}
            onClick={() => switchMode("register")}
          >
            Create account
          </button>
        </div> */}
<div className="login-brand">
  <span className="login-logo">▣</span>
  <span className="login-brand-name">Inventory</span>
</div>

<div className="login-head" key={mode}>
  <h2>{mode === "login" ? "Welcome back" : "Create your account"}</h2>
  <p>
    {mode === "login"
      ? "Sign in to manage your stock and orders."
      : "Set up your store and start tracking inventory."}
  </p>
</div>

<div className="login-tabs" data-mode={mode}>
  <span className="tab-indicator" />
  <button
    type="button"
    className={mode === "login" ? "tab active" : "tab"}
    onClick={() => switchMode("login")}
  >
    Login
  </button>
  <button
    type="button"
    className={mode === "register" ? "tab active" : "tab"}
    onClick={() => switchMode("register")}
  >
    Create account
  </button>
</div>

        <form onSubmit={handleSubmit}>
          {mode === "register" && (
            <>
              <Input
                label="Account / Store name"
                name="accountName"
                value={form.accountName}
                onChange={handleChange}
                required
              />
            </>
          )}

          <Input
            label="Username"
            name="username"
            value={form.username}
            onChange={handleChange}
            required
          />
          <Input
            label="Password"
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            required
          />

          {mode === "register" && (
            <Input
              label="Confirm password"
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              required
            />
          )}

          {error && <p className="login-error">{error}</p>}

          <Button type="submit" disabled={loading} style={{ width: "100%" }}>
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Login"
              : "Create account"}
          </Button>
        </form>
      </div>
    </div>
  );
}