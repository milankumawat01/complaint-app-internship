
import { useCallback, useEffect, useMemo, useState } from "react";
import { Pencil, Trash2, RefreshCw, ClipboardList } from "lucide-react";

import api from "@/lib/api";
import DataTable, {
  type DataTableColumn,
} from "@/components/DataTable";
import Modal from "@/components/ui/modal";
import Confirm from "@/components/ui/confirm";
import { useToast } from "@/components/ui/toast";

import {
  getTaskAssignments,
  updateTaskAssignment,
  deleteTaskAssignment,
  type TaskAssignmentRecord,
  type TaskAssignmentFilters,
} from "@/services/task-assignments.service";

type Option = {
  id: number;
  name: string;
};

type SlotOption = {
  id: number;
  label: string;
};

type AssignmentRow = TaskAssignmentRecord & {
  template_name: string;
  staff_name: string;
  location_name: string;
  sub_location_name: string;
  slot_label: string;
};

type EditForm = {
  date: string;
  staff_id: string;
  time_slot_id: string;
};

const PAGE_SIZE = 10;

function getItems<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];

  if (
    data &&
    typeof data === "object" &&
    "items" in data &&
    Array.isArray(data.items)
  ) {
    return data.items as T[];
  }

  return [];
}

function AdminTaskAssignments() {
  const { showToast } = useToast();

  const [assignments, setAssignments] = useState<AssignmentRow[]>([]);
  const [staffOptions, setStaffOptions] = useState<Option[]>([]);
  const [locationOptions, setLocationOptions] = useState<Option[]>([]);
  const [slotOptions, setSlotOptions] = useState<SlotOption[]>([]);
  const [templateOptions, setTemplateOptions] = useState<Option[]>([]);

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const [dateFilter, setDateFilter] = useState("");
  const [staffFilter, setStaffFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [slotFilter, setSlotFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState<AssignmentRow | null>(null);
  const [editForm, setEditForm] = useState<EditForm>({
    date: "",
    staff_id: "",
    time_slot_id: "",
  });
  const [saving, setSaving] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState<AssignmentRow | null>(null);

  const loadOptions = useCallback(async () => {
    try {
      const [staffRes, locationRes, slotRes, templateRes] =
        await Promise.all([
          api.get("/admin/staff", {
            params: { page: 1, page_size: 100 },
          }),
          api.get("/admin/locations", {
            params: { page: 1, page_size: 100 },
          }),
          api.get("/staff/time-slots"),
          api.get("/admin/task-templates", {
            params: { page: 1, page_size: 100 },
          }),
        ]);

      setStaffOptions(
        getItems<{ id: number; name: string }>(staffRes.data).map(
          (item) => ({ id: item.id, name: item.name }),
        ),
      );

      setLocationOptions(
        getItems<{ id: number; name: string }>(locationRes.data).map(
          (item) => ({ id: item.id, name: item.name }),
        ),
      );

      setSlotOptions(
        getItems<{ id: number; label: string }>(slotRes.data),
      );

      setTemplateOptions(
        getItems<{ id: number; name: string }>(templateRes.data).map(
          (item) => ({ id: item.id, name: item.name }),
        ),
      );
    } catch {
      showToast("Could not load filter options.", "error");
    }
  }, [showToast]);

  const loadAssignments = useCallback(async () => {
    setLoading(true);

    try {
      const filters: TaskAssignmentFilters = {
        page,
        page_size: PAGE_SIZE,
      };

      if (dateFilter) filters.date = dateFilter;
      if (staffFilter) filters.staff_id = Number(staffFilter);
      if (locationFilter) filters.location_id = Number(locationFilter);
      if (slotFilter) filters.time_slot_id = Number(slotFilter);
      if (statusFilter) filters.status = statusFilter;

      const response = await getTaskAssignments(filters);

      const rows: AssignmentRow[] = response.items.map((item) => {
        const template = templateOptions.find(
          (option) => option.id === item.template_id,
        );
        const staff = staffOptions.find(
          (option) => option.id === item.staff_id,
        );
        const location = locationOptions.find(
          (option) => option.id === item.location_id,
        );
        const slot = slotOptions.find(
          (option) => option.id === item.time_slot_id,
        );

        return {
          ...item,
          template_name: template?.name ?? `Template #${item.template_id}`,
          staff_name: staff?.name ?? `Staff #${item.staff_id}`,
          location_name:
            location?.name ?? `Location #${item.location_id}`,
          sub_location_name: item.sub_location_id
            ? `Sub-location #${item.sub_location_id}`
            : "-",
          slot_label: slot?.label ?? `Slot #${item.time_slot_id}`,
        };
      });

      setAssignments(rows);
      setTotal(response.total);
    } catch {
      showToast("Failed to load task assignments.", "error");
    } finally {
      setLoading(false);
    }
  }, [
    page,
    dateFilter,
    staffFilter,
    locationFilter,
    slotFilter,
    statusFilter,
    templateOptions,
    staffOptions,
    locationOptions,
    slotOptions,
    showToast,
  ]);

  useEffect(() => {
    void loadOptions();
  }, [loadOptions]);

  useEffect(() => {
    void loadAssignments();
  }, [loadAssignments]);

  const filteredAssignments = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return assignments;

    return assignments.filter((item) =>
      [
        item.template_name,
        item.staff_name,
        item.location_name,
        item.sub_location_name,
        item.slot_label,
        item.date,
        item.status,
      ].some((value) => value.toLowerCase().includes(query)),
    );
  }, [assignments, search]);

  const openEdit = (item: AssignmentRow) => {
    if (item.status !== "PENDING") {
      showToast("Only pending assignments can be edited.", "error");
      return;
    }

    setEditing(item);
    setEditForm({
      date: item.date,
      staff_id: String(item.staff_id),
      time_slot_id: String(item.time_slot_id),
    });
    setEditOpen(true);
  };

  const handleUpdate = async () => {
    if (!editing) return;

    if (!editForm.date || !editForm.staff_id || !editForm.time_slot_id) {
      showToast("Please fill all required fields.", "error");
      return;
    }

    setSaving(true);

    try {
      await updateTaskAssignment(editing.id, {
        date: editForm.date,
        staff_id: Number(editForm.staff_id),
        time_slot_id: Number(editForm.time_slot_id),
      });

      showToast("Task assignment updated successfully.");
      setEditOpen(false);
      setEditing(null);
      await loadAssignments();
    } catch {
      showToast("Could not update assignment. It may no longer be pending.", "error");
    } finally {
      setSaving(false);
    }
  };

  const openDelete = (item: AssignmentRow) => {
    if (item.status !== "PENDING") {
      showToast("Only pending assignments can be deleted.", "error");
      return;
    }

    setDeleting(item);
    setDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!deleting) return;

    try {
      await deleteTaskAssignment(deleting.id);
      showToast("Task assignment deleted successfully.");
      setDeleteOpen(false);
      setDeleting(null);

      if (assignments.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await loadAssignments();
      }
    } catch {
      showToast("Could not delete assignment. It may no longer be pending.", "error");
    }
  };

  const resetFilters = () => {
    setDateFilter("");
    setStaffFilter("");
    setLocationFilter("");
    setSlotFilter("");
    setStatusFilter("");
    setSearch("");
    setPage(1);
  };

  const columns: DataTableColumn<AssignmentRow>[] = [
    {
      key: "id",
      header: "ID",
    },
    {
      key: "template_name",
      header: "Task Template",
    },
    {
      key: "staff_name",
      header: "Staff",
    },
    {
      key: "location_name",
      header: "Location",
    },
    {
      key: "sub_location_name",
      header: "Sub-location",
    },
    {
      key: "slot_label",
      header: "Time Slot",
    },
    {
      key: "date",
      header: "Date",
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            row.status === "PENDING"
              ? "bg-yellow-100 text-yellow-800"
              : row.status === "IN_PROGRESS"
                ? "bg-blue-100 text-blue-800"
                : "bg-green-100 text-green-800"
          }`}
        >
          {row.status.replace("_", " ")}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardList className="text-blue-600" size={26} />
            <h1 className="text-2xl font-bold text-gray-900">
              Task Assignments
            </h1>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            View, filter, edit and manage assigned tasks.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadAssignments()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-xl border bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Date
          </label>
          <input
            type="date"
            value={dateFilter}
            onChange={(event) => {
              setDateFilter(event.target.value);
              setPage(1);
            }}
            className="w-full rounded-md border px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Staff
          </label>
          <select
            value={staffFilter}
            onChange={(event) => {
              setStaffFilter(event.target.value);
              setPage(1);
            }}
            className="w-full rounded-md border px-3 py-2 text-sm"
          >
            <option value="">All Staff</option>
            {staffOptions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Location
          </label>
          <select
            value={locationFilter}
            onChange={(event) => {
              setLocationFilter(event.target.value);
              setPage(1);
            }}
            className="w-full rounded-md border px-3 py-2 text-sm"
          >
            <option value="">All Locations</option>
            {locationOptions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Time Slot
          </label>
          <select
            value={slotFilter}
            onChange={(event) => {
              setSlotFilter(event.target.value);
              setPage(1);
            }}
            className="w-full rounded-md border px-3 py-2 text-sm"
          >
            <option value="">All Slots</option>
            {slotOptions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Status
          </label>
          <select
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setPage(1);
            }}
            className="w-full rounded-md border px-3 py-2 text-sm"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>

        <div className="sm:col-span-2 lg:col-span-5">
          <button
            type="button"
            onClick={resetFilters}
            className="rounded-md border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Reset Filters
          </button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredAssignments}
        total={total}
        page={page}
        pageSize={PAGE_SIZE}
        searchValue={search}
        onSearchChange={setSearch}
        onPageChange={setPage}
        loading={loading}
        getRowId={(row) => row.id}
        emptyMessage="No task assignments found."
        renderActions={(row) => (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openEdit(row)}
              disabled={row.status !== "PENDING"}
              title={
                row.status === "PENDING"
                  ? "Edit assignment"
                  : "Only pending assignments can be edited"
              }
              className="rounded-md p-2 text-blue-600 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <Pencil size={17} />
            </button>

            <button
              type="button"
              onClick={() => openDelete(row)}
              disabled={row.status !== "PENDING"}
              title={
                row.status === "PENDING"
                  ? "Delete assignment"
                  : "Only pending assignments can be deleted"
              }
              className="rounded-md p-2 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <Trash2 size={17} />
            </button>
          </div>
        )}
      />

      <Modal
        isOpen={editOpen}
        onClose={() => {
          setEditOpen(false);
          setEditing(null);
        }}
        title="Edit Task Assignment"
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Task Template
            </label>
            <input
              value={
                editing
                  ? templateOptions.find(
                      (item) => item.id === editing.template_id,
                    )?.name ?? `Template #${editing.template_id}`
                  : ""
              }
              disabled
              className="w-full rounded-md border bg-gray-100 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Date *
            </label>
            <input
              type="date"
              value={editForm.date}
              onChange={(event) =>
                setEditForm((current) => ({
                  ...current,
                  date: event.target.value,
                }))
              }
              className="w-full rounded-md border px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Staff *
            </label>
            <select
              value={editForm.staff_id}
              onChange={(event) =>
                setEditForm((current) => ({
                  ...current,
                  staff_id: event.target.value,
                }))
              }
              className="w-full rounded-md border px-3 py-2 text-sm"
            >
              <option value="">Select Staff</option>
              {staffOptions.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Time Slot *
            </label>
            <select
              value={editForm.time_slot_id}
              onChange={(event) =>
                setEditForm((current) => ({
                  ...current,
                  time_slot_id: event.target.value,
                }))
              }
              className="w-full rounded-md border px-3 py-2 text-sm"
            >
              <option value="">Select Time Slot</option>
              {slotOptions.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setEditOpen(false)}
              className="rounded-md border px-4 py-2 text-sm hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() => void handleUpdate()}
              disabled={saving}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </Modal>

      <Confirm
        isOpen={deleteOpen}
        title="Delete Task Assignment"
        message={`Are you sure you want to delete assignment #${deleting?.id ?? ""}? This action cannot be undone.`}
        confirmText="Delete"
        onConfirm={() => void handleDelete()}
        onCancel={() => {
          setDeleteOpen(false);
          setDeleting(null);
        }}
      />
    </div>
  );
}

export default AdminTaskAssignments;
