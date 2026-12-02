import { api } from "./client";

export const getUnits = () => api.get("/Units/All");
export const getUnitById = (id) => api.get(`/Units/${id}`);
export const addUnit = (c) => api.post("/Units", c);
export const updateUnit = (id, c) => api.put(`/Units/${id}`, c);
export const deactivateUnit = (id) => api.patch(`/Units/${id}`);