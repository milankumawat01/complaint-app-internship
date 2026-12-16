
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  ClipboardList,
  CalendarDays,
  Package,
  UserRound,
  ChevronLeft,
  ChevronRight,
  Check,
  XCircle,
  PackageCheck,
  X,
  LoaderCircle,
} from "lucide-react";

import {
  getAdminMaterialRequests,
  acceptMaterialRequest,
  rejectMaterialRequest,
  issueMaterialRequest,
  getMaterialRequestRejectReasons,
  type AdminMaterialRequest,
  type RejectReasonOption,
} from "@/services/material-requests.service";

const PAGE_SIZE = 10;

type StatusFilter =
  | "ALL"
  | "PENDING"
  | "ACCEPTED"
  | "REJECTED"
  | "ISSUED"
  | "CANCELLED";

type ActionModal = "reject" | "issue" | null;

const STATUS_TABS: StatusFilter[] = [
  "ALL",
  "PENDING",
  "ACCEPTED",
  "REJECTED",
  "ISSUED",
  "CANCELLED",
];

const getErrorMessage = (error: unknown, fallback: string) => {
  const axiosError = error as {
    response?: {
      data?: {
        detail?: string;
        message?: string;
      };
    };
    message?: string;
  };

  return (
    axiosError.response?.data?.detail ||
    axiosError.response?.data?.message ||
    axiosError.message ||
    fallback
  );
};


