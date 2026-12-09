import { api } from "./client";

export const getUsers = () => api.get("/Users/All");
export const addUser = (u) => api.post("/Users", u);
export const updateUser = (id, u) => api.put(`/Users/${id}`, u);
export const toggleUser = (id) => api.put(`/Users/${id}/toggle`);
export const resetPassword = (id, newPassword) =>
  api.put(`/Users/${id}/password`, { newPassword });