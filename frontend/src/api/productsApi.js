import { api } from "./client";

export const getProducts = () => api.get("/Products/All");
export const addProduct = (p) => api.post("/Products/AddProduct", p);
export const updateProduct = (id, p) => api.put(`/Products/${id}`, p);
export const toggleProduct = (id) => api.patch(`/Products/${id}/ToggleActive`);