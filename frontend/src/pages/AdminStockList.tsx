
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Package,
  Search,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Boxes,
  Warehouse,
} from "lucide-react";

import { getInventory } from "@/services/inventory.service";
import type { Product } from "@/types/inventory.types";

import { useToast } from "@/components/ui/toast";

const PAGE_SIZE = 100;

type StockFilter = "ALL" | "IN_STOCK" | "LOW_STOCK";

function AdminStockList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<StockFilter>("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [total, setTotal] = useState(0);

  const { showToast } = useToast();

  const loadInventory = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getInventory({
        page: 1,
        page_size: PAGE_SIZE,
      });

      setProducts(response.items);
      setTotal(response.total);
    } catch (err) {
      console.error("Failed to load stock list:", err);
      setError("Unable to load stock list. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadInventory();
  }, [loadInventory]);

  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(normalizedSearch) ||
        product.description?.toLowerCase().includes(normalizedSearch);

      const matchesFilter =
        filter === "ALL" ||
        (filter === "LOW_STOCK" && product.is_low) ||
        (filter === "IN_STOCK" && !product.is_low);

      return matchesSearch && matchesFilter;
    });
  }, [products, search, filter]);

  const lowStockCount = products.filter(
    (product) => product.is_low,
  ).length;

  const inStockCount = products.length - lowStockCount;

  const handleRefresh = async () => {
    await loadInventory();
    showToast("Stock list refreshed successfully.", "success");
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <RefreshCw
            className="mx-auto animate-spin text-blue-600"
            size={32}
          />
          <p className="mt-3 text-sm text-gray-500">
            Loading stock list...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
        <AlertTriangle
          className="mx-auto text-red-500"
          size={32}
        />
        <p className="mt-3 font-medium text-red-700">{error}</p>
        <button
          onClick={loadInventory}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Stock List
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            View product stock quantities and identify products that need restocking.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Total Products
              </p>
              <h2 className="mt-2 text-3xl font-bold text-gray-900">
                {total}
              </h2>
            </div>
            <div className="rounded-xl bg-blue-50 p-3">
              <Package className="text-blue-600" size={25} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                In Stock
              </p>
              <h2 className="mt-2 text-3xl font-bold text-emerald-600">
                {inStockCount}
              </h2>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3">
              <CheckCircle2 className="text-emerald-600" size={25} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Low Stock
              </p>
              <h2 className="mt-2 text-3xl font-bold text-red-600">
                {lowStockCount}
              </h2>
            </div>
            <div className="rounded-xl bg-red-50 p-3">
              <AlertTriangle className="text-red-600" size={25} />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { value: "ALL", label: "All Products" },
                { value: "IN_STOCK", label: "In Stock" },
                { value: "LOW_STOCK", label: "Low Stock" },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                onClick={() => setFilter(option.value)}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  filter === option.value
                    ? "bg-blue-600 text-white"
                    : "border border-gray-300 bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Stock Table */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-gray-900">
              Inventory Stock
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Showing {filteredProducts.length} of {products.length} loaded products
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Warehouse size={17} />
            Stock Overview
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <Boxes className="text-gray-300" size={42} />
            <h3 className="mt-3 font-semibold text-gray-700">
              No products found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Try changing your search or stock filter.
            </p>
            {(search || filter !== "ALL") && (
              <button
                onClick={() => {
                  setSearch("");
                  setFilter("ALL");
                }}
                className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Product</th>
                    <th className="px-5 py-4 font-semibold">Unit</th>
                    <th className="px-5 py-4 text-right font-semibold">
                      Current Stock
                    </th>
                    <th className="px-5 py-4 text-right font-semibold">
                      Minimum Stock
                    </th>
                    <th className="px-5 py-4 text-center font-semibold">
                      Stock Status
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredProducts.map((product) => (
                    <tr
                      key={product.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50">
                            <Package
                              size={20}
                              className="text-blue-600"
                            />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">
                              {product.name}
                            </p>
                            <p className="mt-1 max-w-xs truncate text-xs text-gray-500">
                              {product.description || "No description"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {product.unit?.name || "-"}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <span
                          className={`font-bold ${
                            product.is_low
                              ? "text-red-600"
                              : "text-gray-900"
                          }`}
                        >
                          {product.stock} {product.unit?.short_name}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right text-sm text-gray-600">
                        {product.min_stock} {product.unit?.short_name}
                      </td>

                      <td className="px-5 py-4 text-center">
                        {product.is_low ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700">
                            <AlertTriangle size={14} />
                            Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 size={14} />
                            In Stock
                          </span>
                        )}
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
                  className="rounded-lg border border-gray-200 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="rounded-lg bg-blue-50 p-2.5">
                        <Package
                          size={20}
                          className="text-blue-600"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-gray-900">
                          {product.name}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {product.unit?.name || "-"}
                        </p>
                      </div>
                    </div>

                    {product.is_low ? (
                      <span className="shrink-0 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
                        Low Stock
                      </span>
                    ) : (
                      <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                        In Stock
                      </span>
                    )}
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 border-t pt-3">
                    <div>
                      <p className="text-xs text-gray-500">
                        Current Stock
                      </p>
                      <p
                        className={`mt-1 font-bold ${
                          product.is_low
                            ? "text-red-600"
                            : "text-gray-900"
                        }`}
                      >
                        {product.stock} {product.unit?.short_name}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">
                        Minimum Stock
                      </p>
                      <p className="mt-1 font-semibold text-gray-800">
                        {product.min_stock} {product.unit?.short_name}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default AdminStockList;
