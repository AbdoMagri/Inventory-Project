import { useNavigate } from "react-router-dom";
import Button from "../../components/Button";
import "./forbidden.css";

export default function ForbiddenPage() {
  const navigate = useNavigate();

  return (
    <div className="page">
      <div className="forbidden">
        <div className="forbidden-code">403</div>
        <h1>Access denied</h1>
        <p className="page-subtitle">
          You don't have permission to view this page. If you think this is a
          mistake, ask your account admin.
        </p>
        <Button onClick={() => navigate("/dashboard")}>Back to overview</Button>
      </div>
    </div>
  );
}