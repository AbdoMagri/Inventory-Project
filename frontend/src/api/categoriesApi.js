import { api } from "./client";

export const getCategories = () => api.get("/Categories/All");
export const addCategory = (c) => api.post("/Categories", c);
export const updateCategory = (id, c) => api.put(`/Categories/${id}`, c);
export const deactivateCategory = (id) => api.patch(`/Categories/${id}`);
