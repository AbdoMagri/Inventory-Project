import Badge from "./Badge";

export default function StockStatus({ qty, low = 10 }) {
  if (qty === 0) return <Badge type="bad">Out of stock</Badge>;
  if (qty <= low) return <Badge type="warn">Low stock</Badge>;
  return <Badge type="ok">In stock</Badge>;
}