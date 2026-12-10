
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Pencil,
  Trash2,
  RefreshCw,
  ClipboardList,
  Plus,
  Layers,
  LayoutGrid,
  Table2,
  CalendarDays,
} from "lucide-react";

import DataTable, {
  type DataTableColumn,
} from "@/components/DataTable";
import Modal from "@/components/ui/modal";
import Confirm from "@/components/ui/confirm";
import { useToast } from "@/components/ui/toast";
import BulkAssignmentWizard from "@/components/admin/BulkAssignmentWizard";
import AssignmentBoard from "@/components/admin/AssignmentBoard";

import {
  getTaskAssignments,
  createTaskAssignment,
  updateTaskAssignment,
  deleteTaskAssignment,
  type TaskAssignmentRecord,
  type TaskAssignmentFilters,
} from "@/services/task-assignments.service";

import { getStaff } from "@/services/staff.service";
import { getLocations } from "@/services/locations.service";
import { getSubLocations } from "@/services/subLocations.service";
import { getTimeSlots } from "@/services/timeSlots.service";
import { getTaskTemplates } from "@/services/task-templates.service";

type Option = {
  id: number;
  name: string;
};

type SlotOption = {
  id: number;
  label: string;
};

type SubLocationOption = {
  id: number;
  name: string;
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

type CreateForm = {
  location_id: string;
  sub_location_id: string;
  time_slot_id: string;
  date: string;
  staff_id: string;
  template_id: string;
};

type ViewMode = "table" | "board";

const PAGE_SIZE = 10;

const initialCreateForm: CreateForm = {
  location_id: "",
  sub_location_id: "",
  time_slot_id: "",
  date: "",
  staff_id: "",
  template_id: "",
};

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function AdminTaskAssignments() {
  const { showToast } = useToast();

  const [assignments, setAssignments] = useState<AssignmentRow[]>([]);
  const [boardAssignments, setBoardAssignments] = useState<AssignmentRow[]>([]);

  const [staffOptions, setStaffOptions] = useState<Option[]>([]);
  const [locationOptions, setLocationOptions] = useState<Option[]>([]);
  const [slotOptions, setSlotOptions] = useState<SlotOption[]>([]);
  const [templateOptions, setTemplateOptions] = useState<Option[]>([]);

  const [loading, setLoading] = useState(true);
  const [boardLoading, setBoardLoading] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [boardDate, setBoardDate] = useState(getTodayDate());

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const [dateFilter, setDateFilter] = useState("");
  const [staffFilter, setStaffFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [slotFilter, setSlotFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Create assignment state
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState<CreateForm>(initialCreateForm);
  const [subLocationOptions, setSubLocationOptions] = useState<SubLocationOption[]>([]);
  const [subLocationsLoading, setSubLocationsLoading] = useState(false);
  const [creating, setCreating] = useState(false);

  // Bulk assignment wizard state
  const [bulkOpen, setBulkOpen] = useState(false);

  // Edit assignment state
  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState<AssignmentRow | null>(null);
  const [editForm, setEditForm] = useState<EditForm>({
    date: "",
    staff_id: "",
    time_slot_id: "",
  });
  const [saving, setSaving] = useState(false);

  // Delete assignment state
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState<AssignmentRow | null>(null);

  // Map API records to display rows
  const mapAssignmentRows = useCallback(
    (items: TaskAssignmentRecord[]): AssignmentRow[] => {
      return items.map((item) => {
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
          location_name: location?.name ?? `Location #${item.location_id}`,
          sub_location_name: item.sub_location_id
            ? `Sub-location #${item.sub_location_id}`
            : "-",
          slot_label: slot?.label ?? `Slot #${item.time_slot_id}`,
        };
      });
    },
    [templateOptions, staffOptions, locationOptions, slotOptions],
  );

  // Load dropdown options
  const loadOptions = useCallback(async () => {
    try {
      const [staffRes, locationRes, slotRes, templateRes] =
        await Promise.all([
          getStaff({
            status: "ACTIVE",
            page: 1,
            page_size: 100,
          }),
          getLocations({
            is_active: true,
            page: 1,
            page_size: 100,
          }),
          getTimeSlots(),
          getTaskTemplates({
            is_active: true,
            page: 1,
            page_size: 100,
          }),
        ]);

      setStaffOptions(
        staffRes.items.map((item) => ({
          id: item.id,
          name: item.name,
        })),
      );

      setLocationOptions(
        locationRes.items.map((item) => ({
          id: item.id,
          name: item.name,
        })),
      );

      setSlotOptions(
        slotRes
          .filter((item) => item.is_active)
          .map((item) => ({
            id: item.id,
            label: item.label,
          })),
      );

      setTemplateOptions(
        templateRes.items.map((item) => ({
          id: item.id,
          name: item.name,
        })),
      );
    } catch {
      showToast("Could not load assignment options.", "error");
    }
  }, [showToast]);

  // Load table assignments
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

      setAssignments(mapAssignmentRows(response.items));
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
    mapAssignmentRows,
    showToast,
  ]);

  // Load all assignments for selected board date
  const loadBoardAssignments = useCallback(async () => {
    if (!boardDate) {
      setBoardAssignments([]);
      return;
    }

    setBoardLoading(true);

    try {
      const response = await getTaskAssignments({
        date: boardDate,
        page: 1,
        page_size: 100,
      });

      setBoardAssignments(mapAssignmentRows(response.items));
    } catch {
      showToast("Failed to load assignment board.", "error");
    } finally {
      setBoardLoading(false);
    }
  }, [boardDate, mapAssignmentRows, showToast]);

  useEffect(() => {
    void loadOptions();
  }, [loadOptions]);

  useEffect(() => {
    void loadAssignments();
  }, [loadAssignments]);

  useEffect(() => {
    if (viewMode === "board") {
      void loadBoardAssignments();
    }
  }, [viewMode, loadBoardAssignments]);

  // Search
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

  // Open normal create modal
  const openCreate = () => {
    setCreateForm(initialCreateForm);
    setSubLocationOptions([]);
    setSubLocationsLoading(false);
    setCreateOpen(true);
  };

  // Open create modal from a board cell with prefilled values
  const openBoardAssign = async (
    locationId: number,
    subLocationId: number,
    slotId: number,
  ) => {
    // Set all selected values before opening modal
    setCreateForm({
      location_id: String(locationId),
      sub_location_id: String(subLocationId),
      time_slot_id: String(slotId),
      date: boardDate,
      staff_id: "",
      template_id: "",
    });

    // Clear old sub-location options
    setSubLocationOptions([]);
    setSubLocationsLoading(true);

    // Open modal
    setCreateOpen(true);

    try {
      const response = await getSubLocations(locationId);

      const loadedOptions = response.items.map((item) => ({
        id: item.id,
        name: item.name,
      }));

      // Include selected sub-location even if it is not active
      // so the controlled select can display its selected value.
      const selectedExists = loadedOptions.some(
        (item) => item.id === subLocationId,
      );

      if (!selectedExists) {
        loadedOptions.push({
          id: subLocationId,
          name: `Sub-location #${subLocationId}`,
        });
      }

      setSubLocationOptions(loadedOptions);
    } catch {
      // Keep selected value visible even if loading fails
      setSubLocationOptions([
        {
          id: subLocationId,
          name: `Sub-location #${subLocationId}`,
        },
      ]);

      showToast("Could not load sub-locations.", "error");
    } finally {
      setSubLocationsLoading(false);
    }
  };

  // Load sub-locations when location changes
  const handleLocationChange = async (locationId: string) => {
    setCreateForm((current) => ({
      ...current,
      location_id: locationId,
      sub_location_id: "",
    }));

    setSubLocationOptions([]);

    if (!locationId) return;

    setSubLocationsLoading(true);

    try {
      const response = await getSubLocations(Number(locationId));

      setSubLocationOptions(
        response.items
          .filter((item) => item.is_active)
          .map((item) => ({
            id: item.id,
            name: item.name,
          })),
      );
    } catch {
      showToast("Could not load sub-locations.", "error");
    } finally {
      setSubLocationsLoading(false);
    }
  };

  // Create assignment
  const handleCreate = async () => {
    const {
      location_id,
      sub_location_id,
      time_slot_id,
      date,
      staff_id,
      template_id,
    } = createForm;

    if (
      !location_id ||
      !sub_location_id ||
      !time_slot_id ||
      !date ||
      !staff_id ||
      !template_id
    ) {
      showToast("Please fill all required fields.", "error");
      return;
    }

    setCreating(true);

    try {
      await createTaskAssignment({
        location_id: Number(location_id),
        sub_location_id: Number(sub_location_id),
        time_slot_id: Number(time_slot_id),
        date,
        staff_id: Number(staff_id),
        template_id: Number(template_id),
      });

      showToast("Task assignment created successfully.");
      setCreateOpen(false);
      setCreateForm(initialCreateForm);
      setSubLocationOptions([]);
      setPage(1);

      await loadAssignments();
      await loadBoardAssignments();
    } catch (error: unknown) {
      const status = (
        error as { response?: { status?: number } }
      )?.response?.status;

      if (status === 409) {
        showToast(
          "This task assignment already exists for the selected staff, template, time slot, sub-location and date.",
          "error",
        );
      } else {
        showToast("Could not create task assignment.", "error");
      }
    } finally {
      setCreating(false);
    }
  };

  // Open edit modal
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

  // Update assignment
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
      await loadBoardAssignments();
    } catch {
      showToast(
        "Could not update assignment. It may no longer be pending.",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  // Open delete confirmation
  const openDelete = (item: AssignmentRow) => {
    if (item.status !== "PENDING") {
      showToast("Only pending assignments can be deleted.", "error");
      return;
    }

    setDeleting(item);
    setDeleteOpen(true);
  };

  // Delete assignment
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

      await loadBoardAssignments();
    } catch {
      showToast(
        "Could not delete assignment. It may no longer be pending.",
        "error",
      );
    }
  };

  // Reset filters
  const resetFilters = () => {
    setDateFilter("");
    setStaffFilter("");
    setLocationFilter("");
    setSlotFilter("");
    setStatusFilter("");
    setSearch("");
    setPage(1);
  };

  // Table columns
  const columns: DataTableColumn<AssignmentRow>[] = [
    { key: "id", header: "ID" },
    { key: "template_name", header: "Task Template" },
    { key: "staff_name", header: "Staff" },
    { key: "location_name", header: "Location" },
    { key: "sub_location_name", header: "Sub-location" },
    { key: "slot_label", header: "Time Slot" },
    { key: "date", header: "Date" },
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
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardList className="text-blue-600" size={26} />
            <h1 className="text-2xl font-bold text-gray-900">
              Task Assignments
            </h1>
          </div>

          <p className="mt-1 text-sm text-gray-500">
            View, filter, create and manage assigned tasks.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setBulkOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100"
          >
            <Layers size={16} />
            Bulk Assign
          </button>

          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Plus size={16} />
            Create Assignment
          </button>

          <button
            type="button"
            onClick={() => {
              void loadAssignments();
              void loadBoardAssignments();
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      {/* View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-3">
        <div>
          <h2 className="font-semibold text-gray-900">Assignment View</h2>
          <p className="text-xs text-gray-500">
            Switch between table and daily board.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${
              viewMode === "table"
                ? "bg-blue-600 text-white"
                : "border text-gray-700 hover:bg-gray-50"
            }`}
          >
            <Table2 size={16} />
            Table View
          </button>

          <button
            type="button"
            onClick={() => setViewMode("board")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${
              viewMode === "board"
                ? "bg-blue-600 text-white"
                : "border text-gray-700 hover:bg-gray-50"
            }`}
          >
            <LayoutGrid size={16} />
            Board View
          </button>
        </div>
      </div>

      {viewMode === "table" ? (
        <>
          {/* Filters */}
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
                  <option key={item.id} value={String(item.id)}>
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
                  <option key={item.id} value={String(item.id)}>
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
                  <option key={item.id} value={String(item.id)}>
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

          {/* Assignments Table */}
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
        </>
      ) : (
        <>
          {/* Board Date Selector */}
          <div className="flex flex-wrap items-end justify-between gap-3 rounded-xl border bg-white p-4">
            <div>
              <label className="mb-1 flex items-center gap-2 text-sm font-medium text-gray-700">
                <CalendarDays size={16} />
                Select Board Date
              </label>

              <input
                type="date"
                value={boardDate}
                onChange={(event) => setBoardDate(event.target.value)}
                className="rounded-md border px-3 py-2 text-sm"
              />
            </div>

            <button
              type="button"
              onClick={() => void loadBoardAssignments()}
              disabled={boardLoading}
              className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={boardLoading ? "animate-spin" : ""}
              />
              Refresh Board
            </button>
          </div>

          {/* Assignment Board */}
          <AssignmentBoard
            locations={locationOptions}
            slots={slotOptions}
            assignments={boardAssignments.map((item) => ({
              id: item.id,
              template_name: item.template_name,
              staff_name: item.staff_name,
              location_id: item.location_id,
              sub_location_id: item.sub_location_id,
              time_slot_id: item.time_slot_id,
              status: item.status,
            }))}
            selectedDate={boardDate}
            loading={boardLoading}
            onAssign={openBoardAssign}
          />
        </>
      )}

      {/* Bulk Assignment Wizard */}
      <BulkAssignmentWizard
        isOpen={bulkOpen}
        onClose={() => setBulkOpen(false)}
        staffOptions={staffOptions}
        locationOptions={locationOptions}
        slotOptions={slotOptions}
        templateOptions={templateOptions}
        onSuccess={async () => {
          setPage(1);
          await loadAssignments();
          await loadBoardAssignments();
        }}
      />

      {/* Create Assignment Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => {
          setCreateOpen(false);
          setCreateForm(initialCreateForm);
          setSubLocationOptions([]);
          setSubLocationsLoading(false);
        }}
        title="Create Task Assignment"
      >
        <div className="space-y-4">
          {/* Location */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Location *
            </label>

            <select
              value={createForm.location_id}
              onChange={(event) =>
                void handleLocationChange(event.target.value)
              }
              className="w-full rounded-md border px-3 py-2 text-sm"
            >
              <option value="">Select Location</option>

              {createForm.location_id &&
                !locationOptions.some(
                  (item) => String(item.id) === createForm.location_id,
                ) && (
                  <option value={createForm.location_id}>
                    Location #{createForm.location_id}
                  </option>
                )}

              {locationOptions.map((item) => (
                <option key={item.id} value={String(item.id)}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sub-location */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Sub-location *
            </label>

            <select
              value={createForm.sub_location_id}
              onChange={(event) =>
                setCreateForm((current) => ({
                  ...current,
                  sub_location_id: event.target.value,
                }))
              }
              disabled={!createForm.location_id || subLocationsLoading}
              className="w-full rounded-md border px-3 py-2 text-sm disabled:bg-gray-100"
            >
              <option value="">
                {subLocationsLoading
                  ? "Loading sub-locations..."
                  : "Select Sub-location"}
              </option>

              {createForm.sub_location_id &&
                !subLocationOptions.some(
                  (item) =>
                    String(item.id) === createForm.sub_location_id,
                ) && (
                  <option value={createForm.sub_location_id}>
                    Sub-location #{createForm.sub_location_id}
                  </option>
                )}

              {subLocationOptions.map((item) => (
                <option key={item.id} value={String(item.id)}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          {/* Time Slot */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Time Slot *
            </label>

            <select
              value={createForm.time_slot_id}
              onChange={(event) =>
                setCreateForm((current) => ({
                  ...current,
                  time_slot_id: event.target.value,
                }))
              }
              className="w-full rounded-md border px-3 py-2 text-sm"
            >
              <option value="">Select Time Slot</option>

              {createForm.time_slot_id &&
                !slotOptions.some(
                  (item) => String(item.id) === createForm.time_slot_id,
                ) && (
                  <option value={createForm.time_slot_id}>
                    Time Slot #{createForm.time_slot_id}
                  </option>
                )}

              {slotOptions.map((item) => (
                <option key={item.id} value={String(item.id)}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          {/* Date */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Date *
            </label>

            <input
              type="date"
              value={createForm.date}
              onChange={(event) =>
                setCreateForm((current) => ({
                  ...current,
                  date: event.target.value,
                }))
              }
              className="w-full rounded-md border px-3 py-2 text-sm"
            />
          </div>

          {/* Staff */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Staff *
            </label>

            <select
              value={createForm.staff_id}
              onChange={(event) =>
                setCreateForm((current) => ({
                  ...current,
                  staff_id: event.target.value,
                }))
              }
              className="w-full rounded-md border px-3 py-2 text-sm"
            >
              <option value="">Select Staff</option>
              {staffOptions.map((item) => (
                <option key={item.id} value={String(item.id)}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          {/* Task Template */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Task Template *
            </label>

            <select
              value={createForm.template_id}
              onChange={(event) =>
                setCreateForm((current) => ({
                  ...current,
                  template_id: event.target.value,
                }))
              }
              className="w-full rounded-md border px-3 py-2 text-sm"
            >
              <option value="">Select Task Template</option>
              {templateOptions.map((item) => (
                <option key={item.id} value={String(item.id)}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setCreateOpen(false);
                setCreateForm(initialCreateForm);
                setSubLocationOptions([]);
                setSubLocationsLoading(false);
              }}
              disabled={creating}
              className="rounded-md border px-4 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() => void handleCreate()}
              disabled={creating || subLocationsLoading}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {creating ? "Creating..." : "Create Assignment"}
            </button>
          </div>
        </div>
      </Modal>

      {/* Edit Assignment Modal */}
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
                <option key={item.id} value={String(item.id)}>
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
                <option key={item.id} value={String(item.id)}>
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

      {/* Delete Confirmation */}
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
