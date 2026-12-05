import { api } from "./client";

export const getStockLog = () => api.get("/StockMovements/All");
export const adjustStock = (p) => api.post("/StockMovements/Adjust", p);
