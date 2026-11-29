import { api } from "./client";

export const getUnits = () => api.get("/Units");