
import { useCallback, useEffect, useState } from "react";
import {
  Package,
  AlertTriangle,
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCw,
  TrendingUp,
  Boxes,
} from "lucide-react";

import {
  getInventoryDashboard,
  getLowStockProducts,
} from "@/services/inventory.service";

import type {
  InventoryDashboardData,
  Product,
} from "@/types/inventory.types";

import { useToast } from "@/components/ui/toast";

const statusConfig = [
  {
    key: "PENDING",
    label: "Pending",
    color: "bg-amber-500",
    text: "text-amber-700",
    light: "bg-amber-50",
    icon: Clock,
  },
  {
    key: "ACCEPTED",
    label: "Accepted",
    color: "bg-blue-500",
    text: "text-blue-700",
    light: "bg-blue-50",
    icon: CheckCircle2,
  },
  {
    key: "ISSUED",
    label: "Issued",
    color: "bg-emerald-500",
    text: "text-emerald-700",
    light: "bg-emerald-50",
    icon: Package,
  },
  {
    key: "REJECTED",
    label: "Rejected",
    color: "bg-red-500",
    text: "text-red-700",
    light: "bg-red-50",
    icon: XCircle,
  },
] as const;

function InventoryDashboard() {
  const [dashboard, setDashboard] =
    useState<InventoryDashboardData | null>(null);

  const [lowStockProducts, setLowStockProducts] =
    useState<Product[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const { showToast } = useToast();

  const loadDashboard = useCallback(
    async (showPageLoader = true): Promise<boolean> => {
      try {
        if (showPageLoader) {
          setLoading(true);
        }

        setError("");

        const [dashboardData, lowStockData] = await Promise.all([
          getInventoryDashboard(),
          getLowStockProducts(),
        ]);

        setDashboard(dashboardData);
        setLowStockProducts(lowStockData);

        return true;
      } catch (err) {
        console.error("Failed to load inventory dashboard:", err);

        setError(
          "Unable to refresh inventory dashboard. Please try again.",
        );

        return false;
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [],
  );

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleRefresh = async () => {
    if (refreshing) return;

    setRefreshing(true);

    const success = await loadDashboard(false);

    if (success) {
      showToast("Inventory dashboard refreshed.", "success");
    } else {
      showToast("Failed to refresh inventory dashboard.", "error");
    }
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
            Loading inventory dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
        <AlertTriangle className="mx-auto text-red-500" size={32} />

        <p className="mt-3 font-medium text-red-700">
          {error || "Dashboard data unavailable."}
        </p>

        <button
          type="button"
          onClick={() => void loadDashboard()}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  const totalRequests = Object.values(dashboard.requests).reduce(
    (total, count) => total + count,
    0,
  );

  const statCards = [
    {
      title: "Total Products",
      value: dashboard.products,
      description: "Products registered in inventory",
      icon: Package,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Low Stock Products",
      value: dashboard.low_stock,
      description: "Products requiring restocking",
      icon: AlertTriangle,
      color: "text-red-600",
      bg: "bg-red-50",
    },
    {
      title: "Total Requests",
      value: totalRequests,
      description: "All inventory requests",
      icon: Boxes,
      color: "text-violet-600",
      bg: "bg-violet-50",
    },
    {
      title: "Issued Requests",
      value: dashboard.requests.ISSUED,
      description: "Requests successfully issued",
      icon: TrendingUp,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
  ];

  return (
    <div className="w-full max-w-none space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Inventory Dashboard
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Monitor products, stock levels and inventory requests.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Refresh Error */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>

          <button
            type="button"
            onClick={() => void handleRefresh()}
            disabled={refreshing}
            className="shrink-0 font-semibold underline disabled:opacity-50"
          >
            Retry
          </button>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {card.title}
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-gray-900">
                    {card.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${card.bg}`}>
                  <Icon className={card.color} size={25} />
                </div>
              </div>

              <p className="mt-3 text-xs text-gray-500">
                {card.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Request Status */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-900">
              Inventory Request Status
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Breakdown of inventory requests by status.
            </p>
          </div>

          <div className="space-y-5">
            {statusConfig.map((status) => {
              const Icon = status.icon;
              const count = dashboard.requests[status.key];

              const percentage =
                totalRequests > 0
                  ? (count / totalRequests) * 100
                  : 0;

              return (
                <div key={status.key}>
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon className={status.text} size={18} />

                      <span className="text-sm font-medium text-gray-700">
                        {status.label}
                      </span>
                    </div>

                    <span className="text-sm font-bold text-gray-900">
                      {count} ({percentage.toFixed(0)}%)
                    </span>
                  </div>

                  <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${status.color}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex items-center justify-between border-t pt-4">
            <span className="text-sm font-medium text-gray-500">
              Total Requests
            </span>

            <span className="text-xl font-bold text-gray-900">
              {totalRequests}
            </span>
          </div>
        </section>

        {/* Low Stock Products */}
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Low Stock Products
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Products that need restocking.
              </p>
            </div>

            <span className="rounded-full bg-red-50 px-3 py-1 text-sm font-semibold text-red-600">
              {lowStockProducts.length} Products
            </span>
          </div>

          {lowStockProducts.length === 0 ? (
            <div className="flex min-h-48 flex-col items-center justify-center text-center">
              <CheckCircle2 className="text-emerald-500" size={36} />

              <p className="mt-3 font-medium text-gray-700">
                All products have sufficient stock.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {lowStockProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-gray-100 p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-gray-800">
                      {product.name}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Minimum stock: {product.min_stock}{" "}
                      {product.unit?.short_name}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="font-bold text-red-600">
                      {product.stock} {product.unit?.short_name}
                    </p>

                    <span className="text-xs text-red-500">
                      Low Stock
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default InventoryDashboard;
