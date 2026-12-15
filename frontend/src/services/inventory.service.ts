
import api from "@/lib/api";
import type {
  LedgerRow,
  Product,
  InventoryDashboardData,
} from "@/types/inventory.types";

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

export type InventoryListResponse = {
  items: Product[];
  total: number;
  page: number;
  page_size: number;
};

export type InventoryListFilters = {
  page?: number;
  page_size?: number;
};

// Get inventory dashboard statistics
export const getInventoryDashboard =
  async (): Promise<InventoryDashboardData> => {
    const response = await api.get("/admin/inventory/dashboard");
    return response.data;
  };

// Get inventory stock list
export const getInventory = async (
  filters: InventoryListFilters = {},
): Promise<InventoryListResponse> => {
  const response = await api.get("/admin/inventory", {
    params: filters,
  });

  return response.data;
};

// Get low-stock products
export const getLowStockProducts = async (): Promise<Product[]> => {
  const response = await api.get("/admin/inventory/low-stock");
  return response.data;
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
