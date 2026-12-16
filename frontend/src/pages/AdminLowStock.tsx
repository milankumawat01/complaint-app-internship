
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Boxes,
  RefreshCw,
  Search,
  Package,
} from "lucide-react";

import { getLowStockProducts } from "@/services/inventory.service";
import type { Product } from "@/types/inventory.types";
import { useToast } from "@/components/ui/toast";

function getErrorMessage(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error
  ) {
    const response = (error as {
      response?: { data?: { detail?: string } };
    }).response;

    if (response?.data?.detail) {
      return response.data.detail;
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Unable to load low-stock products.";
}

function AdminLowStock() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const { showToast } = useToast();

  const loadLowStock = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const data = await getLowStockProducts();
      setProducts(data);
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadLowStock();
  }, [loadLowStock]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return products;

    return products.filter((product) =>
      `${product.name} ${product.description}`
        .toLowerCase()
        .includes(query),
    );
  }, [products, search]);

  const handleRefresh = () => {
    void loadLowStock(true);
  };

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-100 p-3 text-red-600">
              <AlertTriangle size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Low Stock
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Products that have reached or fallen below minimum stock.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading || refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={17}
            className={refreshing ? "animate-spin" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-red-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Total Low Stock Products
              </p>

              <p className="mt-2 text-3xl font-bold text-red-600">
                {loading ? "—" : products.length}
              </p>
            </div>

            <div className="rounded-xl bg-red-50 p-3 text-red-600">
              <Boxes size={25} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Stock Alert
              </p>

              <p className="mt-2 text-lg font-bold text-gray-900">
                {loading
                  ? "Loading..."
                  : products.length > 0
                    ? "Action Required"
                    : "All Stock Levels OK"}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Based on minimum stock quantity
              </p>
            </div>

            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <AlertTriangle size={25} />
            </div>
          </div>
        </div>
      </div>

      {/* Search and list */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Low Stock Products
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {filteredProducts.length} product(s) found
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <RefreshCw
              size={30}
              className="animate-spin text-blue-600"
            />
            <p className="mt-3 text-sm text-gray-500">
              Loading low-stock products...
            </p>
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <AlertTriangle
              size={36}
              className="mx-auto text-red-500"
            />
            <h3 className="mt-3 font-semibold text-gray-900">
              Unable to load products
            </h3>
            <p className="mt-1 text-sm text-gray-500">{error}</p>

            <button
              type="button"
              onClick={() => void loadLowStock()}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            {products.length === 0 ? (
              <>
                <div className="rounded-full bg-green-50 p-4 text-green-600">
                  <Package size={32} />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-gray-900">
                  No Low Stock Products
                </h3>
                <p className="mt-1 max-w-md text-sm text-gray-500">
                  Great! All products currently have sufficient stock.
                </p>
              </>
            ) : (
              <>
                <Search size={32} className="text-gray-400" />
                <h3 className="mt-3 font-semibold text-gray-900">
                  No matching products
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Try searching with a different product name.
                </p>
              </>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Product</th>
                    <th className="px-6 py-4 font-semibold">Description</th>
                    <th className="px-6 py-4 font-semibold">Current Stock</th>
                    <th className="px-6 py-4 font-semibold">Minimum Stock</th>
                    <th className="px-6 py-4 font-semibold">Unit</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredProducts.map((product) => (
                    <tr key={product.id} className="transition hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-gray-900">
                          {product.name}
                        </p>
                        <p className="text-xs text-gray-400">
                          ID: {product.id}
                        </p>
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {product.description || "—"}
                      </td>

                      <td className="px-6 py-4">
                        <span className="font-bold text-red-600">
                          {product.stock}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-700">
                        {product.min_stock}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {product.unit.short_name}
                      </td>

                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                          <AlertTriangle size={13} />
                          Low Stock
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-3 p-4 md:hidden">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className="rounded-xl border border-gray-200 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {product.name}
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">
                        {product.description || "No description"}
                      </p>
                    </div>

                    <span className="shrink-0 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
                      Low Stock
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2 border-t border-gray-100 pt-4">
                    <div>
                      <p className="text-xs text-gray-500">Current</p>
                      <p className="mt-1 font-bold text-red-600">
                        {product.stock} {product.unit.short_name}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Minimum</p>
                      <p className="mt-1 font-semibold text-gray-900">
                        {product.min_stock} {product.unit.short_name}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Product ID</p>
                      <p className="mt-1 font-semibold text-gray-900">
                        #{product.id}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default AdminLowStock;
