
import api from "@/lib/api";
import type { LedgerRow, Product } from "@/types/inventory.types";

export type LedgerFilters = {
  page?: number;
  page_size?: number;
};

export type LedgerResponse = {
  items: LedgerRow[];
  total: number;
  page: number;
  page_size: number;
};

export const getProductById = async (
  id: number,
): Promise<Product> => {
  const response = await api.get(`/admin/products/${id}`);
  return response.data;
};

export const getProductTransactions = async (
  productId: number,
  filters: LedgerFilters = {},
): Promise<LedgerResponse> => {
  const response = await api.get(
    `/admin/inventory/${productId}/transactions`,
    {
      params: filters,
    },
  );

  return response.data;
};
