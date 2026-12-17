
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  RefreshCw,
  Image as ImageIcon,
  Eye,
  ClipboardList,
  FileSpreadsheet,
} from "lucide-react";

import {
  getTaskExecutions,
  type ExecutionFilters,
} from "@/services/executions.service";

import {
  getStaff,
  type Staff,
} from "@/services/staff.service";

import type { TaskExecution } from "@/types/execution.types";
import ErrorState from "@/components/ErrorState";

import {
  fetchAllPages,
  exportToExcel,
} from "@/lib/excel-export";

const PAGE_SIZE = 10;

const getScoreStyle = (score: number) => {
  if (score >= 80) return "bg-green-100 text-green-700";
  if (score >= 50) return "bg-amber-100 text-amber-700";
  return "bg-red-100 text-red-700";
};

const getStatusStyle = (status: string) => {
  switch (status) {
    case "COMPLETED":
      return "bg-green-100 text-green-700";
    case "REVIEW":
      return "bg-amber-100 text-amber-700";
    case "REJECTED":
      return "bg-red-100 text-red-700";
    case "IN_PROGRESS":
      return "bg-blue-100 text-blue-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

const formatDate = (date?: string) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function PhotoThumbnail({
  url,
  label,
}: {
  url?: string;
  label: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!url || failed) {
    return (
      <div className="flex h-12 w-14 items-center justify-center rounded-lg border bg-gray-50 text-gray-400">
        <ImageIcon size={18} />
      </div>
    );
  }

  return (
    <img
      src={url}
      alt={label}
      onError={() => setFailed(true)}
      className="h-12 w-14 rounded-lg border object-cover"
    />
  );
}

function ExecutionPhotos({
  images,
}: {
  images: TaskExecution["images"];
}) {
  const before = images.find((image) => image.type === "BEFORE");
  const after = images.find((image) => image.type === "AFTER");

  return (
    <div className="flex items-center gap-2">
      <div>
        <PhotoThumbnail url={before?.url} label="Before" />
        <p className="mt-1 text-center text-[10px] text-gray-500">
          Before
        </p>
      </div>

      <div>
        <PhotoThumbnail url={after?.url} label="After" />
        <p className="mt-1 text-center text-[10px] text-gray-500">
          After
        </p>
      </div>
    </div>
  );
}

export default function AdminExecutions() {
  const navigate = useNavigate();

  const [items, setItems] = useState<TaskExecution[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState(false);

  const [staffOptions, setStaffOptions] = useState<Staff[]>([]);
  const [staffLoading, setStaffLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [staffId, setStaffId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [minScore, setMinScore] = useState("");
  const [maxScore, setMaxScore] = useState("");

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  // Load active staff for the staff filter.
  useEffect(() => {
    let mounted = true;

    const loadStaffOptions = async () => {
      try {
        setStaffLoading(true);

        const response = await getStaff({
          status: "ACTIVE",
          page: 1,
          page_size: 100,
        });

        if (mounted) {
          setStaffOptions(response.items);
        }
      } catch (error) {
        console.error("Failed to load staff options:", error);

        if (mounted) {
          setStaffOptions([]);
        }
      } finally {
        if (mounted) {
          setStaffLoading(false);
        }
      }
    };

    void loadStaffOptions();

    return () => {
      mounted = false;
    };
  }, []);

  // Validate AI score range.
  const scoreRangeInvalid =
    minScore !== "" &&
    maxScore !== "" &&
    Number(minScore) > Number(maxScore);

  const scoreValueInvalid =
    (minScore !== "" &&
      (!Number.isFinite(Number(minScore)) ||
        Number(minScore) < 0 ||
        Number(minScore) > 100)) ||
    (maxScore !== "" &&
      (!Number.isFinite(Number(maxScore)) ||
        Number(maxScore) < 0 ||
        Number(maxScore) > 100));

  // Validate date range.
  const dateRangeInvalid = from !== "" && to !== "" && from > to;

  // Load executions.
  const loadExecutions = useCallback(async () => {
    if (scoreRangeInvalid || scoreValueInvalid || dateRangeInvalid) {
      setItems([]);
      setTotal(0);
      setError(false);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(false);

      const filters: ExecutionFilters = {
        search: search.trim() || undefined,
        status: status || undefined,
        staff_id: staffId ? Number(staffId) : undefined,
        from: from || undefined,
        to: to || undefined,
        min_score: minScore !== "" ? Number(minScore) : undefined,
        max_score: maxScore !== "" ? Number(maxScore) : undefined,
        page,
        page_size: PAGE_SIZE,
      };

      const response = await getTaskExecutions(filters);

      setItems(response.items);
      setTotal(response.total);
    } catch (error) {
      console.error("Failed to load executions:", error);
      setError(true);
      setItems([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [
    search,
    status,
    staffId,
    from,
    to,
    minScore,
    maxScore,
    page,
    scoreRangeInvalid,
    scoreValueInvalid,
    dateRangeInvalid,
  ]);

  useEffect(() => {
    void loadExecutions();
  }, [loadExecutions]);

  // Clear all filters.
  const clearFilters = () => {
    setSearch("");
    setStatus("");
    setStaffId("");
    setFrom("");
    setTo("");
    setMinScore("");
    setMaxScore("");
    setPage(1);
  };

  // F57: Export all filtered executions to Excel.
  const handleExport = async () => {
    if (scoreRangeInvalid || scoreValueInvalid || dateRangeInvalid) {
      window.alert("Please correct the filters before exporting.");
      return;
    }

    try {
      setExporting(true);

      const filters: ExecutionFilters = {
        search: search.trim() || undefined,
        status: status || undefined,
        staff_id: staffId ? Number(staffId) : undefined,
        from: from || undefined,
        to: to || undefined,
        min_score: minScore !== "" ? Number(minScore) : undefined,
        max_score: maxScore !== "" ? Number(maxScore) : undefined,
      };

      const allExecutions = await fetchAllPages(
        (exportPage, pageSize) =>
          getTaskExecutions({
            ...filters,
            page: exportPage,
            page_size: pageSize,
          }),
      );

      exportToExcel(
        allExecutions.map((item) => ({
          "Execution ID": item.id,
          "Task Name": item.assignment.template?.name ?? "Task",
          "Staff Name": item.staff?.name ?? "-",
          "Staff ID": item.staff?.id ?? "-",
          Date: formatDate(item.assignment.date),
          Status: item.status,
          "AI Score": item.ai?.score ?? "Not scored",
          "Before Photos": item.images
            .filter((image) => image.type === "BEFORE")
            .map((image) => image.url)
            .join(", "),
          "After Photos": item.images
            .filter((image) => image.type === "AFTER")
            .map((image) => image.url)
            .join(", "),
          "Started At": item.started_at ?? "-",
          "Completed At": item.completed_at ?? "-",
        })),
        "executions.xlsx",
        "Executions",
      );
    } catch (error) {
      console.error("Execution export failed:", error);
      window.alert("Unable to export executions. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const averageScore = items.length
    ? Math.round(
        items.reduce(
          (sum, item) => sum + (item.ai?.score ?? 0),
          0,
        ) / items.length,
      )
    : 0;

  const reviewCount = items.filter(
    (item) => item.status === "REVIEW",
  ).length;

  const hasFilters = Boolean(
    search || status || staffId || from || to || minScore || maxScore,
  );

  const openDetails = (id: number) => {
    navigate(`/admin/executions/${id}`);
  };

  return (
    <div className="w-full max-w-none space-y-5 p-4 sm:space-y-6 sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Executions Review
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Review task execution photos and AI scores.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* F57: Export Excel */}
          <button
            type="button"
            onClick={() => void handleExport()}
            disabled={
              exporting ||
              loading ||
              total === 0 ||
              scoreRangeInvalid ||
              scoreValueInvalid ||
              dateRangeInvalid
            }
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            <FileSpreadsheet size={16} />
            {exporting ? "Exporting..." : "Export Excel"}
          </button>

          {/* Refresh */}
          <button
            type="button"
            onClick={() => void loadExecutions()}
            disabled={
              loading ||
              scoreRangeInvalid ||
              scoreValueInvalid ||
              dateRangeInvalid
            }
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-4">
          <p className="text-sm text-gray-500">Total Executions</p>

          <p className="mt-2 text-2xl font-bold text-gray-900">
            {loading ? "—" : total}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-4">
          <p className="text-sm text-gray-500">
            Needs Review (current page)
          </p>

          <p className="mt-2 text-2xl font-bold text-amber-600">
            {loading ? "—" : reviewCount}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-4">
          <p className="text-sm text-gray-500">
            Average AI Score (current page)
          </p>

          <p className="mt-2 text-2xl font-bold text-gray-900">
            {loading ? "—" : `${averageScore}%`}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-xl border bg-white p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-2 font-semibold text-gray-900">
          <Search size={18} />
          Filters
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Search */}
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search ID, task or staff..."
            aria-label="Search executions"
            className="min-w-0 rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          />

          {/* Status */}
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by status"
            className="min-w-0 rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="REVIEW">Review</option>
            <option value="COMPLETED">Completed</option>
            <option value="REJECTED">Rejected</option>
          </select>

          {/* Staff */}
          <select
            value={staffId}
            onChange={(event) => {
              setStaffId(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by staff"
            disabled={staffLoading}
            className="min-w-0 rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-blue-500 disabled:cursor-not-allowed disabled:bg-gray-50"
          >
            <option value="">
              {staffLoading ? "Loading staff..." : "All Staff"}
            </option>

            {staffOptions.map((staff) => (
              <option key={staff.id} value={staff.id}>
                {staff.name}
              </option>
            ))}
          </select>

          {/* From date */}
          <input
            type="date"
            value={from}
            max={to || undefined}
            onChange={(event) => {
              setFrom(event.target.value);
              setPage(1);
            }}
            aria-label="From date"
            className="min-w-0 rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          />

          {/* To date */}
          <input
            type="date"
            value={to}
            min={from || undefined}
            onChange={(event) => {
              setTo(event.target.value);
              setPage(1);
            }}
            aria-label="To date"
            className="min-w-0 rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          />

          {/* Minimum score */}
          <input
            type="number"
            min="0"
            max="100"
            value={minScore}
            onChange={(event) => {
              setMinScore(event.target.value);
              setPage(1);
            }}
            placeholder="Minimum AI score"
            aria-label="Minimum AI score"
            className="min-w-0 rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          />

          {/* Maximum score */}
          <input
            type="number"
            min="0"
            max="100"
            value={maxScore}
            onChange={(event) => {
              setMaxScore(event.target.value);
              setPage(1);
            }}
            placeholder="Maximum AI score"
            aria-label="Maximum AI score"
            className="min-w-0 rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          />

          {/* Clear */}
          <button
            type="button"
            onClick={clearFilters}
            disabled={!hasFilters}
            className="rounded-lg border px-3 py-2.5 text-sm font-medium transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Clear Filters
          </button>
        </div>

        {scoreValueInvalid && (
          <p className="mt-3 text-sm text-red-600">
            AI score must be between 0 and 100.
          </p>
        )}

        {scoreRangeInvalid && (
          <p className="mt-3 text-sm text-red-600">
            Minimum score cannot be greater than maximum score.
          </p>
        )}

        {dateRangeInvalid && (
          <p className="mt-3 text-sm text-red-600">
            From date cannot be later than To date.
          </p>
        )}
      </div>

      {/* Error */}
      {error ? (
        <div className="rounded-xl border bg-white p-6">
          <ErrorState onRetry={() => void loadExecutions()} />
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-xl border bg-white md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-4 py-3">Execution</th>
                    <th className="px-4 py-3">Task</th>
                    <th className="px-4 py-3">Staff</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Before / After</th>
                    <th className="px-4 py-3">AI Score</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="sticky right-0 z-10 bg-gray-50 px-4 py-3">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-4 py-12 text-center text-gray-500"
                      >
                        <RefreshCw
                          size={20}
                          className="mx-auto mb-2 animate-spin text-blue-600"
                        />
                        Loading executions...
                      </td>
                    </tr>
                  ) : items.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-4 py-12 text-center text-gray-500"
                      >
                        <ClipboardList
                          size={30}
                          className="mx-auto mb-2 text-gray-400"
                        />
                        <p className="font-medium text-gray-700">
                          No executions found
                        </p>
                        <p className="mt-1 text-xs">
                          Try changing or clearing your filters.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    items.map((item) => (
                      <tr
                        key={item.id}
                        className="transition hover:bg-gray-50"
                      >
                        <td className="px-4 py-3 font-semibold">
                          #{item.id}
                        </td>

                        <td className="px-4 py-3">
                          {item.assignment.template?.name ?? "Task"}
                        </td>

                        <td className="px-4 py-3">
                          {item.staff?.name ?? "—"}
                        </td>

                        <td className="px-4 py-3">
                          {formatDate(item.assignment.date)}
                        </td>

                        <td className="px-4 py-3">
                          <ExecutionPhotos images={item.images} />
                        </td>

                        <td className="px-4 py-3">
                          {item.ai?.score != null ? (
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${getScoreStyle(item.ai.score)}`}
                            >
                              {item.ai.score}%
                            </span>
                          ) : (
                            <span className="text-gray-400">
                              Not scored
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(item.status)}`}
                          >
                            {item.status.replace("_", " ")}
                          </span>
                        </td>

                        <td className="sticky right-0 z-10 whitespace-nowrap bg-white px-4 py-3">
                          <button
                            type="button"
                            onClick={() => openDetails(item.id)}
                            className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                          >
                            <Eye size={15} />
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {loading ? (
              <div className="flex flex-col items-center justify-center rounded-xl border bg-white py-12 text-gray-500">
                <RefreshCw
                  size={22}
                  className="mb-3 animate-spin text-blue-600"
                />
                <p className="text-sm">Loading executions...</p>
              </div>
            ) : items.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border bg-white py-12 text-center">
                <ClipboardList
                  size={34}
                  className="mb-3 text-gray-400"
                />
                <p className="font-medium text-gray-700">
                  No executions found
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Try changing or clearing your filters.
                </p>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border bg-white p-4 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-gray-900">
                        Execution #{item.id}
                      </p>
                      <p className="mt-1 text-sm text-gray-500">
                        {formatDate(item.assignment.date)}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(item.status)}`}
                    >
                      {item.status.replace("_", " ")}
                    </span>
                  </div>

                  <div className="mt-4 space-y-3 text-sm">
                    <div>
                      <p className="text-xs text-gray-500">Task</p>
                      <p className="mt-1 font-medium text-gray-900">
                        {item.assignment.template?.name ?? "Task"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Staff</p>
                      <p className="mt-1 font-medium text-gray-900">
                        {item.staff?.name ?? "—"}
                      </p>
                    </div>

                    <div>
                      <p className="mb-2 text-xs text-gray-500">
                        Before / After Photos
                      </p>
                      <ExecutionPhotos images={item.images} />
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">AI Score</p>

                      <div className="mt-1">
                        {item.ai?.score != null ? (
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getScoreStyle(item.ai.score)}`}
                          >
                            {item.ai.score}%
                          </span>
                        ) : (
                          <span className="text-sm text-gray-400">
                            Not scored
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openDetails(item.id)}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                  >
                    <Eye size={16} />
                    View Details
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Pagination */}
          <div className="flex flex-col gap-3 rounded-xl border bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-center text-sm text-gray-500 sm:text-left">
              Showing{" "}
              {items.length ? (page - 1) * PAGE_SIZE + 1 : 0}
              {"–"}
              {Math.min(page * PAGE_SIZE, total)} of {total}
            </p>

            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border px-3 py-2 text-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <span className="whitespace-nowrap text-sm text-gray-600">
                Page {page} of {totalPages}
              </span>

              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border px-3 py-2 text-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
