
import { useEffect, useState } from "react";
import { RefreshCw, Search } from "lucide-react";

import DataTable, {
  type DataTableColumn,
} from "@/components/DataTable";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";

import {
  getComplaints,
  getComplaintCounts,
  type ComplaintCounts,
} from "@/services/complaints.service";

import type { Complaint } from "@/types/complaint.types";

const statusOptions = [
  "ALL",
  "PENDING",
  "ASSIGNED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
];

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [counts, setCounts] = useState<ComplaintCounts | null>(null);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadComplaints = async () => {
    try {
      setLoading(true);
      setError("");

      const [list, countData] = await Promise.all([
        getComplaints({
          search,
          status: status === "ALL" ? undefined : status,
        }),
        getComplaintCounts(),
      ]);

      setComplaints(list.items);
      setCounts(countData);
    } catch (err) {
      console.error("Failed to load complaints:", err);
      setError("Unable to load complaints. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadComplaints();
    }, 300);

    return () => clearTimeout(timer);
  }, [search, status]);

  const countCards = [
    { label: "Pending", value: counts?.PENDING ?? 0 },
    { label: "Assigned", value: counts?.ASSIGNED ?? 0 },
    { label: "In Progress", value: counts?.IN_PROGRESS ?? 0 },
    { label: "Completed", value: counts?.COMPLETED ?? 0 },
    { label: "Cancelled", value: counts?.CANCELLED ?? 0 },
  ];

  const columns: DataTableColumn<Complaint>[] = [
    {
      key: "number",
      header: "Complaint ID",
      render: (item) => (
        <span className="font-semibold text-gray-900">
          #{item.number}
        </span>
      ),
    },
    {
      key: "resident_name",
      header: "Resident",
      render: (item) => (
        <div>
          <p className="font-medium text-gray-900">
            {item.resident_name}
          </p>
          <p className="text-xs text-gray-500">
            {item.resident_contact}
          </p>
        </div>
      ),
    },
    {
      key: "type",
      header: "Category",
      render: (item) => item.type.name,
    },
    {
      key: "block",
      header: "Location",
    },
    {
      key: "staff",
      header: "Assigned Staff",
      render: (item) => item.staff?.name ?? "Not assigned",
    },
    {
      key: "status",
      header: "Status",
      render: (item) => (
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
            item.status === "PENDING"
              ? "bg-yellow-100 text-yellow-700"
              : item.status === "ASSIGNED"
                ? "bg-blue-100 text-blue-700"
                : item.status === "IN_PROGRESS"
                  ? "bg-purple-100 text-purple-700"
                  : item.status === "COMPLETED"
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
          }`}
        >
          {item.status.replace("_", " ")}
        </span>
      ),
    },
    {
      key: "created_at",
      header: "Date",
      render: (item) => formatDate(item.created_at),
    },
  ];

  const handleStatusChange = (value: string) => {
    setStatus(value);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Complaints
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage and track resident complaints.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadComplaints()}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Complaint Counts */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {countCards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <p className="text-sm font-medium text-gray-500">
              {card.label}
            </p>

            <p className="mt-2 text-2xl font-bold text-gray-900">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Status Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4">
        <div className="flex items-center gap-2">
          <Search size={18} className="text-gray-400" />

          <span className="text-sm font-medium text-gray-700">
            Filter complaints
          </span>
        </div>

        <select
          value={status}
          onChange={(event) =>
            handleStatusChange(event.target.value)
          }
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
        >
          {statusOptions.map((option) => (
            <option key={option} value={option}>
              {option === "ALL"
                ? "All Statuses"
                : option.replace("_", " ")}
            </option>
          ))}
        </select>
      </div>

      {/* Error State */}
      {error ? (
        <ErrorState
          message={error}
          onRetry={() => void loadComplaints()}
        />
      ) : loading ? (
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center text-gray-500">
          Loading complaints...
        </div>
      ) : complaints.length === 0 ? (
        <EmptyState
          title="No complaints found"
          message="There are no complaints matching your search."
        />
      ) : (
        <DataTable
          columns={columns}
          data={complaints}
          total={complaints.length}
          page={1}
          pageSize={20}
          searchValue={search}
          onSearchChange={setSearch}
          onPageChange={() => {}}
          getRowId={(item) => item.id}
          emptyMessage="No complaints found"
        />
      )}
    </div>
  );
}
