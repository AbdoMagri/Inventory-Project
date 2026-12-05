import { useEffect, useState } from "react";
import { Auth } from "../../context/AuthContext"; // use the name your AuthContext exports
import { getDashboard } from "../../api/dashboardApi";
import { money, shortDateTime } from "../../utils/formatters";
import Card from "../../components/Card";
import Table from "../../components/Table";
import StatCard from "../../components/StatCard";
import "./dashboard.css";

export default function DashboardPage() {
  const { user } = Auth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const sawAll = user.permissions?.includes("ViewAllSales");

  useEffect(() => {
    getDashboard().then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="page"><div className="login-error">{error}</div></div>;
  if (!data) return <div className="page muted">Loading...</div>;

  const { summary: s, salesByDay, topProducts, recentSales } = data;
  const hasProfit = s.todayProfit != null;
  const max = Math.max(...salesByDay.map((d) => d.totalSales), 1);
  const scopeNote = sawAll ? "" : " (your sales only)";

  const topColumns = [
    { key: "name", title: "Product", render: (r) => <strong>{r.ProductName}</strong> },
    { key: "qtySold", title: "Sold" },
    { key: "revenue", title: "Revenue", render: (r) => money(r.revenue) },
    ...(hasProfit ? [{ key: "profit", title: "Profit", render: (r) => money(r.profit) }] : []),
  ];

  const recentColumns = [
    { key: "saleID", title: "#", render: (r) => <span className="mono">SL-{r.saleID}</span> },
    { key: "customerName", title: "Customer" },
    { key: "userName", title: "By" },
    { key: "saleDate", title: "Date", render: (r) => shortDateTime(r.saleDate) },
    { key: "total", title: "Total", render: (r) => <strong>{money(r.total)}</strong> },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="eyebrow">Workspace / Overview</div>
          <h1>Overview</h1>
          <p className="page-subtitle">Welcome back, {user.fullName}.</p>
        </div>
      </div>

      <Card>
        <div className="stat-grid">
          <StatCard
            label={`Today's sales${scopeNote}`}
            value={money(s.todaySales)}
            note={hasProfit ? `Profit ${money(s.todayProfit)}` : " "}
            icon="↗"
          />
          <StatCard
            label={`This month${scopeNote}`}
            value={money(s.monthSales)}
            note={hasProfit ? `Profit ${money(s.monthProfit)}` : " "}
            icon="▦"
          />
          <StatCard
            label="Active products"
            value={s.productsCount}
            note={`${s.lowStockCount} low on stock`}
            icon="▣"
          />
          {s.stockValue != null && (
            <StatCard label="Stock value" value={money(s.stockValue)} note="At cost price" icon="∿" />
          )}
        </div>
      </Card>

      <div className="dash-grid">
        <Card title="Sales" subtitle="Last 7 days">
          <div className="legend">
            <span><i className="dot sales" /> Sales</span>
            {hasProfit && <span><i className="dot profit" /> Profit</span>}
          </div>
          <div className="bars">
            {salesByDay.map((d) => (
              <div key={d.saleDay} className="bar-col" title={money(d.totalSales)}>
                <div className="bar-track">
                  <div className="bar-fill sales" style={{ height: `${(d.totalSales / max) * 100}%` }} />
                  {hasProfit && (
                    <div className="bar-fill profit" style={{ height: `${(Math.max(d.profit, 0) / max) * 100}%` }} />
                  )}
                </div>
                <span className="bar-label">
                  {new Date(d.saleDay).toLocaleDateString(undefined, { weekday: "short" })}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Top products" subtitle="Last 30 days">
          <Table
            columns={topColumns}
            data={topProducts.map((p) => ({ ...p, id: p.productID }))}
            emptyText="No sales yet"
          />
        </Card>
      </div>

      <div style={{ height: 16 }} />

      <Card title="Recent sales">
        <Table
          columns={recentColumns}
          data={recentSales.map((r) => ({ ...r, id: r.saleID }))}
          emptyText="No sales yet"
        />
      </Card>
    </div>
  );
}