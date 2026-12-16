
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  ClipboardList,
  CalendarDays,
  Package,
  UserRound,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

import {
  getAdminMaterialRequests,
  type AdminMaterialRequest,
} from "@/services/material-requests.service";

type StatusFilter =
  | "ALL"
  | "PENDING"
  | "ACCEPTED"
  | "REJECTED"
  | "ISSUED"
  | "CANCELLED";

const PAGE_SIZE = 10;

const statusOptions: { label: string; value: StatusFilter }[] = [
  { label: "All Requests", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "Accepted", value: "ACCEPTED" },
  { label: "Rejected", value: "REJECTED" },
  { label: "Issued", value: "ISSUED" },
  { label: "Cancelled", value: "CANCELLED" },
];

const statusStyles: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  ACCEPTED: "bg-blue-100 text-blue-700",
  REJECTED: "bg-red-100 text-red-700",
  ISSUED: "bg-green-100 text-green-700",
  CANCELLED: "bg-slate-100 text-slate-600",
};

const formatDate = (value: string) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (value: string) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function AdminMaterialRequests() {
  const [requests, setRequests] = useState<AdminMaterialRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);

  const loadRequests = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await getAdminMaterialRequests();
      setRequests(response.items ?? []);
    } catch (err) {
      console.error("Failed to load material requests:", err);
      setError("Unable to load material requests. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void loadRequests();
  }, []);

  const counts = useMemo(() => {
    return {
      ALL: requests.length,
      PENDING: requests.filter((item) => item.status === "PENDING").length,
      ACCEPTED: requests.filter((item) => item.status === "ACCEPTED").length,
      REJECTED: requests.filter((item) => item.status === "REJECTED").length,
      ISSUED: requests.filter((item) => item.status === "ISSUED").length,
      CANCELLED: requests.filter((item) => item.status === "CANCELLED").length,
    };
  }, [requests]);

  const filteredRequests = useMemo(() => {
    const query = search.trim().toLowerCase();

    return requests.filter((item) => {
      const matchesStatus =
        statusFilter === "ALL" || item.status === statusFilter;

      const searchableText = [
        item.id,
        item.staff?.name,
        item.product?.name,
        item.admin?.name,
        item.reject_reason,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !query || searchableText.includes(query);

      const requestDate = item.created_at
        ? new Date(item.created_at).toISOString().slice(0, 10)
        : "";

      const matchesFrom = !fromDate || requestDate >= fromDate;
      const matchesTo = !toDate || requestDate <= toDate;

      return (
        matchesStatus &&
        matchesSearch &&
        matchesFrom &&
        matchesTo
      );
    });
  }, [requests, statusFilter, search, fromDate, toDate]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRequests.length / PAGE_SIZE),
  );

  const currentPage = Math.min(page, totalPages);

  const paginatedRequests = filteredRequests.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const clearFilters = () => {
    setSearch("");
    setFromDate("");
    setToDate("");
    setStatusFilter("ALL");
    setPage(1);
  };

  const hasFilters =
    search !== "" ||
    fromDate !== "" ||
    toDate !== "" ||
    statusFilter !== "ALL";

  return (
    <div className="w-full max-w-none space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
              <ClipboardList size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Material Requests
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                View and filter material requests submitted by staff.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void loadRequests(true)}
          disabled={loading || refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Status Summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {statusOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => {
              setStatusFilter(option.value);
              setPage(1);
            }}
            className={`rounded-xl border p-4 text-left transition ${
              statusFilter === option.value
                ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100"
                : "border-slate-200 bg-white hover:border-blue-300"
            }`}
          >
            <p className="text-xs font-medium text-slate-500">
              {option.label}
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {counts[option.value]}
            </p>
          </button>
        ))}
      </div>

      {/* Filters */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold text-slate-800">
            Search & Filters
          </h2>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              <X size={15} />
              Clear filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Search requests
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
                placeholder="Request ID, staff, product..."
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              From date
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
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              To date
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
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Request Table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="font-semibold text-slate-900">
              Request List
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Showing {filteredRequests.length} matching request(s)
            </p>
          </div>

          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            {statusFilter === "ALL" ? "All statuses" : statusFilter.replace("_", " ")}
          </span>
        </div>

        {error && (
          <div className="m-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void loadRequests()}
              className="font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-slate-500">
            <RefreshCw size={25} className="animate-spin text-blue-600" />
            <p className="text-sm">Loading material requests...</p>
          </div>
        ) : !error && paginatedRequests.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
            <div className="rounded-full bg-slate-100 p-4 text-slate-400">
              <ClipboardList size={30} />
            </div>
            <h3 className="mt-4 font-semibold text-slate-800">
              No material requests found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Try changing the status or clearing your filters.
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 text-sm font-semibold text-blue-600 hover:underline"
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : !error ? (
          <>
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Request</th>
                    <th className="px-5 py-4 font-semibold">Staff</th>
                    <th className="px-5 py-4 font-semibold">Product</th>
                    <th className="px-5 py-4 font-semibold">Requested</th>
                    <th className="px-5 py-4 font-semibold">Issued</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 font-semibold">Admin</th>
                    <th className="px-5 py-4 font-semibold">Request Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {paginatedRequests.map((item) => (
                    <tr
                      key={item.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 font-semibold text-slate-800">
                        #{item.id}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <UserRound size={17} className="text-slate-400" />
                          <span className="font-medium text-slate-700">
                            {item.staff?.name || "—"}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <Package size={17} className="text-slate-400" />
                          <span className="font-medium text-slate-700">
                            {item.product?.name || "—"}
                          </span>
                        </div>
                        {item.reject_reason && (
                          <p className="mt-1 max-w-48 text-xs text-red-600">
                            Reason: {item.reject_reason}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4 font-medium text-slate-700">
                        {item.requested_qty} {item.product?.unit_short || ""}
                      </td>

                      <td className="px-5 py-4 text-slate-700">
                        {item.issued_qty ?? "—"}
                        {item.issued_qty !== null &&
                          ` ${item.product?.unit_short || ""}`}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            statusStyles[item.status] ||
                            "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {item.status.replace("_", " ")}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {item.admin?.name || "—"}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        <span className="block font-medium">
                          {formatDate(item.created_at)}
                        </span>
                        <span className="mt-1 block text-xs text-slate-400">
                          {formatDateTime(item.created_at)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-4">
              <p className="text-sm text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-700">
                  {(currentPage - 1) * PAGE_SIZE + 1}
                </span>
                {" "}to{" "}
                <span className="font-semibold text-slate-700">
                  {Math.min(currentPage * PAGE_SIZE, filteredRequests.length)}
                </span>
                {" "}of{" "}
                <span className="font-semibold text-slate-700">
                  {filteredRequests.length}
                </span>
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setPage((value) => Math.max(1, value - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <span className="px-2 text-sm font-medium text-slate-600">
                  {currentPage} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() =>
                    setPage((value) => Math.min(totalPages, value + 1))
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        ) : null}
      </section>
    </div>
  );
}

export default AdminMaterialRequests;
