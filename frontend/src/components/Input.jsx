// export default function Input({ label, error, ...props }) {
//   return (
//     <div className="field">
//       {label && <label>{label}</label>}
//       <input className={error ? "input input-error" : "input"} {...props} />
//       {error && <span className="field-error">{error}</span>}
//     </div>
//   );
// }
import { useState } from "react";
export default function Input({ label, error, hint, icon, type, ...props }) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="field">
      {label && <label>{label}</label>}
      <div className="input-wrap">
        {icon && <span className="input-icon">{icon}</span>}
        <input
          className={`input ${icon ? "input-with-icon" : ""} ${isPassword ? "input-with-toggle" : ""} ${error ? "input-error" : ""}`}
          type={isPassword && show ? "text" : type}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className="input-toggle"
            onClick={() => setShow((s) => !s)}
            tabIndex={-1}
          >
            {show ? "Hide" : "Show"}
          </button>
        )}
      </div>
      {error ? (
        <span className="field-error">{error}</span>
      ) : (
        hint && <span className="field-hint">{hint}</span>
      )}
    </div>
  );
}