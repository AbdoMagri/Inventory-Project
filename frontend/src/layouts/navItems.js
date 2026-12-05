export const navSections = [
  {
    label: "Workspace",
    items: [
      { to: "/dashboard", label: "Overview", icon: "▦" },
      { to: "/products", label: "Inventory", icon: "▣", permission: "ManageProducts" },
      { to: "/sales", label: "Sales", icon: "↗", permission: ["MakeSale", "ViewAllSales"] },
      { to: "/purchases", label: "Purchases", icon: "↙", permission: ["MakePurchase", "ViewPurchases"] },
      { to: "/stock-log", label: "Stock log", icon: "≡", permission: "ViewStockLog" },
    ],
  },
  {
    label: "Manage",
    items: [
      { to: "/categories", label: "Categories", icon: "☰", permission: "ManageCategories" },
      { to: "/units", label: "Units", icon: "☰", permission: "ManageProducts" },
      { to: "/suppliers", label: "Suppliers", icon: "⛟", permission: "ManageSuppliers" },
      { to: "/customers", label: "Customers", icon: "☻", permission: "ManageCustomers" },
      { to: "/users", label: "Users", icon: "☺", permission: "ManageUsers" },
    ],
  },
];