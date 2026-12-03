
import { useEffect, useState } from "react";
import api from "@/lib/api";
import DataTable, { type DataTableColumn } from "@/components/DataTable";
import Modal from "@/components/ui/modal";
import Confirm from "@/components/ui/confirm";
import { useToast } from "@/components/ui/toast";
import ErrorState from "@/components/ErrorState";
import type { Admin } from "@/types/admin.types";
import type { PageResponse } from "@/types/common.types";

type SortDirection = "asc" | "desc";
type AdminRole = "admin" | "super_admin";

function AdminAdmins() {
  const { showToast } = useToast();

  const [admins, setAdmins] = useState<Admin[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [sortBy, setSortBy] = useState<keyof Admin>("name");
  const [sortDirection, setSortDirection] =
    useState<SortDirection>("asc");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formRole, setFormRole] = useState<AdminRole>("admin");
  const [submitting, setSubmitting] = useState(false);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [adminToToggle, setAdminToToggle] = useState<Admin | null>(null);

  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetAdmin, setResetAdmin] = useState<Admin | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetSubmitting, setResetSubmitting] = useState(false);

  const pageSize = 1;

  useEffect(() => {
    const fetchAdmins = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get<PageResponse<Admin>>(
          "/admin/admins",
          {
            params: {
              page,
              page_size: pageSize,
              search,
              role: role || undefined,
              sort_by: sortBy,
              sort_order: sortDirection,
            },
          },
        );

        setAdmins(response.data.items);
        setTotal(response.data.total);
      } catch {
        setError("Unable to load admins. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchAdmins();
  }, [page, search, role, sortBy, sortDirection, retryCount]);

  const resetForm = () => {
    setName("");
    setEmail("");
    setPassword("");
    setFormRole("admin");
    setSelectedAdmin(null);
  };

  const openCreateModal = () => {
    resetForm();
    setModalMode("create");
    setModalOpen(true);
  };

  const openEditModal = (admin: Admin) => {
    setSelectedAdmin(admin);
    setName(admin.name);
    setEmail(admin.email);
    setFormRole(admin.role);
    setPassword("");
    setModalMode("edit");
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    resetForm();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setSubmitting(true);

      if (modalMode === "create") {
        await api.post("/admin/admins", {
          name,
          email,
          password,
          role: formRole,
        });

        showToast("Admin created successfully!", "success");
      } else if (selectedAdmin) {
        await api.patch(`/admin/admins/${selectedAdmin.id}`, {
          name,
          role: formRole,
        });

        showToast("Admin updated successfully!", "success");
      }

      closeModal();
      setPage(1);
      setRetryCount((count) => count + 1);
    } catch {
      showToast(
        modalMode === "create"
          ? "Admin create nahi ho paya. Email already exist ho sakta hai."
          : "Admin update nahi ho paya.",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleConfirm = async () => {
    if (!adminToToggle) return;

    try {
      await api.patch(`/admin/admins/${adminToToggle.id}`, {
        is_active: !adminToToggle.is_active,
      });

      showToast(
        adminToToggle.is_active
          ? "Admin disabled successfully!"
          : "Admin enabled successfully!",
        "success",
      );

      setConfirmOpen(false);
      setAdminToToggle(null);
      setRetryCount((count) => count + 1);
    } catch {
      showToast("Admin status change nahi ho paya.", "error");
    }
  };

  const openResetPasswordModal = (admin: Admin) => {
    setResetAdmin(admin);
    setNewPassword("");
    setConfirmPassword("");
    setResetModalOpen(true);
  };

  const closeResetPasswordModal = () => {
    setResetModalOpen(false);
    setResetAdmin(null);
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleResetPassword = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!resetAdmin) return;

    if (newPassword.length < 8) {
      showToast("Password must be at least 8 characters.", "error");
      return;
    }

    if (newPassword !== confirmPassword) {
      showToast("Passwords do not match.", "error");
      return;
    }

    try {
      setResetSubmitting(true);

      await api.post(
        `/admin/admins/${resetAdmin.id}/reset-password`,
        {
          new_password: newPassword,
        },
      );

      showToast("Admin password reset successfully!", "success");
      closeResetPasswordModal();
    } catch {
      showToast("Admin password reset nahi ho paya.", "error");
    } finally {
      setResetSubmitting(false);
    }
  };

  const columns: DataTableColumn<Admin>[] = [
    { key: "id", header: "ID", sortable: true },
    { key: "name", header: "Name", sortable: true },
    { key: "email", header: "Email", sortable: true },
    { key: "role", header: "Role", sortable: true },
    {
      key: "is_active",
      header: "Status",
      render: (admin) => (
        <span
          className={
            admin.is_active
              ? "font-medium text-green-600"
              : "font-medium text-red-600"
          }
        >
          {admin.is_active ? "Active" : "Inactive"}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Admin Management
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Create, edit and manage admin accounts.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 sm:w-auto"
        >
          + Create Admin
        </button>
      </div>

      {error ? (
        <ErrorState
          message={error}
          onRetry={() => setRetryCount((count) => count + 1)}
        />
      ) : loading ? (
        <div className="flex flex-col items-center justify-center rounded-lg border bg-white py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
          <p className="mt-3 text-sm text-gray-500">Loading admins...</p>
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={admins}
          total={total}
          page={page}
          pageSize={pageSize}
          searchValue={search}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          onPageChange={setPage}
          onSortChange={(key, direction) => {
            setSortBy(key);
            setSortDirection(direction);
            setPage(1);
          }}
          filters={
            <select
              value={role}
              onChange={(event) => {
                setRole(event.target.value);
                setPage(1);
              }}
              className="w-full rounded-md border px-3 py-2 text-sm sm:w-auto"
            >
              <option value="">All roles</option>
              <option value="admin">Admin</option>
              <option value="super_admin">Super Admin</option>
            </select>
          }
          renderActions={(admin) => (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => openEditModal(admin)}
                className="rounded-md border px-3 py-1 text-sm hover:bg-gray-100"
              >
                Edit
              </button>

              <button
                type="button"
                onClick={() => openResetPasswordModal(admin)}
                className="rounded-md border border-blue-200 px-3 py-1 text-sm text-blue-700 hover:bg-blue-50"
              >
                Reset Password
              </button>

              <button
                type="button"
                onClick={() => {
                  setAdminToToggle(admin);
                  setConfirmOpen(true);
                }}
                className={`rounded-md px-3 py-1 text-sm text-white ${
                  admin.is_active
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-green-600 hover:bg-green-700"
                }`}
              >
                {admin.is_active ? "Disable" : "Enable"}
              </button>
            </div>
          )}
          getRowId={(admin) => admin.id}
          loading={false}
          emptyMessage="No admins found."
        />
      )}

      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={modalMode === "create" ? "Create Admin" : "Edit Admin"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Enter admin name"
              required
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter email address"
              required
              disabled={modalMode === "edit"}
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500 disabled:bg-gray-100"
            />
          </div>

          {modalMode === "create" && (
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter password"
                required
                minLength={8}
                className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
              <p className="mt-1 text-xs text-gray-500">
                Password must be at least 8 characters.
              </p>
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Role
            </label>
            <select
              value={formRole}
              onChange={(event) =>
                setFormRole(event.target.value as AdminRole)
              }
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500"
            >
              <option value="admin">Admin</option>
              <option value="super_admin">Super Admin</option>
            </select>
          </div>

          <div className="flex flex-col-reverse justify-end gap-3 pt-2 sm:flex-row">
            <button
              type="button"
              onClick={closeModal}
              disabled={submitting}
              className="rounded-md border px-4 py-2 text-sm hover:bg-gray-100"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {submitting
                ? "Saving..."
                : modalMode === "create"
                  ? "Create Admin"
                  : "Save Changes"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={resetModalOpen}
        onClose={closeResetPasswordModal}
        title="Reset Admin Password"
      >
        <form onSubmit={handleResetPassword} className="space-y-4">
          <p className="text-sm text-gray-600">
            Reset password for <strong>{resetAdmin?.name}</strong>
          </p>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              New Password
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              placeholder="Enter new password"
              required
              minLength={8}
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
            <p className="mt-1 text-xs text-gray-500">
              Password must be at least 8 characters.
            </p>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Confirm New Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Confirm new password"
              required
              minLength={8}
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex flex-col-reverse justify-end gap-3 pt-2 sm:flex-row">
            <button
              type="button"
              onClick={closeResetPasswordModal}
              disabled={resetSubmitting}
              className="rounded-md border px-4 py-2 text-sm hover:bg-gray-100"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={resetSubmitting}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {resetSubmitting ? "Resetting..." : "Reset Password"}
            </button>
          </div>
        </form>
      </Modal>

      <Confirm
        isOpen={confirmOpen}
        title={adminToToggle?.is_active ? "Disable Admin" : "Enable Admin"}
        message={
          adminToToggle?.is_active
            ? `Are you sure you want to disable ${adminToToggle.name}?`
            : `Are you sure you want to enable ${adminToToggle?.name}?`
        }
        confirmText={adminToToggle?.is_active ? "Yes, Disable" : "Yes, Enable"}
        cancelText="Cancel"
        onConfirm={handleToggleConfirm}
        onCancel={() => {
          setConfirmOpen(false);
          setAdminToToggle(null);
        }}
      />
    </div>
  );
}

export default AdminAdmins;
