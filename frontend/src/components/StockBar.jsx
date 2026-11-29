export default function StockBar({ qty, max = 200, low = 10 }) {
  const type = qty === 0 ? "bad" : qty <= low ? "warn" : "ok";
  const pct = Math.min(100, (qty / max) * 100);

  return (
    <div className="stockbar">
      <div className="stockbar-track">
        <div className={`stockbar-fill ${type}`} style={{ width: `${pct}%` }} />
      </div>
      <span>{qty}</span>
    </div>
  );
}