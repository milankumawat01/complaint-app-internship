
import api from "@/lib/api";
import type { Product } from "@/types/inventory.types";

export type ProductFormData = {
  name: string;
  description: string;
  unit_id: number;
  min_stock: number;
};

export type ProductFilters = {
  search?: string;
  is_active?: boolean;
  low_stock?: boolean;
  page?: number;
  page_size?: number;
};

export type ProductsResponse = {
  items: Product[];
  total: number;
  page: number;
  page_size: number;
};

export const getProducts = async (
  filters: ProductFilters = {},
): Promise<ProductsResponse> => {
  const response = await api.get("/admin/products", {
    params: filters,
  });

  return response.data;
};

export const createProduct = async (
  data: ProductFormData,
): Promise<Product> => {
  const response = await api.post("/admin/products", data);
  return response.data;
};

export const updateProduct = async (
  id: number,
  data: ProductFormData,
): Promise<Product> => {
  const response = await api.patch(`/admin/products/${id}`, data);
  return response.data;
};

export const deleteProduct = async (id: number): Promise<void> => {
  await api.delete(`/admin/products/${id}`);
};

export const uploadProductImage = async (
  id: number,
  file: File,
): Promise<Product> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post(
    `/admin/products/${id}/image`,
    formData,
  );

  return response.data;
};
