import { api } from "./client";

export const updateAccount = (data) => api.put(`/Accounts`, data);