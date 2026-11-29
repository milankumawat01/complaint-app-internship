
import { useEffect, useState } from "react";
import api from "@/lib/api";
import DataTable, {
  type DataTableColumn,
} from "@/components/DataTable";
import { useToast } from "@/components/ui/toast";
import type { Admin } from "@/types/admin.types";
import type { PageResponse } from "@/types/common.types";

type SortDirection = "asc" | "desc";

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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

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
        setError("Admin data load nahi ho paya.");
      } finally {
        setLoading(false);
      }
    };

    fetchAdmins();
  }, [page, search, role, sortBy, sortDirection, retryCount]);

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
      <div>
        <h2 className="text-2xl font-bold text-gray-800">
          Admin Management
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          View and search admin accounts.
        </p>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}

          <button
            type="button"
            onClick={() =>
              setRetryCount((count) => count + 1)
            }
            className="ml-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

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
            className="rounded-md border px-3 py-2 text-sm"
          >
            <option value="">All roles</option>
            <option value="admin">Admin</option>
            <option value="super_admin">Super Admin</option>
          </select>
        }
        renderActions={(admin) => (
          <button
            type="button"
            onClick={() =>
              showToast(`Selected: ${admin.name}`, "info")
            }
            className="rounded-md border px-3 py-1 text-sm hover:bg-gray-100"
          >
            View
          </button>
        )}
        getRowId={(admin) => admin.id}
        loading={loading}
        emptyMessage="No admins found."
      />
    </div>
  );
}

export default AdminAdmins;
