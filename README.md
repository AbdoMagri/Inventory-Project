# Inventory Management System

A multi-user inventory, sales and purchasing system for small shops. Each store gets its own private account, and its team signs in with role-based access: admins, managers, cashiers and storekeepers each see and do only what they are allowed to.

Built with an **ASP.NET Core Web API + SQL Server** backend (layered architecture, stored procedures, JWT with refresh tokens) and a **React** front end.

**Live demo:** Coming soon

---

## Features

### Inventory

- Products with SKU, category, unit, cost and selling price, and a per-product minimum stock level.
- Stock status at a glance: in stock, low stock and out of stock, with a stock-level bar.
- Products, customers and suppliers are never deleted: they are activated or deactivated, so history stays intact.
- Manual stock adjustments (positive or negative) with a required note.
- Categories and units managed from the UI.

### Sales and purchases

- Record sales (to a customer or walk-in) that reduce stock automatically.
- Record purchases from suppliers that increase stock, with a cost per line.
- Browse past sales and purchases with date and name filters, and open any transaction to see its line items.

### Stock log

- Every stock movement (purchase, sale or adjustment) is recorded with the user, quantity change and note.
- Filter by product, movement type and date range.

### Dashboard

- Today's and this month's sales and profit, active products, low-stock count and stock value.
- Sales for the last 7 days, top-selling products and recent sales.
- Cashiers see only their own sales, and cost and profit figures are hidden from roles without access.

### Users and security

- Four roles with fine-grained permissions.
- User management: create users, assign roles, activate or deactivate accounts, and reset passwords.
- JWT access tokens with refresh tokens and automatic silent refresh.
- A 403 Forbidden page for routes your role cannot access.
- Public landing page for visitors.

## Roles and permissions

| Permission        | Admin | Manager | Cashier | Storekeeper |
| ----------------- | :---: | :-----: | :-----: | :---------: |
| ManageUsers       |   ✓   |         |         |             |
| EditAccount       |   ✓   |         |         |             |
| ManageProducts    |   ✓   |    ✓    |         |      ✓      |
| ManageCategories  |   ✓   |    ✓    |         |      ✓      |
| ManageSuppliers   |   ✓   |    ✓    |         |      ✓      |
| ManageCustomers   |   ✓   |    ✓    |    ✓    |             |
| MakeSale          |   ✓   |    ✓    |    ✓    |             |
| MakePurchase      |   ✓   |    ✓    |         |      ✓      |
| AdjustStock       |   ✓   |    ✓    |         |      ✓      |
| ViewAllSales      |   ✓   |    ✓    |         |             |
| ViewPurchases     |   ✓   |    ✓    |         |      ✓      |
| ViewStockLog      |   ✓   |    ✓    |         |      ✓      |
| ViewCostAndProfit |   ✓   |    ✓    |         |             |

Permissions are enforced on the **server**. The frontend also hides navigation items and blocks unauthorized routes, but this is only for convenience.

## Tech stack

| Layer          | Technology                                          |
| -------------- | --------------------------------------------------- |
| Database       | SQL Server, stored procedures                       |
| Data access    | ADO.NET (C#), layered DAL                           |
| Business layer | C# classes with Find, Save and GetAll patterns      |
| API            | ASP.NET Core Web API, Swagger                       |
| Authentication | JWT access tokens, refresh tokens, hashed passwords |
| Frontend       | React (Vite), React Router                          |
| Styling        | Plain CSS, CSS variables, reusable components       |

## Architecture

```text
React (Vite)
   │
   │ Fetch + Bearer token (automatic refresh)
   ▼
ASP.NET Core Web API
   │  Permission checks, account taken from JWT
   ▼
Business layer
   │  Validation and business rules
   ▼
Data access layer
   │  ADO.NET, stored procedures
   ▼
SQL Server
      Transactions for sales, purchases and stock changes
```

### Key design decisions

- **One account = one store.** All users of a store share the account, and every query is scoped by the `AccountID` taken from the JWT, never from the request body.
- **Transactions for stock.** Making a sale or purchase, or adjusting stock, runs in a single transaction that updates the quantity and writes the stock-log row, so the log and actual stock cannot drift apart.
- **Deactivate, don't delete.** Records referenced by sales and purchases are kept. An `IsActive` flag controls whether they can be used.
- **Server-side permissions.** The API rejects requests the user's role is not allowed to make with `403 Forbidden`, regardless of what the UI displays.
- **Token refresh.** The client refreshes the access token shortly before it expires and retries once after a `401`. Concurrent requests share a single refresh call.

## Project structure

```text
InventoryManagementSystem/
│
├── APILayer/              # ASP.NET Core Web API
│   ├── Authorization/
│   ├── Controllers/
│   ├── DTOs/
│   ├── Models/
│   └── InventoryAPI.csproj
│
├── backend/
│   ├── Buisness/          # Business layer
│   ├── DataAccess/        # Data access layer
│   ├── backend/           # Backend project
│   └── backend.slnx
│
├── frontend/              # React + Vite
│
├── .gitignore
└── README.md
```

## Getting started

### Prerequisites

- .NET 10 SDK
- SQL Server (Express or LocalDB)
- Node.js 18 or newer
- npm

### 1. Database

1. Create a database named `InventoryDB`.
2. Run the SQL scripts in your database scripts folder in the correct order:
   - Tables
   - Stored procedures
   - Optional seed script (if available)

### 2. Backend API

1. Configure your SQL Server connection string and JWT signing key using .NET User Secrets or environment variables.
2. Make sure your connection string points to the `InventoryDB` database.
3. Configure CORS to allow your frontend origin (`http://localhost:5173` by default).

Run the API:

```bash
dotnet restore APILayer/InventoryAPI.csproj

dotnet run --project APILayer/InventoryAPI.csproj
```

The API URL and port are displayed in the terminal.

Swagger UI is available at:

```text
https://localhost:<port>/swagger
```

Replace `<port>` with the actual port printed when the API starts.

**Important:** Never commit database credentials or JWT signing keys to Git.

### 3. Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Configure the API base URL in:

```text
frontend/src/api/client.js
```

Set `BASE_URL` to your API address, for example:

```javascript
const BASE_URL = "https://localhost:7073/api";
```

Open the frontend:

```text
http://localhost:5173
```

## Roadmap

- [ ] Server-side pagination, search and filters for products, sales and stock log.
- [ ] Client-side caching and background refetching with TanStack Query.
- [ ] Product and store-logo image uploads.
- [ ] Rate limiting for login and registration.
- [ ] Toast notifications and loading skeletons.
- [ ] Automated tests.

## Author

**Abderraouf**

- GitHub: [@AbdoMagri](https://github.com/AbdoMagri)
- Repository: [Inventory Management System](https://github.com/AbdoMagri)
