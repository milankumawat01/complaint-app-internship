
import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Briefcase } from "lucide-react";

import DataTable, {
  type DataTableColumn,
} from "@/components/DataTable";
import Modal from "@/components/ui/modal";
import Confirm from "@/components/ui/confirm";
import { useToast } from "@/components/ui/toast";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";

import {
  getProfessions,
  createProfession,
  updateProfession,
  deleteProfession,
} from "@/services/profession.service";

import type { Profession } from "@/types/admin.types";

function AdminProfessions() {
  const { showToast } = useToast();

  const [professions, setProfessions] = useState<Profession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProfession, setEditingProfession] =
    useState<Profession | null>(null);
  const [professionName, setProfessionName] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [selectedProfession, setSelectedProfession] =
    useState<Profession | null>(null);

  const loadProfessions = useCallback(async () => {
    try {
      setLoading(true);
      setError(false);

      const data = await getProfessions();
      setProfessions(data);
    } catch {
      setError(true);
      showToast("Failed to load professions.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadProfessions();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadProfessions]);

  const filteredProfessions = useMemo(() => {
    return professions.filter((profession) =>
      profession.name.toLowerCase().includes(search.toLowerCase()),
    );
  }, [professions, search]);

  const paginatedProfessions = filteredProfessions.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );

  const openAddModal = () => {
    setEditingProfession(null);
    setProfessionName("");
    setModalOpen(true);
  };

  const openEditModal = (profession: Profession) => {
    setEditingProfession(profession);
    setProfessionName(profession.name);
    setModalOpen(true);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const name = professionName.trim();

    if (!name) {
      showToast("Please enter profession name.", "error");
      return;
    }

    const duplicate = professions.some(
      (profession) =>
        profession.name.toLowerCase() === name.toLowerCase() &&
        profession.id !== editingProfession?.id,
    );

    if (duplicate) {
      showToast("This profession already exists.", "error");
      return;
    }

    try {
      setSaving(true);

      if (editingProfession) {
        await updateProfession(editingProfession.id, name);
        showToast("Profession updated successfully!", "success");
      } else {
        await createProfession(name);
        showToast("Profession added successfully!", "success");
      }

      setModalOpen(false);
      setProfessionName("");
      setEditingProfession(null);
      setPage(1);

      await loadProfessions();
    } catch {
      showToast("Failed to save profession.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedProfession) return;

    try {
      setDeleting(true);

      await deleteProfession(selectedProfession.id);

      showToast("Profession deleted successfully!", "success");
      setDeleteOpen(false);
      setSelectedProfession(null);

      await loadProfessions();
    } catch (error: unknown) {
      const status = (
        error as { response?: { status?: number } }
      ).response?.status;

      if (status === 409) {
        showToast(
          "This profession is assigned to staff and cannot be deleted.",
          "error",
        );
      } else {
        showToast("Failed to delete profession.", "error");
      }
    } finally {
      setDeleting(false);
    }
  };

  const columns: DataTableColumn<Profession>[] = [
    {
      key: "id",
      header: "ID",
    },
    {
      key: "name",
      header: "Profession Name",
      sortable: true,
    },
    {
      key: "is_active",
      header: "Status",
      render: (profession) => (
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            profession.is_active
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {profession.is_active ? "Active" : "Inactive"}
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
            Professions
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage staff professions.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 sm:w-auto"
        >
          <Plus size={18} />
          Add Profession
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-xl border bg-white p-5">
          <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
            <Briefcase size={24} />
          </div>

          <div>
            <p className="text-sm text-gray-500">Total Professions</p>
            <p className="text-2xl font-bold text-gray-800">
              {professions.length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border bg-white p-5">
          <div className="rounded-lg bg-green-100 p-3 text-green-600">
            <Briefcase size={24} />
          </div>

          <div>
            <p className="text-sm text-gray-500">Active Professions</p>
            <p className="text-2xl font-bold text-gray-800">
              {professions.filter((item) => item.is_active).length}
            </p>
          </div>
        </div>
      </div>

      {/* Loading, Error, Empty and Data States */}
      {error ? (
        <ErrorState
          message="Unable to load professions. Please try again."
          onRetry={() => void loadProfessions()}
        />
      ) : loading ? (
        <div className="rounded-xl border bg-white p-10 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
          <p className="mt-3 text-sm text-gray-500">
            Loading professions...
          </p>
        </div>
      ) : filteredProfessions.length === 0 ? (
        search ? (
          <EmptyState />
        ) : (
          <EmptyState />
        )
      ) : (
        <DataTable
          columns={columns}
          data={paginatedProfessions}
          total={filteredProfessions.length}
          page={page}
          pageSize={pageSize}
          searchValue={search}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          onPageChange={setPage}
          getRowId={(profession) => profession.id}
          loading={false}
          emptyMessage="No professions found."
          renderActions={(profession) => (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openEditModal(profession)}
                className="rounded-md p-2 text-blue-600 hover:bg-blue-50"
                title="Edit profession"
              >
                <Pencil size={17} />
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedProfession(profession);
                  setDeleteOpen(true);
                }}
                className="rounded-md p-2 text-red-600 hover:bg-red-50"
                title="Delete profession"
              >
                <Trash2 size={17} />
              </button>
            </div>
          )}
        />
      )}

      {/* Add/Edit Profession Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => {
          if (!saving) setModalOpen(false);
        }}
        title={editingProfession ? "Edit Profession" : "Add Profession"}
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label
              htmlFor="professionName"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Profession Name
            </label>

            <input
              id="professionName"
              type="text"
              value={professionName}
              onChange={(event) => setProfessionName(event.target.value)}
              placeholder="Enter profession name"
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
                : editingProfession
                  ? "Update Profession"
                  : "Add Profession"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <Confirm
        isOpen={deleteOpen}
        title="Delete Profession"
        message={`Are you sure you want to delete "${selectedProfession?.name ?? ""}"?`}
        confirmText={deleting ? "Deleting..." : "Delete"}
        cancelText="Cancel"
        onConfirm={handleDelete}
        onCancel={() => {
          if (!deleting) {
            setDeleteOpen(false);
            setSelectedProfession(null);
          }
        }}
      />
    </div>
  );
}

export default AdminProfessions;
