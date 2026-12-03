
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  UserRound,
  Briefcase,
  Plus,
  Pencil,
  Eye,
} from "lucide-react";

import DataTable, {
  type DataTableColumn,
} from "@/components/DataTable";
import Confirm from "@/components/ui/confirm";
import { useToast } from "@/components/ui/toast";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";

import {
  getStaff,
  updateStaffStatus,
  type Staff,
} from "@/services/staff.service";

import { getProfessions } from "@/services/profession.service";
import type { Profession } from "@/types/admin.types";

function AdminStaff() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [staff, setStaff] = useState<Staff[]>([]);
  const [professions, setProfessions] = useState<Profession[]>([]);

  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [professionId, setProfessionId] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [updating, setUpdating] = useState(false);

  // Load professions
  useEffect(() => {
    const loadProfessions = async () => {
      try {
        const data = await getProfessions();
        setProfessions(data);
      } catch {
        showToast("Failed to load professions.", "error");
      }
    };

    void loadProfessions();
  }, []);

  // Load staff
  useEffect(() => {
    const loadStaff = async () => {
      try {
        setLoading(true);
        setError(false);

        const response = await getStaff({
          page,
          page_size: pageSize,
          search: search || undefined,
          status: status
            ? (status as "ACTIVE" | "INACTIVE")
            : undefined,
          profession_id: professionId
            ? Number(professionId)
            : undefined,
        });

        setStaff(response.items);
        setTotal(response.total);
      } catch {
        setError(true);
        showToast("Failed to load staff.", "error");
      } finally {
        setLoading(false);
      }
    };

    void loadStaff();
  }, [page, search, status, professionId, retryCount]);

  // Activate / Deactivate staff
  const handleToggleStatus = async () => {
    if (!selectedStaff) return;

    try {
      setUpdating(true);

      const newStatus =
        selectedStaff.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

      await updateStaffStatus(selectedStaff.id, newStatus);

      showToast(
        newStatus === "ACTIVE"
          ? "Staff activated successfully!"
          : "Staff deactivated successfully!",
        "success",
      );

      setConfirmOpen(false);
      setSelectedStaff(null);
      setRetryCount((count) => count + 1);
    } catch {
      showToast("Failed to update staff status.", "error");
    } finally {
      setUpdating(false);
    }
  };

  const columns: DataTableColumn<Staff>[] = [
    {
      key: "id",
      header: "ID",
    },
    {
      key: "name",
      header: "Name",
      sortable: true,
    },
    {
      key: "email",
      header: "Email",
    },
    {
      key: "contact",
      header: "Contact",
    },
    {
      key: "profession",
      header: "Profession",
      render: (item) => item.profession.name,
    },
    {
      key: "status",
      header: "Status",
      render: (item) => (
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            item.status === "ACTIVE"
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {item.status === "ACTIVE" ? "Active" : "Inactive"}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Staff Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Search, filter and manage staff members.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/admin/staff/create")}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 sm:w-auto"
        >
          <Plus size={18} />
          Add Staff
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-4 rounded-xl border bg-white p-5">
          <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Total Staff</p>
            <p className="text-2xl font-bold text-gray-800">{total}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border bg-white p-5">
          <div className="rounded-lg bg-green-100 p-3 text-green-600">
            <UserRound size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Active Staff</p>
            <p className="text-2xl font-bold text-gray-800">
              {staff.filter((item) => item.status === "ACTIVE").length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border bg-white p-5">
          <div className="rounded-lg bg-purple-100 p-3 text-purple-600">
            <Briefcase size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Professions</p>
            <p className="text-2xl font-bold text-gray-800">
              {professions.length}
            </p>
          </div>
        </div>
      </div>

      {/* Error State */}
      {error ? (
        <ErrorState
          message="Unable to load staff. Please try again."
          onRetry={() => setRetryCount((count) => count + 1)}
        />
      ) : loading ? (
        /* Loading State */
        <div className="rounded-xl border bg-white p-10 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
          <p className="mt-3 text-sm text-gray-500">
            Loading staff...
          </p>
        </div>
      ) : staff.length === 0 ? (
        /* Empty State */
        <EmptyState />
      ) : (
        /* Staff Table */
        <DataTable
          columns={columns}
          data={staff}
          total={total}
          page={page}
          pageSize={pageSize}
          searchValue={search}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          onPageChange={setPage}
          getRowId={(item) => item.id}
          loading={false}
          emptyMessage="No staff found."
          filters={
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
              <select
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg border px-3 py-2 text-sm sm:w-auto"
              >
                <option value="">All Status</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>

              <select
                value={professionId}
                onChange={(event) => {
                  setProfessionId(event.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg border px-3 py-2 text-sm sm:w-auto"
              >
                <option value="">All Professions</option>
                {professions.map((profession) => (
                  <option key={profession.id} value={profession.id}>
                    {profession.name}
                  </option>
                ))}
              </select>
            </div>
          }
          renderActions={(item) => (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => navigate(`/admin/staff/${item.id}`)}
                className="flex items-center gap-1 rounded-md bg-gray-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-gray-800"
              >
                <Eye size={14} />
                View
              </button>

              <button
                type="button"
                onClick={() => navigate(`/admin/staff/${item.id}/edit`)}
                className="flex items-center gap-1 rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
              >
                <Pencil size={14} />
                Edit
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedStaff(item);
                  setConfirmOpen(true);
                }}
                className={`rounded-md px-3 py-1.5 text-sm font-medium text-white ${
                  item.status === "ACTIVE"
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-green-600 hover:bg-green-700"
                }`}
              >
                {item.status === "ACTIVE" ? "Deactivate" : "Activate"}
              </button>
            </div>
          )}
        />
      )}

      {/* Confirmation Modal */}
      <Confirm
        isOpen={confirmOpen}
        title={
          selectedStaff?.status === "ACTIVE"
            ? "Deactivate Staff"
            : "Activate Staff"
        }
        message={
          selectedStaff?.status === "ACTIVE"
            ? `Are you sure you want to deactivate ${selectedStaff.name}?`
            : `Are you sure you want to activate ${selectedStaff?.name}?`
        }
        confirmText={
          updating
            ? "Updating..."
            : selectedStaff?.status === "ACTIVE"
              ? "Yes, Deactivate"
              : "Yes, Activate"
        }
        cancelText="Cancel"
        onConfirm={handleToggleStatus}
        onCancel={() => {
          if (!updating) {
            setConfirmOpen(false);
            setSelectedStaff(null);
          }
        }}
      />
    </div>
  );
}

export default AdminStaff;
