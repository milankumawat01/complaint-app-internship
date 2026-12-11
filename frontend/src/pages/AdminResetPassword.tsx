
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, LockKeyhole, RefreshCw } from "lucide-react";

import api from "@/lib/api";
import { useToast } from "@/components/ui/toast";
import ErrorState from "@/components/ErrorState";
import type { Admin } from "@/types/admin.types";
import type { PageResponse } from "@/types/common.types";

function AdminResetPassword() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [admins, setAdmins] = useState<Admin[]>([]);
  const [adminId, setAdminId] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [reloadKey, setReloadKey] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    let active = true;

    const fetchAdmins = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get<PageResponse<Admin>>(
          "/admin/admins",
          {
            params: {
              page: 1,
              page_size: 100,
            },
          },
        );

        if (active) {
          setAdmins(response.data.items ?? []);
        }
      } catch {
        if (active) {
          setError("Unable to load admin list. Please try again.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void fetchAdmins();

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const passwordsMismatch =
    confirmPassword.length > 0 &&
    newPassword !== confirmPassword;

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (submitting) return;

    if (!adminId) {
      showToast("Please select an admin.", "error");
      return;
    }

    if (newPassword.length < 8) {
      showToast("Password must be at least 8 characters.", "error");
      return;
    }

    if (newPassword !== confirmPassword) {
      showToast("Passwords do not match.", "error");
      return;
    }

    try {
      setSubmitting(true);

      await api.post(
        `/admin/admins/${adminId}/reset-password`,
        {
          new_password: newPassword,
        },
      );

      showToast("Admin password reset successfully!", "success");

      setAdminId("");
      setNewPassword("");
      setConfirmPassword("");
      setShowPassword(false);
      setShowConfirmPassword(false);
    } catch {
      showToast("Unable to reset admin password. Please try again.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-64 w-full flex-col items-center justify-center rounded-xl border bg-white">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
        <p className="mt-3 text-sm text-gray-500">
          Loading admin accounts...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <ErrorState
          message={error}
          onRetry={() => setReloadKey((current) => current + 1)}
        />

        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setReloadKey((current) => current + 1)}
            className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium hover:bg-gray-50"
          >
            <RefreshCw size={15} />
            Retry loading admins
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Reset Admin Password
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Set a new password for an existing admin account.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-500">
          <LockKeyhole size={18} />
          <span>{admins.length} admin account(s)</span>
        </div>
      </div>

      {admins.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-white px-5 py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
            <LockKeyhole className="text-gray-500" size={22} />
          </div>

          <h3 className="mt-4 font-semibold text-gray-800">
            No admins found
          </h3>

          <p className="mx-auto mt-1 max-w-md text-sm text-gray-500">
            There are no admin accounts available. Create an admin account
            before resetting its password.
          </p>

          <button
            type="button"
            onClick={() => navigate("/admin/admins")}
            className="mt-5 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Go to Admins
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="w-full space-y-6 rounded-xl border bg-white p-4 shadow-sm sm:p-6 lg:p-8"
        >
          <div className="border-b pb-4">
            <h3 className="font-semibold text-gray-800">
              Password details
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Select the admin account and enter the new password.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="lg:col-span-2">
              <label
                htmlFor="adminId"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Select Admin <span className="text-red-500">*</span>
              </label>

              <select
                id="adminId"
                name="adminId"
                value={adminId}
                onChange={(event) => setAdminId(event.target.value)}
                required
                disabled={submitting}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
              >
                <option value="">Choose an admin</option>

                {admins.map((admin) => (
                  <option key={admin.id} value={admin.id}>
                    {admin.name} ({admin.email})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="newPassword"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                New Password <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <input
                  id="newPassword"
                  name="newPassword"
                  type={showPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder="Enter new password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  disabled={submitting}
                  className="w-full rounded-md border border-gray-300 px-3 py-2.5 pr-11 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <p className="mt-2 text-xs text-gray-500">
                Password must contain at least 8 characters.
              </p>
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Confirm New Password <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(event.target.value)
                  }
                  placeholder="Confirm new password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  disabled={submitting}
                  aria-invalid={passwordsMismatch}
                  className={`w-full rounded-md border px-3 py-2.5 pr-11 text-sm outline-none transition focus:ring-2 disabled:bg-gray-100 ${
                    passwordsMismatch
                      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                      : "border-gray-300 focus:border-blue-500 focus:ring-blue-100"
                  }`}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword((current) => !current)
                  }
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              {passwordsMismatch && (
                <p className="mt-2 text-xs text-red-600" role="alert">
                  Passwords do not match.
                </p>
              )}

              {confirmPassword.length > 0 && !passwordsMismatch && (
                <p className="mt-2 text-xs text-green-600">
                  Passwords match.
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => navigate("/admin/admins")}
              disabled={submitting}
              className="w-full rounded-md border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || passwordsMismatch}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {submitting && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              )}

              {submitting ? "Resetting..." : "Reset Password"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default AdminResetPassword;
