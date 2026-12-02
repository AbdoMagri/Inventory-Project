import { api } from "./client";

export const getSuppliers = () => api.get("/Suppliers");
export const getSupplierById = (id) => api.get(`/Suppliers/${id}`);
export const addSupplier = (c) => api.post("/Suppliers", c);
export const updateSupplier = (id, c) => api.put(`/Suppliers/${id}`, c);
export const deactivateSupplier = (id) => api.patch(`/Suppliers/${id}`);