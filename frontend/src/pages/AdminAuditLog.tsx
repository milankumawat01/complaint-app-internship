
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  CalendarDays,
  Search,
  UserRound,
} from "lucide-react";

import ErrorState from "@/components/ErrorState";

import {
  getAuditLogs,
  type AuditEvent,
} from "@/services/audit.service";

function AdminAuditLog() {
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [retryCount, setRetryCount] = useState(0);

  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState("all");
  const [selectedEntity, setSelectedEntity] = useState("all");
  const [selectedDate, setSelectedDate] = useState("");

  useEffect(() => {
    const fetchAuditLogs = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getAuditLogs({
          search: search || undefined,
          entity:
            selectedEntity === "all"
              ? undefined
              : selectedEntity,
          from: selectedDate || undefined,
          to: selectedDate
            ? `${selectedDate}T23:59:59`
            : undefined,
        });

        setEvents(response.items);
      } catch {
        setError("Unable to load audit logs. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    void fetchAuditLogs();
  }, [search, selectedEntity, selectedDate, retryCount]);

  const users = useMemo(
    () => [...new Set(events.map((event) => event.actor.name))],
    [events],
  );

  const filteredEvents = useMemo(() => {
    return events.filter(
      (event) =>
        selectedUser === "all" ||
        event.actor.name === selectedUser,
    );
  }, [events, selectedUser]);

  const getDetails = (event: AuditEvent) => {
    const details = Object.entries(event.data)
      .map(([key, value]) => `${key}: ${String(value)}`)
      .join(", ");

    return details || "No additional details";
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString();
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
          <Activity size={25} />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Audit Log
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Track who changed what and when.
          </p>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Activities</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {events.length}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Users</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {users.length}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Filtered Activities
          </p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {filteredEvents.length}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-xl border bg-white p-4 shadow-sm sm:p-5">
        <h2 className="mb-4 font-semibold text-gray-900">
          Filter Activities
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Search
            </label>

            <div className="flex items-center rounded-lg border px-3">
              <Search size={18} className="shrink-0 text-gray-400" />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search activity..."
                className="w-full min-w-0 p-3 text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              User
            </label>

            <select
              value={selectedUser}
              onChange={(event) =>
                setSelectedUser(event.target.value)
              }
              className="w-full rounded-lg border p-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="all">All Users</option>

              {users.map((user) => (
                <option key={user} value={user}>
                  {user}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Entity
            </label>

            <select
              value={selectedEntity}
              onChange={(event) =>
                setSelectedEntity(event.target.value)
              }
              className="w-full rounded-lg border p-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="all">All Entities</option>
              <option value="complaint">Complaint</option>
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
              <option value="profession">Profession</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Date
            </label>

            <div className="flex items-center rounded-lg border px-3">
              <CalendarDays
                size={18}
                className="shrink-0 text-gray-400"
              />

              <input
                type="date"
                value={selectedDate}
                onChange={(event) =>
                  setSelectedDate(event.target.value)
                }
                className="w-full min-w-0 p-3 text-sm outline-none"
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setSearch("");
            setSelectedUser("all");
            setSelectedEntity("all");
            setSelectedDate("");
          }}
          className="mt-4 text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          Clear Filters
        </button>
      </div>

      {/* Activity History */}
      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <div className="border-b px-4 py-4 sm:px-5">
          <h2 className="font-semibold text-gray-900">
            Activity History
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Showing {filteredEvents.length} activities
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-gray-500">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
            <p className="text-sm">Loading audit logs...</p>
          </div>
        ) : error ? (
          <div className="p-4 sm:p-6">
            <ErrorState
              message={error}
              onRetry={() =>
                setRetryCount((count) => count + 1)
              }
            />
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="px-5 py-10 text-center text-gray-500">
            <Activity
              size={32}
              className="mx-auto mb-3 text-gray-400"
            />
            <p className="font-medium">No activities found.</p>
            <p className="mt-1 text-sm">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-5 py-3 font-medium">User</th>
                  <th className="px-5 py-3 font-medium">Action</th>
                  <th className="px-5 py-3 font-medium">Entity</th>
                  <th className="px-5 py-3 font-medium">Details</th>
                  <th className="px-5 py-3 font-medium">Date</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {filteredEvents.map((event) => (
                  <tr key={event.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <UserRound
                          size={18}
                          className="text-gray-400"
                        />
                        <span className="font-medium text-gray-800">
                          {event.actor.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                        {event.action}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-gray-700">
                      {event.entity} #{event.entity_id}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {getDetails(event)}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {formatDate(event.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminAuditLog;
