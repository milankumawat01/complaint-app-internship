
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Package,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  ArrowDownToLine,
  ArrowUpFromLine,
  SlidersHorizontal,
  CalendarDays,
  UserRound,
  FileText,
} from "lucide-react";

import {
  getProductById,
  getProductTransactions,
} from "@/services/inventory.service";

import type {
  LedgerRow,
  Product,
} from "@/types/inventory.types";

const PAGE_SIZE = 100;

function getErrorMessage(error: unknown): string {
  const err = error as {
    response?: {
      data?: {
        detail?: string;
      };
    };
    message?: string;
  };

  return (
    err.response?.data?.detail ||
    err.message ||
    "Something went wrong. Please try again."
  );
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function TransactionBadge({ type }: { type: LedgerRow["type"] }) {
  const config = {
    ADD: {
      label: "Stock Added",
      className: "bg-green-100 text-green-700",
      icon: ArrowDownToLine,
    },
    ISSUE: {
      label: "Stock Issued",
      className: "bg-red-100 text-red-700",
      icon: ArrowUpFromLine,
    },
    ADJUST: {
      label: "Stock Adjusted",
      className: "bg-blue-100 text-blue-700",
      icon: SlidersHorizontal,
    },
  };

  const item = config[type];
  const Icon = item.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${item.className}`}
    >
      <Icon size={13} />
      {item.label}
    </span>
  );
}

function AdminProductDetail() {
  const { id } = useParams<{ id: string }>();

  const [product, setProduct] = useState<Product | null>(null);
  const [transactions, setTransactions] = useState<LedgerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
      setError("Invalid product ID.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const productId = Number(id);

      const [productData, transactionData] = await Promise.all([
        getProductById(productId),
        getProductTransactions(productId, {
          page: 1,
          page_size: PAGE_SIZE,
        }),
      ]);

      setProduct(productData);
      setTransactions(transactionData.items || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  if (loading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center">
        <div className="flex items-center gap-3 text-gray-500">
          <RefreshCw className="animate-spin" size={20} />
          Loading product details...
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="space-y-5">
        <Link
          to="/admin/products"
          className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          <ArrowLeft size={17} />
          Back to Products
        </Link>

        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">
          <AlertTriangle className="mb-2" size={24} />
          <p className="font-semibold">Unable to load product</p>
          <p className="mt-1 text-sm">{error || "Product not found."}</p>

          <button
            type="button"
            onClick={() => void loadData()}
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            to="/admin/products"
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            <ArrowLeft size={17} />
            Back to Products
          </Link>

          <h1 className="text-2xl font-bold text-gray-900">
            Product Details
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            View product information and stock transaction history.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadData()}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Product information */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-6 md:flex-row">
          <div className="flex h-36 w-full items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50 md:w-44 md:shrink-0">
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <Package size={48} className="text-gray-300" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-xl font-bold text-gray-900">
                {product.name}
              </h2>

              {product.is_active ? (
                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                  Active
                </span>
              ) : (
                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                  Inactive
                </span>
              )}
            </div>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              {product.description || "No description available."}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-gray-500">Unit</p>
                <p className="mt-1 font-semibold text-gray-900">
                  {product.unit?.name || "-"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Product ID</p>
                <p className="mt-1 font-semibold text-gray-900">
                  #{product.id}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Stock Status</p>
                <div className="mt-1">
                  {product.is_low ? (
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-amber-600">
                      <AlertTriangle size={15} />
                      Low Stock
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-green-600">
                      <CheckCircle2 size={15} />
                      In Stock
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stock summary */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
          <p className="text-sm font-medium text-blue-700">
            Current Stock
          </p>
          <p className="mt-2 text-3xl font-bold text-blue-900">
            {product.stock}
            <span className="ml-2 text-base font-medium">
              {product.unit?.short_name}
            </span>
          </p>
        </div>

        <div className="rounded-xl border border-amber-100 bg-amber-50 p-5">
          <p className="text-sm font-medium text-amber-700">
            Minimum Stock
          </p>
          <p className="mt-2 text-3xl font-bold text-amber-900">
            {product.min_stock}
            <span className="ml-2 text-base font-medium">
              {product.unit?.short_name}
            </span>
          </p>
        </div>
      </section>

      {/* Transaction history */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-gray-200 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Stock Transaction History
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Complete ADD, ISSUE and ADJUST records for this product.
            </p>
          </div>

          <span className="text-sm font-medium text-gray-500">
            {transactions.length} transaction(s)
          </span>
        </div>

        {transactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
            <FileText size={36} className="text-gray-300" />
            <h3 className="mt-3 font-semibold text-gray-800">
              No transactions found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Stock transaction history will appear here.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Date</th>
                    <th className="px-5 py-4 font-semibold">Type</th>
                    <th className="px-5 py-4 font-semibold">Quantity</th>
                    <th className="px-5 py-4 font-semibold">Balance After</th>
                    <th className="px-5 py-4 font-semibold">Handled By</th>
                    <th className="px-5 py-4 font-semibold">Note</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {transactions.map((row) => (
                    <tr key={row.id} className="hover:bg-gray-50">
                      <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                        {formatDate(row.created_at)}
                      </td>

                      <td className="px-5 py-4">
                        <TransactionBadge type={row.type} />
                      </td>

                      <td className="px-5 py-4 font-semibold text-gray-900">
                        {row.quantity > 0 ? "+" : ""}
                        {row.quantity} {product.unit?.short_name}
                      </td>

                      <td className="px-5 py-4 font-semibold text-gray-900">
                        {row.balance_after} {product.unit?.short_name}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {row.admin?.name || row.staff?.name || "-"}
                        <p className="mt-0.5 text-xs text-gray-400">
                          {row.admin ? "Admin" : row.staff ? "Staff" : ""}
                        </p>
                      </td>

                      <td className="max-w-xs px-5 py-4 text-gray-600">
                        {row.note || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile transaction cards */}
            <div className="divide-y divide-gray-100 md:hidden">
              {transactions.map((row) => (
                <div key={row.id} className="space-y-3 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <TransactionBadge type={row.type} />
                    <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                      <CalendarDays size={13} />
                      {formatDate(row.created_at)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 rounded-lg bg-gray-50 p-3">
                    <div>
                      <p className="text-xs text-gray-500">Quantity</p>
                      <p className="mt-1 font-semibold text-gray-900">
                        {row.quantity > 0 ? "+" : ""}
                        {row.quantity} {product.unit?.short_name}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Balance After</p>
                      <p className="mt-1 font-semibold text-gray-900">
                        {row.balance_after} {product.unit?.short_name}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 text-sm text-gray-600">
                    <UserRound size={15} className="mt-0.5 shrink-0" />
                    <span>
                      {row.admin?.name || row.staff?.name || "-"}
                      {row.admin ? " (Admin)" : row.staff ? " (Staff)" : ""}
                    </span>
                  </div>

                  <div className="flex items-start gap-2 text-sm text-gray-500">
                    <FileText size={15} className="mt-0.5 shrink-0" />
                    <span>{row.note || "No note"}</span>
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

export default AdminProductDetail;
