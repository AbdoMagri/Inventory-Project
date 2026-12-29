import { api } from "./client";

export const getCustomers = (onlyActive = false) =>
  api.get("/Customers/All",{
    params: { OnlyActive: onlyActive }
  });
export const getCustomerById = (id) => api.get(`/Customers/${id}`);
export const addCustomer = (c) => api.post("/Customers", c);
export const updateCustomer = (id, c) => api.put(`/Customers/${id}`, c);
export const toggleCustomer = (id) => api.patch(`/Customers/${id}/ToggleActive`);