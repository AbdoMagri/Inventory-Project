import { api } from "./client";

export const getCategories = (onlyActive = false) =>
  api.get("/Categories/All", { OnlyActive: onlyActive });
export const addCategory = (c) => api.post("/Categories", c);
export const updateCategory = (id, c) => api.put(`/Categories/${id}`, c);
export const toggleCategory = (id) => api.patch(`/Categories/${id}/ToggleActive`);
