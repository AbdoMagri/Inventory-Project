import { api } from "./client";

export const getSuppliers = (onlyActive = false) =>
  api.get("/Suppliers/All", {
    params: { OnlyActive: onlyActive }
  });
export const getSupplierById = (id) => api.get(`/Suppliers/${id}`);
export const addSupplier = (c) => api.post("/Suppliers", c);
export const updateSupplier = (id, c) => api.put(`/Suppliers/${id}`, c);
export const toggleSupplier = (id) => api.patch(`/Suppliers/${id}/ToggleActive`);