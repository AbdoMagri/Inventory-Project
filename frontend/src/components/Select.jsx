export default function Select({
  label,
  error,
  options = [],
  valueKey = "id",
  labelKey = "name",
  placeholder = "Select...",
  ...props
}) {
  return (
    <div className="field">
      {label && <label>{label}</label>}
      <select className={`input ${error ? "input-error" : ""}`} {...props}>
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o[valueKey]} value={o[valueKey]}>
            {o[labelKey]}
          </option>
        ))}
      </select>
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}