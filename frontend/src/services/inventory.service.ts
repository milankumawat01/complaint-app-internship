
import api from "@/lib/api";
import type {
  LedgerRow,
  Product,
  InventoryDashboardData,
} from "@/types/inventory.types";

// Product transaction pagination filters
export type LedgerFilters = {
  page?: number;
  page_size?: number;
};

// Issued history filters - F46
export type IssuedHistoryFilters = {
  staff_id?: number;
  product_id?: number;
  from?: string;
  to?: string;
  search?: string;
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

export type StockMutationPayload = {
  product_id: number;
  quantity: number;
  note?: string;
};

// Inventory Dashboard
export const getInventoryDashboard =
  async (): Promise<InventoryDashboardData> => {
    const response = await api.get("/admin/inventory/dashboard");
    return response.data;
  };

// Get Inventory Products
export const getInventory = async (
  filters: InventoryListFilters = {},
): Promise<InventoryListResponse> => {
  const response = await api.get("/admin/inventory", {
    params: filters,
  });

  return response.data;
};

// Add Stock
export const addStock = async (
  payload: StockMutationPayload,
): Promise<LedgerRow> => {
  const response = await api.post(
    "/admin/inventory/add-stock",
    payload,
  );

  return response.data;
};

// Adjust Stock
export const adjustStock = async (
  payload: StockMutationPayload & { note: string },
): Promise<LedgerRow> => {
  const response = await api.post(
    "/admin/inventory/adjust",
    payload,
  );

  return response.data;
};

// Get Low Stock Products
export const getLowStockProducts = async (): Promise<Product[]> => {
  const response = await api.get("/admin/inventory/low-stock");
  return response.data;
};

// Get Product By ID
export const getProductById = async (
  id: number,
): Promise<Product> => {
  const response = await api.get(`/admin/products/${id}`);
  return response.data;
};

// Get Product Transactions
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

// Get Issued History - F46
export const getIssuedHistory = async (
  filters: IssuedHistoryFilters = {},
): Promise<LedgerResponse> => {
  const response = await api.get(
    "/admin/inventory/issued-history",
    {
      params: filters,
    },
  );

  return response.data;
};
