import { api } from "./client";

export const getUsers = () => api.get("/Users/All");
export const addUser = (u) => api.post("/Users", u);
export const updateUser = (id, u) => api.put(`/Users/${id}`, u);
export const toggleUser = (id) => api.patch(`/Users/${id}/toggle`);
export const ChangePassword = (id, u) =>
  api.patch(`/Users/${id}`, u);