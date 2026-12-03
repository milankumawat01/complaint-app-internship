
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  createLocation,
  deleteLocation,
  getLocations,
  updateLocation,
  updateLocationStatus,
  type Location,
  type LocationFormData,
} from "@/services/locations.service";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import Modal from "@/components/ui/modal";
import Confirm from "@/components/ui/confirm";
import { useToast } from "@/components/ui/toast";

function AdminLocations() {
  const navigate = useNavigate();

  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 10;

  const [modalOpen, setModalOpen] = useState(false);
  const [editingLocation, setEditingLocation] =
    useState<Location | null>(null);

  const [form, setForm] = useState<LocationFormData>({
    name: "",
    latitude: 0,
    longitude: 0,
  });

  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { showToast } = useToast();

  const fetchLocations = useCallback(async () => {
    try {
      setLoading(true);
      setError(false);

      const response = await getLocations({
        search: search || undefined,
        page,
        page_size: pageSize,
      });

      setLocations(response.items);
      setTotal(response.total);
    } catch {
      setError(true);
      showToast("Unable to load locations.", "error");
    } finally {
      setLoading(false);
    }
  }, [search, page, retryCount, showToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchLocations();
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchLocations]);

  const openCreateModal = () => {
    setEditingLocation(null);
    setForm({
      name: "",
      latitude: 0,
      longitude: 0,
    });
    setModalOpen(true);
  };

  const openEditModal = (location: Location) => {
    setEditingLocation(location);
    setForm({
      name: location.name,
      latitude: location.latitude,
      longitude: location.longitude,
    });
    setModalOpen(true);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.name.trim()) {
      showToast("Please enter location name.", "error");
      return;
    }

    if (
      !Number.isFinite(form.latitude) ||
      form.latitude < -90 ||
      form.latitude > 90
    ) {
      showToast("Latitude must be between -90 and 90.", "error");
      return;
    }

    if (
      !Number.isFinite(form.longitude) ||
      form.longitude < -180 ||
      form.longitude > 180
    ) {
      showToast("Longitude must be between -180 and 180.", "error");
      return;
    }

    try {
      setSaving(true);

      if (editingLocation) {
        await updateLocation(editingLocation.id, {
          ...form,
          name: form.name.trim(),
        });
        showToast("Location updated successfully!", "success");
      } else {
        await createLocation({
          ...form,
          name: form.name.trim(),
        });
        showToast("Location created successfully!", "success");
        setPage(1);
      }

      setModalOpen(false);
      await fetchLocations();
    } catch {
      showToast("Unable to save location. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (location: Location) => {
    try {
      await updateLocationStatus(location.id, !location.is_active);
      showToast(
        `Location ${location.is_active ? "deactivated" : "activated"} successfully!`,
        "success",
      );
      await fetchLocations();
    } catch {
      showToast("Unable to update location status.", "error");
    }
  };

  const handleDelete = async () => {
    if (deleteId === null) return;

    try {
      await deleteLocation(deleteId);
      showToast("Location deleted successfully!", "success");
      setDeleteId(null);
      await fetchLocations();
    } catch {
      showToast(
        "Unable to delete location. It may have sub-locations.",
        "error",
      );
      setDeleteId(null);
    }
  };

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Locations
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage locations, coordinates and their status.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="w-full rounded-md bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 sm:w-auto"
        >
          + Add Location
        </button>
      </div>

      <div className="rounded-lg border bg-white p-4">
        <input
          type="text"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder="Search locations..."
          className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500"
        />
      </div>

      {loading ? (
        <div className="flex justify-center rounded-lg border bg-white p-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      ) : error ? (
        <ErrorState
          message="Unable to load locations. Please try again."
          onRetry={() => setRetryCount((count) => count + 1)}
        />
      ) : locations.length === 0 ? (
        <EmptyState
          title="No locations found"
          message="Add a new location or change your search."
        />
      ) : (
        <>
          <div className="overflow-hidden rounded-lg border bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Name</th>
                    <th className="px-5 py-3 font-semibold">Latitude</th>
                    <th className="px-5 py-3 font-semibold">Longitude</th>
                    <th className="px-5 py-3 font-semibold">Sub-locations</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {locations.map((location) => (
                    <tr key={location.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4 font-medium text-gray-900">
                        {location.name}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {location.latitude}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {location.longitude}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {location.sub_locations?.length ?? 0}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            location.is_active
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {location.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() =>
                              navigate(`/admin/locations/${location.id}`)
                            }
                            className="rounded border px-3 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
                          >
                            View Details
                          </button>

                          <button
                            onClick={() => openEditModal(location)}
                            className="rounded border px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleToggleStatus(location)}
                            className="rounded border px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
                          >
                            {location.is_active ? "Deactivate" : "Activate"}
                          </button>

                          <button
                            onClick={() => setDeleteId(location.id)}
                            className="rounded border px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-500">
              Showing {locations.length} of {total} locations
            </p>

            <div className="flex items-center gap-3">
              <button
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-md border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm text-gray-600">
                Page {page} of {Math.max(1, totalPages)}
              </span>

              <button
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-md border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingLocation ? "Edit Location" : "Add Location"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Location Name
            </label>
            <input
              required
              type="text"
              value={form.name}
              onChange={(event) =>
                setForm({ ...form, name: event.target.value })
              }
              placeholder="Enter location name"
              className="w-full rounded-md border px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Latitude
            </label>
            <input
              required
              type="number"
              step="any"
              min="-90"
              max="90"
              value={form.latitude}
              onChange={(event) =>
                setForm({
                  ...form,
                  latitude: Number(event.target.value),
                })
              }
              className="w-full rounded-md border px-3 py-2 text-sm"
            />
            <p className="mt-1 text-xs text-gray-500">
              Valid range: -90 to 90
            </p>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Longitude
            </label>
            <input
              required
              type="number"
              step="any"
              min="-180"
              max="180"
              value={form.longitude}
              onChange={(event) =>
                setForm({
                  ...form,
                  longitude: Number(event.target.value),
                })
              }
              className="w-full rounded-md border px-3 py-2 text-sm"
            />
            <p className="mt-1 text-xs text-gray-500">
              Valid range: -180 to 180
            </p>
          </div>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-md border px-4 py-2 text-sm"
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingLocation
                  ? "Update Location"
                  : "Create Location"}
            </button>
          </div>
        </form>
      </Modal>

      <Confirm
        isOpen={deleteId !== null}
        title="Delete Location"
        message="Are you sure you want to delete this location? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

export default AdminLocations;
