export default function Badge({ type = "ok", children }) {
  return <span className={`badge badge-${type}`}>{children}</span>;
}