import { api } from "./client";

export const getProducts = () => api.get("/Products");
export const addProduct = (p) => api.post("/Products", p);
export const updateProduct = (id, p) => api.put(`/Products/${id}`, p);
export const deleteProduct = (id) => api.delete(`/Products/${id}`);