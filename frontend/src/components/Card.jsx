export default function Card({ title, subtitle, action, children }) {
  return (
    <div className="card">
      {(title || action) && (
        <div className="card-header flex-between">
          <div>
            <h4 className="card-title">{title}</h4>
            {subtitle && <p className="card-subtitle">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}