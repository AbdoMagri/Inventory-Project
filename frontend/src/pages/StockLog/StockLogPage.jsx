import { useEffect, useMemo, useState } from "react";
import { getStockLog } from "../../api/stockMovementsApi";
import { shortDateTime } from "../../utils/formatters";
import Card from "../../components/Card";
import Table from "../../components/Table";
import Input from "../../components/Input";
import Select from "../../components/Select";
import Badge from "../../components/Badge";
import "./stocklog.css";

export default function StockLogPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  useEffect(() => {
    getStockLog()
      .then((list) =>
        setLogs(
          list
            .map((l, i) => ({ ...l, id: l.logID ?? i }))
            .sort((a, b) => new Date(b.movementDate) - new Date(a.movementDate))
        )
      )
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    console.log(logs);
  },[logs]);

  const typeOptions = useMemo(
    () => [...new Set(logs.map((l) => l.movementType))].map((t) => ({ id: t, name: t })),
    [logs]
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((l) => {
      const day = l.movementDate?.slice(0, 10);
      return (
        (!q ||
          l.productName?.toLowerCase().includes(q) ||
          l.sku?.toLowerCase().includes(q)) &&
        (!type || l.movementType === type) &&
        (!from || day >= from) &&
        (!to || day <= to)
      );
    });
  }, [logs, search, type, from, to]);

  const columns = [
    { key: "createdAt", title: "Date", sortable: true, render: (r) => shortDateTime(r.movementDate) },
    {
      key: "productName",
      title: "Product",
      sortable: true,
      render: (r) => (
        <div>
          <strong>{r.productName}</strong>
          <div className="mono">{r.sku}</div>
        </div>
      ),
    },
    {
      key: "movementType",
      title: "Type",
      render: (r) => (
        <Badge type={r.qty > 0 ? "ok" : "bad"}>{r.movementType}</Badge>
      ),
    },
    {
      key: "quantityChange",
      title: "Change",
      sortable: true,
      render: (r) => (
        <strong className={r.qty > 0 ? "change-pos" : "change-neg"}>
          {r.qty > 0 ? `+${r.qty}` : r.qty}
        </strong>
      ),
    },
    { key: "userName", title: "By" },
    {
      key: "note",
      title: "Note",
      render: (r) => <span className="muted">{r.note || "—"}</span>,
    },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="eyebrow">Workspace / Stock log</div>
          <h1>Stock log</h1>
          <p className="page-subtitle">Every movement of your stock, newest first.</p>
        </div>
      </div>

      <Card title="Movements" subtitle={`${visible.length} of ${logs.length} shown`}>
        <div className="log-filters">
          <Input
            icon="🔍"
            placeholder="Search product or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select
            value={type}
            onChange={(e) => setType(e.target.value)}
            options={typeOptions}
            placeholder="All types"
          />
          <Input label="From" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          <Input label="To" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>

        {error && <div className="login-error" style={{ margin: 16 }}>{error}</div>}

        <Table
          columns={columns}
          data={visible}
          emptyText={loading ? "Loading..." : "No movements found"}
        />
      </Card>
    </div>
  );
}