const formatDateTime = (date: string) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return date;

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getStatusClasses = (status: AdminMaterialRequest["status"]) => {
  switch (status) {
    case "PENDING":
      return "bg-yellow-100 text-yellow-800";
    case "ACCEPTED":
      return "bg-blue-100 text-blue-800";
    case "REJECTED":
      return "bg-red-100 text-red-800";
    case "ISSUED":
      return "bg-green-100 text-green-800";
    case "CANCELLED":
      return "bg-gray-100 text-gray-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

export default function AdminMaterialRequests() {
  const [requests, setRequests] = useState<AdminMaterialRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);

  // Action states
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const [selectedRequest, setSelectedRequest] =
    useState<AdminMaterialRequest | null>(null);

  const [actionModal, setActionModal] = useState<ActionModal>(null);

  const [rejectReasons, setRejectReasons] = useState<RejectReasonOption[]>([]);
  const [selectedReasonId, setSelectedReasonId] = useState("");
  const [customReason, setCustomReason] = useState("");

  const [issuedQuantity, setIssuedQuantity] = useState("");
  const [modalLoading, setModalLoading] = useState(false);

  const loadRequests = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      }

      setError("");

      const response = await getAdminMaterialRequests();

      setRequests(response.items || []);
    } catch (err) {
      setError(
        getErrorMessage(err, "Failed to load material requests."),
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadRequests(false);
  };

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const matchesStatus =
        statusFilter === "ALL" || request.status === statusFilter;

      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        !searchText ||
        String(request.id).includes(searchText) ||
        request.staff?.name?.toLowerCase().includes(searchText) ||
        request.product?.name?.toLowerCase().includes(searchText) ||
        request.admin?.name?.toLowerCase().includes(searchText) ||
        request.status.toLowerCase().includes(searchText) ||
        request.reject_reason?.toLowerCase().includes(searchText);

      const requestDate = request.created_at?.slice(0, 10) || "";

      const matchesFromDate = !fromDate || requestDate >= fromDate;
      const matchesToDate = !toDate || requestDate <= toDate;

      return (
        matchesStatus &&
        matchesSearch &&
        matchesFromDate &&
        matchesToDate
      );
    });
  }, [requests, statusFilter, search, fromDate, toDate]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRequests.length / PAGE_SIZE),
  );

  const paginatedRequests = filteredRequests.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  useEffect(() => {
    setPage(1);
  }, [statusFilter, search, fromDate, toDate]);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const clearFilters = () => {
    setSearch("");
    setFromDate("");
    setToDate("");
    setStatusFilter("ALL");
    setPage(1);
  };

  // ACCEPT REQUEST
  const handleAccept = async (request: AdminMaterialRequest) => {
    const confirmed = window.confirm(
      `Are you sure you want to accept material request #${request.id}?`,
    );

    if (!confirmed) return;

    try {
      setActionLoading(request.id);
      setActionError("");
      setSuccessMessage("");

      await acceptMaterialRequest(request.id);

      setSuccessMessage(
        `Material request #${request.id} accepted successfully.`,
      );

      await loadRequests(false);
    } catch (err) {
      setActionError(
        getErrorMessage(err, "Failed to accept material request."),
      );
    } finally {
      setActionLoading(null);
    }
  };

  // OPEN REJECT MODAL
  const openRejectModal = async (request: AdminMaterialRequest) => {
    setSelectedRequest(request);
    setActionModal("reject");
    setSelectedReasonId("");
    setCustomReason("");
    setActionError("");
    setSuccessMessage("");

    try {
      setModalLoading(true);

      const reasons = await getMaterialRequestRejectReasons();

      setRejectReasons(reasons || []);
    } catch (err) {
      setActionError(
        getErrorMessage(err, "Failed to load rejection reasons."),
      );
    } finally {
      setModalLoading(false);
    }
  };

  // OPEN ISSUE MODAL
  const openIssueModal = (request: AdminMaterialRequest) => {
    setSelectedRequest(request);
    setActionModal("issue");
    setIssuedQuantity(String(request.requested_qty));
    setActionError("");
    setSuccessMessage("");
  };

  // CLOSE MODAL
  const closeActionModal = () => {
    if (modalLoading) return;

    setActionModal(null);
    setSelectedRequest(null);
    setSelectedReasonId("");
    setCustomReason("");
    setIssuedQuantity("");
    setActionError("");
  };

  // REJECT REQUEST
  const handleReject = async () => {
    if (!selectedRequest) return;

    const reason = customReason.trim();

    if (!selectedReasonId && !reason) {
      setActionError("Please select a rejection reason or enter a custom reason.");
      return;
    }

    try {
      setModalLoading(true);
      setActionError("");

      await rejectMaterialRequest(selectedRequest.id, {
        ...(selectedReasonId
          ? { reject_reason_id: Number(selectedReasonId) }
          : {}),
        ...(reason ? { custom_reason: reason } : {}),
      });

      setSuccessMessage(
        `Material request #${selectedRequest.id} rejected successfully.`,
      );

      setActionModal(null);
      setSelectedRequest(null);
      setSelectedReasonId("");
      setCustomReason("");

      await loadRequests(false);
    } catch (err) {
      setActionError(
        getErrorMessage(err, "Failed to reject material request."),
      );
    } finally {
      setModalLoading(false);
    }
  };

  // ISSUE REQUEST
  const handleIssue = async () => {
    if (!selectedRequest) return;

    const quantity = Number(issuedQuantity);

    if (!Number.isFinite(quantity) || quantity <= 0) {
      setActionError("Enter a valid quantity greater than zero.");
      return;
    }

    if (quantity > selectedRequest.requested_qty) {
      setActionError(
        `Issued quantity cannot exceed requested quantity (${selectedRequest.requested_qty}).`,
      );
      return;
    }

    try {
      setModalLoading(true);
      setActionError("");

      await issueMaterialRequest(selectedRequest.id, quantity);

      setSuccessMessage(
        `${quantity} ${selectedRequest.product.unit_short} issued successfully for request #${selectedRequest.id}.`,
      );

      setActionModal(null);
      setSelectedRequest(null);
      setIssuedQuantity("");

      await loadRequests(false);
    } catch (err) {
      setActionError(
        getErrorMessage(err, "Failed to issue material."),
      );
    } finally {
      setModalLoading(false);
    }
  };

  const pendingCount = requests.filter(
    (request) => request.status === "PENDING",
  ).length;

  const acceptedCount = requests.filter(
    (request) => request.status === "ACCEPTED",
  ).length;

  const issuedCount = requests.filter(
    (request) => request.status === "ISSUED",
  ).length;

  return (
    <div className="w-full max-w-none space-y-6 p-4 md:p-6">
      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardList className="h-7 w-7 text-primary" />

            <h1 className="text-2xl font-bold text-gray-900">
              Material Requests
            </h1>
          </div>

          <p className="mt-1 text-sm text-gray-500">
            Manage staff material requests, approvals, rejections and issues.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing || loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>

      {/* SUCCESS MESSAGE */}
      {successMessage && (
        <div className="flex items-start justify-between gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          <div className="flex items-center gap-2">
            <Check className="h-5 w-5 shrink-0" />
            {successMessage}
          </div>

          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            className="text-green-700 hover:text-green-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* ACTION ERROR */}
      {actionError && !actionModal && (
        <div className="flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{actionError}</span>

          <button
            type="button"
            onClick={() => setActionError("")}
            className="hover:text-red-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Pending Requests</p>
              <p className="mt-1 text-2xl font-bold text-yellow-700">
                {pendingCount}
              </p>
            </div>

            <div className="rounded-lg bg-yellow-50 p-3">
              <ClipboardList className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Accepted Requests</p>
              <p className="mt-1 text-2xl font-bold text-blue-700">
                {acceptedCount}
              </p>
            </div>

            <div className="rounded-lg bg-blue-50 p-3">
              <Check className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Issued Requests</p>
              <p className="mt-1 text-2xl font-bold text-green-700">
                {issuedCount}
              </p>
            </div>

            <div className="rounded-lg bg-green-50 p-3">
              <PackageCheck className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* STATUS TABS */}
      <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-3">
        {STATUS_TABS.map((status) => {
          const count =
            status === "ALL"
              ? requests.length
              : requests.filter((request) => request.status === status).length;

          const active = statusFilter === status;

          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                active
                  ? "bg-primary text-white"
                  : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              {status === "ALL"
                ? "All"
                : status.replace("_", " ")}{" "}
              <span className={active ? "text-white/80" : "text-gray-400"}>
                ({count})
              </span>
            </button>
          );
        })}
      </div>

      {/* FILTERS */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Search requests
            </label>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by request ID, staff, product..."
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-gray-700">
              <CalendarDays className="h-4 w-4" />
              From date
            </label>

            <input
              type="date"
              value={fromDate}
              onChange={(event) => setFromDate(event.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-gray-700">
              <CalendarDays className="h-4 w-4" />
              To date
            </label>

            <input
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(event) => setToDate(event.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-primary"
            />
          </div>
        </div>

        {(search || fromDate || toDate || statusFilter !== "ALL") && (
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={clearFilters}
              className="text-sm font-medium text-primary hover:underline"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* ERROR */}
      {error && (
        <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>

          <button
            type="button"
            onClick={() => loadRequests()}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* TABLE */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-1 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">
              Material Request List
            </h2>

            <p className="text-sm text-gray-500">
              {filteredRequests.length} request(s) found
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-2 text-sm text-gray-500">
            <LoaderCircle className="h-5 w-5 animate-spin" />
            Loading material requests...
          </div>
        ) : paginatedRequests.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
            <Package className="mb-3 h-10 w-10 text-gray-300" />

            <h3 className="font-semibold text-gray-700">
              No material requests found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Try changing the status or clearing your filters.
            </p>
          </div>
        ) : (
          <>
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[1250px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-4 py-4 font-semibold">Request</th>
                    <th className="px-4 py-4 font-semibold">Staff</th>
                    <th className="px-4 py-4 font-semibold">Product</th>
                    <th className="px-4 py-4 font-semibold">Requested</th>
                    <th className="px-4 py-4 font-semibold">Issued</th>
                    <th className="px-4 py-4 font-semibold">Status</th>
                    <th className="px-4 py-4 font-semibold">Admin</th>
                    <th className="px-4 py-4 font-semibold">Request Date</th>
                    <th className="px-4 py-4 font-semibold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {paginatedRequests.map((request) => (
                    <tr
                      key={request.id}
                      className="transition hover:bg-gray-50/70"
                    >
                      <td className="px-4 py-4 font-semibold text-gray-900">
                        #{request.id}
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <UserRound className="h-4 w-4 shrink-0 text-gray-400" />

                          <div>
                            <p className="font-medium text-gray-800">
                              {request.staff?.name || "—"}
                            </p>

                            <p className="text-xs text-gray-400">
                              ID: {request.staff?.id ?? "—"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4 shrink-0 text-gray-400" />

                          <div>
                            <p className="font-medium text-gray-800">
                              {request.product?.name || "—"}
                            </p>

                            <p className="text-xs text-gray-400">
                              ID: {request.product?.id ?? "—"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4 font-medium text-gray-700">
                        {request.requested_qty}{" "}
                        {request.product?.unit_short || ""}
                      </td>

                      <td className="px-4 py-4 font-medium text-gray-700">
                        {request.issued_qty ?? "—"}{" "}
                        {request.issued_qty !== null
                          ? request.product?.unit_short || ""
                          : ""}
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex flex-col items-start gap-1">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusClasses(
                              request.status,
                            )}`}
                          >
                            {request.status.replace("_", " ")}
                          </span>

                          {request.reject_reason && (
                            <span
                              className="max-w-40 truncate text-xs text-red-600"
                              title={request.reject_reason}
                            >
                              {request.reject_reason}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-4 text-gray-600">
                        {request.admin?.name || "—"}
                      </td>

                      <td className="px-4 py-4 text-gray-600">
                        {formatDateTime(request.created_at)}
                      </td>

                      {/* ACTIONS */}
                      <td className="px-4 py-4">
                        <div className="flex min-w-[190px] flex-wrap items-center gap-2">
                          {request.status === "PENDING" && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleAccept(request)}
                                disabled={actionLoading === request.id}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {actionLoading === request.id ? (
                                  <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Check className="h-3.5 w-3.5" />
                                )}
                                Accept
                              </button>

                              <button
                                type="button"
                                onClick={() => openRejectModal(request)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                Reject
                              </button>
                            </>
                          )}

                          {request.status === "ACCEPTED" && (
                            <>
                              <button
                                type="button"
                                onClick={() => openIssueModal(request)}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                              >
                                <PackageCheck className="h-3.5 w-3.5" />
                                Issue
                              </button>

                              <button
                                type="button"
                                onClick={() => openRejectModal(request)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                Reject
                              </button>
                            </>
                          )}

                          {request.status !== "PENDING" &&
                            request.status !== "ACCEPTED" && (
                              <span className="text-xs text-gray-400">
                                No actions available
                              </span>
                            )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* PAGINATION */}
            <div className="flex flex-col gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-gray-500">
                Showing{" "}
                <span className="font-semibold text-gray-700">
                  {(page - 1) * PAGE_SIZE + 1}
                </span>{" "}
                to{" "}
                <span className="font-semibold text-gray-700">
                  {Math.min(page * PAGE_SIZE, filteredRequests.length)}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-gray-700">
                  {filteredRequests.length}
                </span>{" "}
                requests
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page === 1}
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>

                <span className="px-2 text-sm font-medium text-gray-700">
                  {page} / {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setPage((current) => Math.min(totalPages, current + 1))
                  }
                  disabled={page === totalPages}
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* ACTION MODAL */}
      {actionModal && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-xl">
            {/* MODAL HEADER */}
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {actionModal === "reject"
                    ? "Reject Material Request"
                    : "Issue Material"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Request #{selectedRequest.id}
                </p>
              </div>

              <button
                type="button"
                onClick={closeActionModal}
                disabled={modalLoading}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* MODAL BODY */}
            <div className="space-y-5 p-6">
              <div className="rounded-lg bg-gray-50 p-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500">Staff</p>
                    <p className="mt-1 text-sm font-semibold text-gray-800">
                      {selectedRequest.staff?.name || "—"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Product</p>
                    <p className="mt-1 text-sm font-semibold text-gray-800">
                      {selectedRequest.product?.name || "—"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Requested Quantity</p>
                    <p className="mt-1 text-sm font-semibold text-gray-800">
                      {selectedRequest.requested_qty}{" "}
                      {selectedRequest.product?.unit_short || ""}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Current Status</p>
                    <span
                      className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusClasses(
                        selectedRequest.status,
                      )}`}
                    >
                      {selectedRequest.status.replace("_", " ")}
                    </span>
                  </div>
                </div>
              </div>

              {/* REJECT FORM */}
              {actionModal === "reject" && (
                <div className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                      Select rejection reason
                    </label>

                    <select
                      value={selectedReasonId}
                      onChange={(event) =>
                        setSelectedReasonId(event.target.value)
                      }
                      disabled={modalLoading}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-primary"
                    >
                      <option value="">Choose a reason</option>

                      {rejectReasons.map((reason) => (
                        <option key={reason.id} value={reason.id}>
                          {reason.reason}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                      Or enter custom reason
                    </label>

                    <textarea
                      value={customReason}
                      onChange={(event) => setCustomReason(event.target.value)}
                      disabled={modalLoading}
                      rows={3}
                      placeholder="Enter rejection reason..."
                      className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-primary"
                    />

                    <p className="mt-1 text-xs text-gray-400">
                      You can select a saved reason or enter your own reason.
                    </p>
                  </div>
                </div>
              )}

              {/* ISSUE FORM */}
              {actionModal === "issue" && (
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Quantity to issue
                  </label>

                  <div className="relative">
                    <input
                      type="number"
                      min="0.01"
                      max={selectedRequest.requested_qty}
                      step="any"
                      value={issuedQuantity}
                      onChange={(event) =>
                        setIssuedQuantity(event.target.value)
                      }
                      disabled={modalLoading}
                      placeholder="Enter quantity"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2.5 pr-16 text-sm outline-none focus:border-primary"
                    />

                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
                      {selectedRequest.product?.unit_short || ""}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-gray-500">
                    Maximum allowed: {selectedRequest.requested_qty}{" "}
                    {selectedRequest.product?.unit_short || ""}.
                  </p>

                  {Number(issuedQuantity) > 0 &&
                    Number(issuedQuantity) < selectedRequest.requested_qty && (
                      <div className="mt-3 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-700">
                        Partial issue: {issuedQuantity} of{" "}
                        {selectedRequest.requested_qty}{" "}
                        {selectedRequest.product?.unit_short || ""} will be
                        issued.
                      </div>
                    )}
                </div>
              )}

              {/* MODAL ERROR */}
              {actionError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {actionError}
                </div>
              )}
            </div>

            {/* MODAL FOOTER */}
            <div className="flex flex-col-reverse gap-3 border-t border-gray-200 px-6 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeActionModal}
                disabled={modalLoading}
                className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              {actionModal === "reject" ? (
                <button
                  type="button"
                  onClick={handleReject}
                  disabled={modalLoading}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {modalLoading && (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  )}
                  Reject Request
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleIssue}
                  disabled={modalLoading}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {modalLoading && (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  )}
                  Confirm Issue
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
