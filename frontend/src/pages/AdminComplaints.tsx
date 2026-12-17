
import { useEffect, useState } from "react";
import {
  RefreshCw,
  FilterX,
  UserRound,
  FileSpreadsheet,
} from "lucide-react";

import DataTable from "@/components/DataTable";
import ErrorState from "@/components/ErrorState";
import ComplaintDetailDrawer from "@/components/ComplaintDetailDrawer";
import AssignComplaintModal from "@/components/AssignComplaintModal";

import {
  getComplaints,
  getComplaintCounts,
  getComplaintTypes,
  type ComplaintCounts,
} from "@/services/complaints.service";

import { getStaff } from "@/services/staff.service";

import {
  fetchAllPages,
  exportToExcel,
} from "@/lib/excel-export";

import type {
  Complaint,
  ComplaintStatus,
  ComplaintType,
} from "@/types/complaint.types";

import type { DataTableColumn } from "@/components/DataTable";

const PAGE_SIZE = 10;

type StatusTab = "ALL" | ComplaintStatus;

const statusTabs: { label: string; value: StatusTab }[] = [
  { label: "All", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "Assigned", value: "ASSIGNED" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Cancelled", value: "CANCELLED" },
];

const emptyCounts: ComplaintCounts = {
  PENDING: 0,
  ASSIGNED: 0,
  IN_PROGRESS: 0,
  COMPLETED: 0,
  CANCELLED: 0,
  today: 0,
};

const getStatusCount = (
  status: StatusTab,
  counts: ComplaintCounts,
) => {
  if (status === "ALL") {
    return (
      counts.PENDING +
      counts.ASSIGNED +
      counts.IN_PROGRESS +
      counts.COMPLETED +
      counts.CANCELLED
    );
  }

  return counts[status];
};

const getStatusLabel = (status: ComplaintStatus) => {
  switch (status) {
    case "PENDING":
      return "Pending";
    case "ASSIGNED":
      return "Assigned";
    case "IN_PROGRESS":
      return "In Progress";
    case "COMPLETED":
      return "Completed";
    case "CANCELLED":
      return "Cancelled";
    default:
      return status;
  }
};

const getStatusClass = (status: ComplaintStatus) => {
  switch (status) {
    case "PENDING":
      return "bg-yellow-100 text-yellow-800";
    case "ASSIGNED":
      return "bg-blue-100 text-blue-800";
    case "IN_PROGRESS":
      return "bg-purple-100 text-purple-800";
    case "COMPLETED":
      return "bg-green-100 text-green-800";
    case "CANCELLED":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

const formatDate = (date: string) => {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [counts, setCounts] = useState<ComplaintCounts>(emptyCounts);

  const [complaintTypes, setComplaintTypes] = useState<ComplaintType[]>([]);
  const [staffOptions, setStaffOptions] = useState<
    { id: number; name: string }[]
  >([]);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusTab>("ALL");
  const [typeId, setTypeId] = useState("");
  const [staffId, setStaffId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  // F26: Selected complaint for detail drawer
  const [selectedComplaintId, setSelectedComplaintId] =
    useState<number | null>(null);

  // F27: Selected complaint for assign/re-assign modal
  const [complaintToAssign, setComplaintToAssign] =
    useState<Complaint | null>(null);

  // Load complaint types and staff options
  useEffect(() => {
    let active = true;

    const loadOptions = async () => {
      try {
        const [typesResponse, staffResponse] = await Promise.all([
          getComplaintTypes(),
          getStaff({ page: 1, page_size: 100 }),
        ]);

        if (active) {
          setComplaintTypes(typesResponse);

          setStaffOptions(
            staffResponse.items.map((staff) => ({
              id: staff.id,
              name: staff.name,
            })),
          );
        }
      } catch (err) {
        console.error("Failed to load complaint filters:", err);
      }
    };

    void loadOptions();

    return () => {
      active = false;
    };
  }, []);

  // Load complaints and status counts
  useEffect(() => {
    let active = true;

    const timer = window.setTimeout(() => {
      const loadComplaints = async () => {
        setLoading(true);
        setError("");

        try {
          const [listResponse, countResponse] = await Promise.all([
            getComplaints({
              search: search.trim() || undefined,
              status: status === "ALL" ? undefined : status,
              type_id: typeId ? Number(typeId) : undefined,
              staff_id: staffId ? Number(staffId) : undefined,
              from: from || undefined,
              to: to || undefined,
              page,
              page_size: PAGE_SIZE,
            }),
            getComplaintCounts(),
          ]);

          if (active) {
            setComplaints(listResponse.items);
            setTotal(listResponse.total);
            setCounts(countResponse);
          }
        } catch (err) {
          console.error("Failed to load complaints:", err);

          if (active) {
            setError("Unable to load complaints. Please try again.");
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      };

      void loadComplaints();
    }, 300);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [search, status, typeId, staffId, from, to, page, refreshKey]);

  const handleStatusChange = (value: StatusTab) => {
    setStatus(value);
    setPage(1);
  };

  const resetFilters = () => {
    setSearch("");
    setStatus("ALL");
    setTypeId("");
    setStaffId("");
    setFrom("");
    setTo("");
    setPage(1);
  };

  // F57: Export all filtered complaints to Excel
  const handleExport = async () => {
    try {
      setExporting(true);

      const filters = {
        search: search.trim() || undefined,
        status: status === "ALL" ? undefined : status,
        type_id: typeId ? Number(typeId) : undefined,
        staff_id: staffId ? Number(staffId) : undefined,
        from: from || undefined,
        to: to || undefined,
      };

      const allComplaints = await fetchAllPages(
        (exportPage, pageSize) =>
          getComplaints({
            ...filters,
            page: exportPage,
            page_size: pageSize,
          }),
      );

      exportToExcel(
        allComplaints.map((item) => ({
          "Complaint ID": item.number,
          Resident: item.resident_name,
          Contact: item.resident_contact,
          Category: item.type?.name ?? "-",
          Location: item.block || "-",
          "Assigned Staff": item.staff?.name ?? "Not assigned",
          Status: getStatusLabel(item.status),
          "Created Date": formatDate(item.created_at),
          Description: item.description ?? "-",
        })),
        "complaints.xlsx",
        "Complaints",
      );
    } catch (err) {
      console.error("Complaint export failed:", err);
      window.alert("Unable to export complaints. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  // F27: Refresh list after successful assignment
  const handleAssigned = () => {
    setComplaintToAssign(null);
    setRefreshKey((current) => current + 1);
  };

  // F28: Refresh list after successful complaint update
  const handleComplaintUpdated = () => {
    setRefreshKey((current) => current + 1);
  };

  const columns: DataTableColumn<Complaint>[] = [
    {
      key: "number",
      header: "Complaint ID",
      sortable: true,
      render: (complaint) => (
        <span className="font-semibold text-gray-900">
          #{complaint.number}
        </span>
      ),
    },
    {
      key: "resident_name",
      header: "Resident",
      sortable: true,
      render: (complaint) => (
        <div>
          <p className="font-medium text-gray-900">
            {complaint.resident_name}
          </p>
          <p className="text-xs text-gray-500">
            {complaint.resident_contact}
          </p>
        </div>
      ),
    },
    {
      key: "type",
      header: "Category",
      render: (complaint) => complaint.type?.name ?? "-",
    },
    {
      key: "block",
      header: "Location",
      render: (complaint) => complaint.block || "-",
    },
    {
      key: "staff",
      header: "Assigned Staff",
      render: (complaint) => complaint.staff?.name ?? "Not assigned",
    },
    {
      key: "status",
      header: "Status",
      render: (complaint) => (
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getStatusClass(
            complaint.status,
          )}`}
        >
          {getStatusLabel(complaint.status)}
        </span>
      ),
    },
    {
      key: "created_at",
      header: "Date",
      sortable: true,
      render: (complaint) => formatDate(complaint.created_at),
    },
  ];

  const filters = (
    <div className="flex flex-wrap items-end gap-3">
      <div className="min-w-[150px] flex-1">
        <label className="mb-1 block text-xs font-medium text-gray-600">
          Category
        </label>
        <select
          value={typeId}
          onChange={(event) => {
            setTypeId(event.target.value);
            setPage(1);
          }}
          className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm outline-none focus:border-blue-500"
        >
          <option value="">All Categories</option>
          {complaintTypes.map((type) => (
            <option key={type.id} value={type.id}>
              {type.name}
            </option>
          ))}
        </select>
      </div>

      <div className="min-w-[150px] flex-1">
        <label className="mb-1 block text-xs font-medium text-gray-600">
          Assigned Staff
        </label>
        <select
          value={staffId}
          onChange={(event) => {
            setStaffId(event.target.value);
            setPage(1);
          }}
          className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm outline-none focus:border-blue-500"
        >
          <option value="">All Staff</option>
          {staffOptions.map((staff) => (
            <option key={staff.id} value={staff.id}>
              {staff.name}
            </option>
          ))}
        </select>
      </div>

      <div className="min-w-[135px] flex-1">
        <label className="mb-1 block text-xs font-medium text-gray-600">
          From Date
        </label>
        <input
          type="date"
          value={from}
          max={to || undefined}
          onChange={(event) => {
            setFrom(event.target.value);
            setPage(1);
          }}
          className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm outline-none focus:border-blue-500"
        />
      </div>

      <div className="min-w-[135px] flex-1">
        <label className="mb-1 block text-xs font-medium text-gray-600">
          To Date
        </label>
        <input
          type="date"
          value={to}
          min={from || undefined}
          onChange={(event) => {
            setTo(event.target.value);
            setPage(1);
          }}
          className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm outline-none focus:border-blue-500"
        />
      </div>

      <button
        type="button"
        onClick={resetFilters}
        className="flex h-10 items-center gap-2 rounded-md border border-gray-300 px-3 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
      >
        <FilterX size={16} />
        Reset
      </button>
    </div>
  );

  return (
    <div className="w-full space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Complaints
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage and track resident complaints
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* F57: Export Excel */}
          <button
            type="button"
            onClick={() => void handleExport()}
            disabled={exporting || loading || total === 0}
            className="flex items-center gap-2 rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FileSpreadsheet size={16} />
            {exporting ? "Exporting..." : "Export Excel"}
          </button>

          {/* Refresh */}
          <button
            type="button"
            onClick={() => setRefreshKey((current) => current + 1)}
            disabled={loading}
            className="flex items-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Status Tabs with Counts */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white p-2">
        <div className="flex min-w-max gap-2">
          {statusTabs.map((tab) => {
            const active = status === tab.value;
            const count = getStatusCount(tab.value, counts);

            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => handleStatusChange(tab.value)}
                className={`flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium transition ${
                  active
                    ? "bg-blue-600 text-white"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {tab.label}
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Today's Count */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Today's Complaints</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {counts.today}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Total Complaints</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {getStatusCount("ALL", counts)}
          </p>
        </div>
      </div>

      {/* Error State and Complaints Table */}
      {error ? (
        <ErrorState
          message={error}
          onRetry={() => setRefreshKey((current) => current + 1)}
        />
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <DataTable
            columns={columns}
            data={complaints}
            total={total}
            page={page}
            pageSize={PAGE_SIZE}
            searchValue={search}
            onSearchChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            onPageChange={setPage}
            onRowClick={(complaint) =>
              setSelectedComplaintId(complaint.id)
            }
            renderActions={(complaint) => {
              const cannotAssign =
                complaint.status === "IN_PROGRESS" ||
                complaint.status === "COMPLETED";

              return (
                <button
                  type="button"
                  disabled={cannotAssign}
                  onClick={() => setComplaintToAssign(complaint)}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-md border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
                  title={
                    cannotAssign
                      ? "Cannot assign this complaint"
                      : complaint.staff
                        ? "Re-assign complaint"
                        : "Assign complaint"
                  }
                >
                  <UserRound size={14} />
                  {complaint.staff ? "Re-assign" : "Assign"}
                </button>
              );
            }}
            filters={filters}
            loading={loading}
            getRowId={(complaint) => complaint.id}
            emptyMessage="No complaints found"
          />
        </div>
      )}

      {/* F26 + F28: Complaint Detail Drawer */}
      {selectedComplaintId !== null && (
        <ComplaintDetailDrawer
          complaintId={selectedComplaintId}
          onClose={() => setSelectedComplaintId(null)}
          onUpdated={handleComplaintUpdated}
        />
      )}

      {/* F27: Assign / Re-assign Modal */}
      {complaintToAssign !== null && (
        <AssignComplaintModal
          complaint={complaintToAssign}
          onClose={() => setComplaintToAssign(null)}
          onAssigned={handleAssigned}
        />
      )}
    </div>
  );
}
