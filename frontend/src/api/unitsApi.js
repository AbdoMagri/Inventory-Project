import { api } from "./client";

export const getUnits = (onlyActive = false) =>
  api.get("/Units/All", {
    params: { OnlyActive: onlyActive }
  });
export const getUnitById = (id) => api.get(`/Units/${id}`);
export const addUnit = (c) => api.post("/Units", c);
export const updateUnit = (id, c) => api.put(`/Units/${id}`, c);
export const toggleUnit = (id) => api.patch(`/Units/${id}/ToggleActive`);