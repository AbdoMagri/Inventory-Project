import { api } from "./client";

export const getStockMovements = () => api.get("/StockMovements/All");
export const adjustStock = (p) => api.post("/StockMovements/Adjust", p);
