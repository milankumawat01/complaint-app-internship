
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  RefreshCw,
  Image as ImageIcon,
  Eye,
} from "lucide-react";

import {
  getTaskExecutions,
  type ExecutionFilters,
} from "@/services/executions.service";
import type { TaskExecution } from "@/types/execution.types";
import ErrorState from "@/components/ErrorState";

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

  return new Date(date).toLocaleDateString("en-IN", {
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

export default function AdminExecutions() {
  const navigate = useNavigate();

  const [items, setItems] = useState<TaskExecution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [minScore, setMinScore] = useState("");
  const [maxScore, setMaxScore] = useState("");

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const loadExecutions = useCallback(async () => {
    try {
      setLoading(true);
      setError(false);

      const filters: ExecutionFilters = {
        search: search.trim() || undefined,
        status: status || undefined,
        from: from || undefined,
        to: to || undefined,
        min_score: minScore ? Number(minScore) : undefined,
        max_score: maxScore ? Number(maxScore) : undefined,
        page,
        page_size: PAGE_SIZE,
      };

      const response = await getTaskExecutions(filters);

      setItems(response.items);
      setTotal(response.total);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [search, status, from, to, minScore, maxScore, page]);

  useEffect(() => {
    loadExecutions();
  }, [loadExecutions]);

  const clearFilters = () => {
    setSearch("");
    setStatus("");
    setFrom("");
    setTo("");
    setMinScore("");
    setMaxScore("");
    setPage(1);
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

  return (
    <div className="w-full max-w-none space-y-6 p-4 md:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Executions Review
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Review task execution photos and AI scores.
          </p>
        </div>

        <button
          onClick={loadExecutions}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-4">
          <p className="text-sm text-gray-500">Total Executions</p>
          <p className="mt-2 text-2xl font-bold">{total}</p>
        </div>

        <div className="rounded-xl border bg-white p-4">
          <p className="text-sm text-gray-500">Needs Review</p>
          <p className="mt-2 text-2xl font-bold text-amber-600">
            {items.filter((item) => item.status === "REVIEW").length}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-4">
          <p className="text-sm text-gray-500">
            Average AI Score (current page)
          </p>
          <p className="mt-2 text-2xl font-bold">{averageScore}%</p>
        </div>
      </div>

      <div className="rounded-xl border bg-white p-4">
        <div className="mb-4 flex items-center gap-2 font-semibold">
          <Search size={18} />
          Filters
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search ID, task or staff..."
            className="rounded-lg border px-3 py-2 text-sm outline-none focus:border-blue-500"
          />

          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className="rounded-lg border px-3 py-2 text-sm"
          >
            <option value="">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="REVIEW">Review</option>
            <option value="COMPLETED">Completed</option>
            <option value="REJECTED">Rejected</option>
          </select>

          <input
            type="date"
            value={from}
            onChange={(event) => {
              setFrom(event.target.value);
              setPage(1);
            }}
            className="rounded-lg border px-3 py-2 text-sm"
            aria-label="From date"
          />

          <input
            type="date"
            value={to}
            onChange={(event) => {
              setTo(event.target.value);
              setPage(1);
            }}
            className="rounded-lg border px-3 py-2 text-sm"
            aria-label="To date"
          />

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
            className="rounded-lg border px-3 py-2 text-sm"
          />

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
            className="rounded-lg border px-3 py-2 text-sm"
          />

          <button
            onClick={clearFilters}
            className="rounded-lg border px-3 py-2 text-sm font-medium hover:bg-gray-50"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {error ? (
        <ErrorState onRetry={loadExecutions} />
      ) : (
        <div className="overflow-hidden rounded-xl border bg-white">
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
                      Loading executions...
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-4 py-12 text-center text-gray-500"
                    >
                      No executions found.
                    </td>
                  </tr>
                ) : (
                  items.map((item) => {
                    const before = item.images.find(
                      (image) => image.type === "BEFORE",
                    );
                    const after = item.images.find(
                      (image) => image.type === "AFTER",
                    );

                    return (
                      <tr key={item.id} className="hover:bg-gray-50">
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
                          <div className="flex items-center gap-2">
                            <div>
                              <PhotoThumbnail
                                url={before?.url}
                                label="Before"
                              />
                              <p className="mt-1 text-center text-[10px] text-gray-500">
                                Before
                              </p>
                            </div>

                            <div>
                              <PhotoThumbnail
                                url={after?.url}
                                label="After"
                              />
                              <p className="mt-1 text-center text-[10px] text-gray-500">
                                After
                              </p>
                            </div>
                          </div>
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
                            onClick={() =>
                              navigate(`/admin/executions/${item.id}`)
                            }
                            className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                          >
                            <Eye size={15} />
                            View Details
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-500">
              Showing {items.length ? (page - 1) * PAGE_SIZE + 1 : 0}–
              {Math.min(page * PAGE_SIZE, total)} of {total}
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1 || loading}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border px-3 py-1.5 text-sm disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm text-gray-600">
                Page {page} of {totalPages}
              </span>

              <button
                disabled={page >= totalPages || loading}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border px-3 py-1.5 text-sm disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
