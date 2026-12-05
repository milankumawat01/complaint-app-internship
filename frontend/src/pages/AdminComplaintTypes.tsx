
import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Tags } from "lucide-react";

import DataTable, { type DataTableColumn } from "@/components/DataTable";
import Modal from "@/components/ui/modal";
import Confirm from "@/components/ui/confirm";
import { useToast } from "@/components/ui/toast";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";

import {
  getComplaintTypes,
  createComplaintType,
  updateComplaintType,
  deleteComplaintType,
} from "@/services/complaint-types.service";

import type { ComplaintType } from "@/types/admin.types";

function AdminComplaintTypes() {
  const { showToast } = useToast();

  const [complaintTypes, setComplaintTypes] = useState<ComplaintType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [modalOpen, setModalOpen] = useState(false);
  const [editingType, setEditingType] = useState<ComplaintType | null>(null);
  const [typeName, setTypeName] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [selectedType, setSelectedType] = useState<ComplaintType | null>(null);

  const loadComplaintTypes = useCallback(async () => {
    try {
      setLoading(true);
      setError(false);

      const data = await getComplaintTypes();
      setComplaintTypes(data);
    } catch {
      setError(true);
      showToast("Failed to load complaint types.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadComplaintTypes();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadComplaintTypes]);

  const filteredTypes = useMemo(() => {
    return complaintTypes.filter((item) =>
      item.name.toLowerCase().includes(search.toLowerCase()),
    );
  }, [complaintTypes, search]);

  const paginatedTypes = filteredTypes.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );

  const openAddModal = () => {
    setEditingType(null);
    setTypeName("");
    setModalOpen(true);
  };

  const openEditModal = (item: ComplaintType) => {
    setEditingType(item);
    setTypeName(item.name);
    setModalOpen(true);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const name = typeName.trim();

    if (!name) {
      showToast("Please enter complaint type name.", "error");
      return;
    }

    const duplicate = complaintTypes.some(
      (item) =>
        item.name.toLowerCase() === name.toLowerCase() &&
        item.id !== editingType?.id,
    );

    if (duplicate) {
      showToast("This complaint type already exists.", "error");
      return;
    }

    try {
      setSaving(true);

      if (editingType) {
        await updateComplaintType(editingType.id, name);
        showToast("Complaint type updated successfully!", "success");
      } else {
        await createComplaintType(name);
        showToast("Complaint type added successfully!", "success");
      }

      setModalOpen(false);
      setTypeName("");
      setEditingType(null);
      setPage(1);

      await loadComplaintTypes();
    } catch {
      showToast("Failed to save complaint type.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedType) return;

    try {
      setDeleting(true);

      await deleteComplaintType(selectedType.id);

      showToast("Complaint type deleted successfully!", "success");
      setDeleteOpen(false);
      setSelectedType(null);

      await loadComplaintTypes();
    } catch (error: unknown) {
      const status = (
        error as { response?: { status?: number } }
      ).response?.status;

      if (status === 409) {
        showToast(
          "This complaint type is already used in a complaint and cannot be deleted.",
          "error",
        );
      } else {
        showToast("Failed to delete complaint type.", "error");
      }
    } finally {
      setDeleting(false);
    }
  };

  const columns: DataTableColumn<ComplaintType>[] = [
    {
      key: "id",
      header: "ID",
    },
    {
      key: "name",
      header: "Complaint Type Name",
      sortable: true,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Complaint Types
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage the types of complaints residents can submit.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 sm:w-auto"
        >
          <Plus size={18} />
          Add Complaint Type
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-xl border bg-white p-5">
          <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
            <Tags size={24} />
          </div>

          <div>
            <p className="text-sm text-gray-500">Total Complaint Types</p>
            <p className="text-2xl font-bold text-gray-800">
              {complaintTypes.length}
            </p>
          </div>
        </div>
      </div>

      {error ? (
        <ErrorState
          message="Unable to load complaint types. Please try again."
          onRetry={() => void loadComplaintTypes()}
        />
      ) : loading ? (
        <div className="rounded-xl border bg-white p-10 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
          <p className="mt-3 text-sm text-gray-500">
            Loading complaint types...
          </p>
        </div>
      ) : filteredTypes.length === 0 ? (
        <EmptyState />
      ) : (
        <DataTable
          columns={columns}
          data={paginatedTypes}
          total={filteredTypes.length}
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
          emptyMessage="No complaint types found."
          renderActions={(item) => (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openEditModal(item)}
                className="rounded-md p-2 text-blue-600 hover:bg-blue-50"
                title="Edit complaint type"
              >
                <Pencil size={17} />
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedType(item);
                  setDeleteOpen(true);
                }}
                className="rounded-md p-2 text-red-600 hover:bg-red-50"
                title="Delete complaint type"
              >
                <Trash2 size={17} />
              </button>
            </div>
          )}
        />
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => {
          if (!saving) setModalOpen(false);
        }}
        title={editingType ? "Edit Complaint Type" : "Add Complaint Type"}
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label
              htmlFor="complaintTypeName"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Complaint Type Name
            </label>

            <input
              id="complaintTypeName"
              type="text"
              value={typeName}
              onChange={(event) => setTypeName(event.target.value)}
              placeholder="Enter complaint type name"
              maxLength={100}
              required
              className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
            <button
              type="button"
              disabled={saving}
              onClick={() => setModalOpen(false)}
              className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingType
                  ? "Update Complaint Type"
                  : "Add Complaint Type"}
            </button>
          </div>
        </form>
      </Modal>

      <Confirm
        isOpen={deleteOpen}
        title="Delete Complaint Type"
        message={`Are you sure you want to delete "${selectedType?.name ?? ""}"?`}
        confirmText={deleting ? "Deleting..." : "Delete"}
        cancelText="Cancel"
        onConfirm={handleDelete}
        onCancel={() => {
          if (!deleting) {
            setDeleteOpen(false);
            setSelectedType(null);
          }
        }}
      />
    </div>
  );
}

export default AdminComplaintTypes;
