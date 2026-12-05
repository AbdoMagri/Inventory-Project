import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Auth } from "../../context/AuthContext";
import { getPurchases, getPurchase } from "../../api/purchasesApi";
import { money, shortDate } from "../../utils/formatters";
import Card from "../../components/Card";
import Table from "../../components/Table";
import Button from "../../components/Button";
import Input from "../../components/Input";
import Modal from "../../components/Modal";
import "../Products/products.css";
import "./purchases.css";

export default function PurchasesPage() {
  const { user } = Auth();
  const navigate = useNavigate();
  const can = (p) => user.permissions?.includes(p);

  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [details, setDetails] = useState(null);

  useEffect(() => {
    getPurchases()
      .then((list) =>
        setPurchases(list.map((p) => ({ ...p, id: p.purchaseID }))),
      )
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const visible = useMemo(
    () =>
      purchases.filter((p) => {
        const day = p.purchaseDate?.slice(0, 10);
        return (
          p.supplierName?.toLowerCase().includes(search.toLowerCase()) &&
          (!from || day >= from) &&
          (!to || day <= to)
        );
      }),
    [purchases, search, from, to],
  );

  const openDetails = async (row) => {
    try {
      setDetails(await getPurchase(row.id));
    } catch (e) {
      alert(e.message);
    }
  };

  const columns = [
    {
      key: "id",
      title: "#",
      sortable: true,
      render: (r) => <span className="mono">PO-{r.id}</span>,
    },
    {
      key: "purchaseDate",
      title: "Date",
      sortable: true,
      render: (r) => shortDate(r.purchaseDate),
    },
    { key: "supplierName", title: "Supplier", sortable: true },
    { key: "userName", title: "Created by" },
    {
      key: "total",
      title: "Total",
      sortable: true,
      render: (r) => <strong>{money(r.total)}</strong>,
    },
  ];

  const lineColumns = [
    {
      key: "productName",
      title: "Product",
      render: (r) => (
        <div>
          <strong>{r.productName}</strong>
          <div className="mono">{r.sku}</div>
        </div>
      ),
    },
    { key: "quantity", title: "Qty" },
    { key: "unitCost", title: "Unit cost", render: (r) => money(r.unitCost) },
    {
      key: "lineTotal",
      title: "Total",
      render: (r) => money(r.quantity * r.unitCost),
    },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="eyebrow">Workspace / Purchases</div>
          <h1>Purchases</h1>
          <p className="page-subtitle">Stock you bought from suppliers.</p>
        </div>
        {can("MakePurchase") && (
          <Button icon="+" onClick={() => navigate("/purchases/new")}>
            New purchase
          </Button>
        )}
      </div>

      <Card title="All purchases" subtitle={`${purchases.length} total`}>
        <div className="filters">
          <Input
            icon="🔍"
            placeholder="Search supplier..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Input
            label="From"
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
          <Input
            label="To"
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>

        {error && (
          <div className="login-error" style={{ margin: 16 }}>
            {error}
          </div>
        )}

        <Table
          columns={columns}
          data={visible}
          onRowClick={openDetails}
          emptyText={loading ? "Loading..." : "No purchases found"}
        />
      </Card>

      <Modal
        open={!!details}
        size="lg"
        title={details ? `Purchase PO-${details.purchaseID}` : ""}
        subtitle={
          details
            ? `${details.supplierName} · ${shortDate(details.purchaseDate)}`
            : ""
        }
        onClose={() => setDetails(null)}
      >
        {details && (
          <>
            <Table
              columns={lineColumns}
              data={(details.items ?? []).map((l, i) => ({ ...l, id: i }))}
            />
            <div className="purchase-total">
              Total: <strong>{money(details.total)}</strong>
            </div>
            {details.note && (
              <p className="muted" style={{ marginTop: 8 }}>
                Note: {details.note}
              </p>
            )}
          </>
        )}
      </Modal>
    </div>
  );
}
