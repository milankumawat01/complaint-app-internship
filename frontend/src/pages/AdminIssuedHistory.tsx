
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ClipboardClock,
  Filter,
  RefreshCw,
  Search,
  X,
  Package,
  UserRound,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
} from "lucide-react";

import {
  getInventory,
  getIssuedHistory,
  type IssuedHistoryFilters,
} from "@/services/inventory.service";
import { getStaff } from "@/services/staff.service";
import type { LedgerRow, Product } from "@/types/inventory.types";
import type { Staff } from "@/services/staff.service";

import { fetchAllPages, exportToExcel } from "@/lib/excel-export";

const PAGE_SIZE = 10;
const EXPORT_PAGE_SIZE = 100;

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getErrorMessage(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error
  ) {
    const response = (error as {
      response?: { data?: { detail?: string; message?: string } };
    }).response;

    return (
      response?.data?.detail ||
      response?.data?.message ||
      "Unable to load issued history."
    );
  }

  return "Unable to load issued history. Please try again.";
}

export default function AdminIssuedHistory() {
  const [records, setRecords] = useState<LedgerRow[]>([]);
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const [staffId, setStaffId] = useState("");
  const [productId, setProductId] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [search, setSearch] = useState("");

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const productMap = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products],
  );

  // Build filters used by both table and Excel export.
  const buildFilters = useCallback(
    (currentPage: number, pageSize: number): IssuedHistoryFilters => {
      const filters: IssuedHistoryFilters = {
        page: currentPage,
        page_size: pageSize,
      };

      if (staffId) filters.staff_id = Number(staffId);
      if (productId) filters.product_id = Number(productId);
      if (fromDate) filters.from = fromDate;
      if (toDate) filters.to = toDate;
      if (search.trim()) filters.search = search.trim();

      return filters;
    },
    [staffId, productId, fromDate, toDate, search],
  );

  const loadOptions = useCallback(async () => {
    setOptionsLoading(true);

    try {
      const [staffResponse, productResponse] = await Promise.all([
        getStaff({ status: "ACTIVE", page: 1, page_size: 100 }),
        getInventory({ page: 1, page_size: 100 }),
      ]);

      setStaffList(staffResponse.items);
      setProducts(productResponse.items);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setOptionsLoading(false);
    }
  }, []);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const filters = buildFilters(page, PAGE_SIZE);
      const response = await getIssuedHistory(filters);

      setRecords(response.items);
      setTotal(response.total);
    } catch (err) {
      setRecords([]);
      setTotal(0);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, buildFilters]);

  useEffect(() => {
    void loadOptions();
  }, [loadOptions]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  // Export all records matching current filters.
  const handleExport = async () => {
    setExporting(true);
    setError("");

    try {
      const allRecords = await fetchAllPages(
        async (currentPage, pageSize) => {
          const response = await getIssuedHistory(
            buildFilters(currentPage, pageSize),
          );

          return {
            items: response.items,
            total: response.total,
          };
        },
        EXPORT_PAGE_SIZE,
      );

      const excelRows = allRecords.map((record) => {
        const product = productMap.get(record.product.id);

        return {
          "Record ID": record.id,
          "Date & Time": formatDate(record.created_at),
          "Product ID": record.product.id,
          "Product Name": record.product.name,
          "Staff ID": record.staff?.id ?? "-",
          "Staff Name": record.staff?.name ?? "Staff not recorded",
          "Issued Quantity": Math.abs(record.quantity),
          Unit: product?.unit.short_name ?? "",
          "Issued By": record.admin?.name ?? "-",
          "Balance After": record.balance_after,
          "Note": record.note || "-",
        };
      });

      exportToExcel(
        excelRows,
        `issued-history-${new Date().toISOString().slice(0, 10)}.xlsx`,
        "Issued History",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to export issued history. Please try again.",
      );
    } finally {
      setExporting(false);
    }
  };

  const resetFilters = () => {
    setStaffId("");
    setProductId("");
    setFromDate("");
    setToDate("");
    setSearch("");
    setPage(1);
  };

  const hasFilters =
    Boolean(staffId) ||
    Boolean(productId) ||
    Boolean(fromDate) ||
    Boolean(toDate) ||
    Boolean(search);

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
              <ClipboardClock size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Issued History
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Track inventory products issued to staff.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleExport()}
            disabled={exporting || loading || total === 0}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FileSpreadsheet size={17} />
            {exporting ? "Exporting..." : "Export Excel"}
          </button>

          <button
            type="button"
            onClick={() => void loadHistory()}
            disabled={loading || exporting}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Issued Records
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {total}
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Package size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Staff in Filter List
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {staffList.length}
              </p>
            </div>
            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <UserRound size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Filter size={19} className="text-slate-600" />
            <h2 className="font-semibold text-slate-900">
              Filter Issued Records
            </h2>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              <X size={15} />
              Clear filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Staff
            </label>
            <select
              value={staffId}
              onChange={(event) => {
                setStaffId(event.target.value);
                setPage(1);
              }}
              disabled={optionsLoading}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">All Staff</option>
              {staffList.map((staff) => (
                <option key={staff.id} value={staff.id}>
                  {staff.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Product
            </label>
            <select
              value={productId}
              onChange={(event) => {
                setProductId(event.target.value);
                setPage(1);
              }}
              disabled={optionsLoading}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">All Products</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Search
            </label>
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search product, staff, note..."
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              From Date
            </label>
            <div className="relative">
              <CalendarDays
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="date"
                value={fromDate}
                max={toDate || undefined}
                onChange={(event) => {
                  setFromDate(event.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              To Date
            </label>
            <div className="relative">
              <CalendarDays
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="date"
                value={toDate}
                min={fromDate || undefined}
                onChange={(event) => {
                  setToDate(event.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="font-semibold text-slate-900">
              Issued Records
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {total} record{total === 1 ? "" : "s"} found
            </p>
          </div>
        </div>

        {error && (
          <div className="m-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => void loadHistory()}
              className="mt-2 font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Date &amp; Time</th>
                <th className="px-5 py-4 font-semibold">Product</th>
                <th className="px-5 py-4 font-semibold">Staff</th>
                <th className="px-5 py-4 font-semibold">Issued Qty</th>
                <th className="px-5 py-4 font-semibold">Issued By</th>
                <th className="px-5 py-4 font-semibold">Balance After</th>
                <th className="px-5 py-4 font-semibold">Note</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-14 text-center text-slate-500"
                  >
                    <RefreshCw
                      size={22}
                      className="mx-auto mb-3 animate-spin"
                    />
                    Loading issued history...
                  </td>
                </tr>
              ) : error ? null : records.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center">
                    <Package
                      size={34}
                      className="mx-auto mb-3 text-slate-300"
                    />
                    <p className="font-semibold text-slate-700">
                      No issued records found
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Try changing or clearing your filters.
                    </p>
                  </td>
                </tr>
              ) : (
                records.map((record) => {
                  const product = productMap.get(record.product.id);

                  return (
                    <tr
                      key={record.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {formatDate(record.created_at)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-900">
                          {record.product.name}
                        </div>
                        <div className="mt-1 text-xs text-slate-400">
                          ID: {record.product.id}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="font-medium text-slate-800">
                          {record.staff?.name || "Staff not recorded"}
                        </span>
                        {record.staff && (
                          <div className="mt-1 text-xs text-slate-400">
                            ID: {record.staff.id}
                          </div>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <span className="font-bold text-blue-700">
                          {Math.abs(record.quantity)}{" "}
                          {product?.unit.short_name ?? ""}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-slate-700">
                        {record.admin?.name || "-"}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-700">
                        {record.balance_after}{" "}
                        {product?.unit.short_name ?? ""}
                      </td>

                      <td className="max-w-[220px] px-5 py-4 text-slate-500">
                        <span className="line-clamp-2">
                          {record.note || "-"}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">
            Showing{" "}
            {total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}
            {" - "}
            {Math.min(page * PAGE_SIZE, total)} of {total}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page <= 1 || loading}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <span className="px-2 text-sm text-slate-600">
              Page {page} of {totalPages}
            </span>

            <button
              type="button"
              onClick={() =>
                setPage((current) => Math.min(totalPages, current + 1))
              }
              disabled={page >= totalPages || loading}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
