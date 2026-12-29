import { api } from "./client";

export const getProducts = (onlyActive = false) =>
  api.get("/Products/All", {
    params: { OnlyActive: onlyActive }
  });
// export const getAvailableProducts = () => api.get("/Products/AvailableToSale");
export const addProduct = (p) => api.post("/Products/AddProduct", p);
export const updateProduct = (id, p) => api.put(`/Products/${id}`, p);
export const toggleProduct = (id) => api.patch(`/Products/${id}/ToggleActive`);