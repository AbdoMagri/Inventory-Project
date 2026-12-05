import { api } from "./client";

export const getSales = () => api.get("/Sales/All");
export const getSale = (id) => api.get(`/Sales/${id}`);
export const createSale = (data) => api.post("/Sales", data);