import { api } from "./client";

export const getCustomers = () => api.get("/Customers");
export const getCustomerById = (id) => api.get(`/Customers/${id}`);
export const addCustomer = (c) => api.post("/Customers", c);
export const updateCustomer = (id, c) => api.put(`/Customers/${id}`, c);
export const deactivateCustomer = (id) => api.patch(`/Customers/${id}`);