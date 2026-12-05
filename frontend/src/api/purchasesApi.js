import { api } from "./client";

export const getPurchases = () => api.get("/Purchases/All");
export const getPurchase = (id) => api.get(`/Purchases/${id}`);
export const createPurchase = (data) => api.post("/Purchases", data);