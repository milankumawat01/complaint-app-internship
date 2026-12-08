
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock3,
  MapPin,
  RefreshCw,
  UserRound,
  Eye,
} from "lucide-react";

import {
  getResidentComplaints,
  type ResidentComplaintFilters,
} from "@/services/resident.service";

import type {
  Complaint,
  ComplaintStatus,
} from "@/types/complaint.types";

const PAGE_SIZE = 6;

const statusOptions: {
  label: string;
  value: ComplaintStatus | "";
}[] = [
  { label: "All Complaints", value: "" },
  { label: "Pending", value: "PENDING" },
  { label: "Assigned", value: "ASSIGNED" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Cancelled", value: "CANCELLED" },
];

const statusStyles: Record<ComplaintStatus, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  ASSIGNED: "bg-blue-100 text-blue-700",
  IN_PROGRESS: "bg-violet-100 text-violet-700",
  COMPLETED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
};

const formatStatus = (status: ComplaintStatus) =>
  status.replaceAll("_", " ");

const formatDate = (date: string) => {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function MyComplaints() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [status, setStatus] = useState<ComplaintStatus | "">("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const filters: ResidentComplaintFilters = {
        page,
        page_size: PAGE_SIZE,
        ...(status ? { status } : {}),
      };

      const response = await getResidentComplaints(filters);

      setComplaints(response.items);
      setTotal(response.total);
    } catch (err) {
      console.error("Failed to load resident complaints:", err);
      setError("Unable to load your complaints. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    void loadComplaints();
  }, [loadComplaints]);

  const handleStatusChange = (value: ComplaintStatus | "") => {
    setStatus(value);
    setPage(1);
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="w-full max-w-none space-y-7">
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-blue-600">
              <ClipboardList size={17} />
              Resident Dashboard
            </div>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              My Complaints
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              View and track all the complaints submitted by you.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadComplaints()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Summary */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total Complaints
                </p>
                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {total}
                </p>
              </div>

              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <ClipboardList size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Showing Complaints
                </p>
                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {complaints.length}
                </p>
              </div>

              <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                <UserRound size={24} />
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">
                Complaint History
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Filter complaints according to their current status.
              </p>
            </div>

            <div className="w-full sm:w-56">
              <label
                htmlFor="complaint-status"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Filter by status
              </label>

              <select
                id="complaint-status"
                value={status}
                onChange={(event) =>
                  handleStatusChange(
                    event.target.value as ComplaintStatus | "",
                  )
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                {statusOptions.map((option) => (
                  <option key={option.value || "ALL"} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle
                size={20}
                className="mt-0.5 shrink-0 text-red-600"
              />
              <p className="text-sm text-red-700">{error}</p>
            </div>

            <button
              type="button"
              onClick={() => void loadComplaints()}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse rounded-xl border border-slate-200 bg-white p-6"
              >
                <div className="h-5 w-40 rounded bg-slate-200" />
                <div className="mt-4 h-4 w-64 rounded bg-slate-100" />
                <div className="mt-3 h-4 w-full max-w-lg rounded bg-slate-100" />
                <div className="mt-6 h-8 w-28 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && complaints.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600">
              <ClipboardList size={30} />
            </div>

            <h3 className="mt-5 text-lg font-semibold text-slate-900">
              No complaints found
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {status
                ? "There are no complaints with the selected status."
                : "You have not submitted any complaints yet. Your submitted complaints will appear here."}
            </p>

            {status && (
              <button
                type="button"
                onClick={() => handleStatusChange("")}
                className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Clear Filter
              </button>
            )}
          </div>
        )}

        {/* Complaint List */}
        {!loading && !error && complaints.length > 0 && (
          <div className="space-y-4">
            {complaints.map((complaint) => (
              <article
                key={complaint.id}
                className="w-full rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-lg font-bold text-slate-900">
                        Complaint #{complaint.number}
                      </h3>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[complaint.status]}`}
                      >
                        {formatStatus(complaint.status)}
                      </span>
                    </div>

                    <p className="mt-2 text-sm font-medium text-slate-600">
                      {complaint.type.name}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <CalendarDays size={16} />
                    {formatDate(complaint.created_at)}
                  </div>
                </div>

                <p className="mt-4 text-sm leading-6 text-slate-600">
                  {complaint.description}
                </p>

                <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="flex items-start gap-2.5">
                    <MapPin
                      size={17}
                      className="mt-0.5 shrink-0 text-slate-400"
                    />
                    <div>
                      <p className="text-xs text-slate-500">Location / Block</p>
                      <p className="mt-1 text-sm font-medium text-slate-800">
                        {complaint.block}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Clock3
                      size={17}
                      className="mt-0.5 shrink-0 text-slate-400"
                    />
                    <div>
                      <p className="text-xs text-slate-500">Preferred Time</p>
                      <p className="mt-1 text-sm font-medium text-slate-800">
                        {complaint.preferred_time || "Not specified"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <UserRound
                      size={17}
                      className="mt-0.5 shrink-0 text-slate-400"
                    />
                    <div>
                      <p className="text-xs text-slate-500">Assigned Staff</p>
                      <p className="mt-1 text-sm font-medium text-slate-800">
                        {complaint.staff?.name || "Not assigned yet"}
                      </p>
                    </div>
                  </div>
                </div>

                {complaint.status === "COMPLETED" && (
                  <div className="mt-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
                    This complaint has been completed.
                    {complaint.completed_at &&
                      ` Completed on ${formatDate(complaint.completed_at)}.`}
                  </div>
                )}

                {/* View Details Button - F69 */}
                <div className="mt-5 flex justify-end border-t border-slate-100 pt-5">
                  <Link
                    to={`/resident/complaints/${complaint.id}`}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  >
                    <Eye size={16} />
                    View Details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && complaints.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row">
            <p className="text-sm text-slate-500">
              Showing{" "}
              <span className="font-semibold text-slate-800">
                {(page - 1) * PAGE_SIZE + 1}
              </span>
              {" - "}
              <span className="font-semibold text-slate-800">
                {Math.min(page * PAGE_SIZE, total)}
              </span>
              {" of "}
              <span className="font-semibold text-slate-800">{total}</span>
              {" complaints"}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <span className="px-2 text-sm font-medium text-slate-600">
                {page} / {totalPages}
              </span>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
