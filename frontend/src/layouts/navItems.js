// export const navSections = [
//   {
//     label: "Workspace",
//     items: [
//       { to: "/dashboard", label: "Overview", icon: "▦" },
//       { to: "/products", label: "Inventory", icon: "▣" },
//       { to: "/sales", label: "Sales", icon: "↗" },
//       { to: "/purchases", label: "Purchases", icon: "↙" },
//     ],
//   },
//   {
//     label: "Manage",
//     items: [
//       { to: "/categories", label: "Categories", icon: "☰" },
//       { to: "/suppliers", label: "Suppliers", icon: "⛟" },
//       { to: "/users", label: "Users", icon: "☺" }, // add permission: "ManageUsers" later
//     ],
//   },
// ];
export const navSections = [
  {
    label: "Workspace",
    items: [
      { to: "/dashboard", label: "Overview", icon: "▦" }, // everyone
      { to: "/products", label: "Inventory", icon: "▣", permission: "ManageProducts" },
      { to: "/sales", label: "Sales", icon: "↗", permission: "ViewAllSales" },
      { to: "/purchases", label: "Purchases", icon: "↙", permission: "ViewPurchases" },
    ],
  },
  {
    label: "Manage",
    items: [
      { to: "/categories", label: "Categories", icon: "☰", permission: "ManageCategories" },
      { to: "/suppliers", label: "Suppliers", icon: "⛟", permission: "ManageSuppliers" },
      { to: "/users", label: "Users", icon: "☺", permission: "ManageUsers" },
    ],
  },
];