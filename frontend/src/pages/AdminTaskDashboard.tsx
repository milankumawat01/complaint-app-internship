
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  CheckCircle2,
  ClipboardList,
  RefreshCw,
  TrendingUp,
  XCircle,
  CalendarDays,
} from "lucide-react";

import {
  getTaskDashboard,
  type DailyTaskStats,
} from "@/services/task-dashboard.service";

const formatDate = (date: string) => {
  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
};

const formatFullDate = (date: string) => {
  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: typeof Activity;
  color: string;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>

          <p className="mt-3 text-3xl font-bold text-gray-900">
            {value}
          </p>

          <p className="mt-2 text-xs text-gray-500">
            {description}
          </p>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}

function EmptyChart() {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center text-center">
      <Activity size={32} className="text-gray-300" />
      <p className="mt-3 text-sm font-medium text-gray-600">
        No data available
      </p>
      <p className="mt-1 text-xs text-gray-400">
        Select another date range.
      </p>
    </div>
  );
}

function TaskComparisonChart({
  days,
}: {
  days: DailyTaskStats[];
}) {
  const maxValue = Math.max(
    1,
    ...days.map((day) => day.total),
  );

  return (
    <div>
      {days.length === 0 ? (
        <EmptyChart />
      ) : (
        <>
          <div className="mb-5 flex flex-wrap gap-5 text-xs">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm bg-blue-500" />
              Total Tasks
            </div>

            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm bg-emerald-500" />
              Completed Tasks
            </div>
          </div>

          <div className="grid min-h-[230px] grid-cols-3 items-end gap-3 border-b border-l border-gray-200 px-3 pb-2 pt-4 sm:gap-6">
            {days.map((day) => (
              <div
                key={day.date}
                className="flex h-full min-w-0 flex-col items-center justify-end"
              >
                <div className="mb-2 flex h-[180px] w-full items-end justify-center gap-1 sm:gap-2">
                  <div className="flex h-full w-1/3 max-w-12 items-end">
                    <div
                      title={`Total: ${day.total}`}
                      className="w-full rounded-t-md bg-blue-500 transition-all hover:bg-blue-600"
                      style={{
                        height: `${(day.total / maxValue) * 100}%`,
                        minHeight: day.total > 0 ? "4px" : "0",
                      }}
                    />
                  </div>

                  <div className="flex h-full w-1/3 max-w-12 items-end">
                    <div
                      title={`Completed: ${day.completed}`}
                      className="w-full rounded-t-md bg-emerald-500 transition-all hover:bg-emerald-600"
                      style={{
                        height: `${(day.completed / maxValue) * 100}%`,
                        minHeight: day.completed > 0 ? "4px" : "0",
                      }}
                    />
                  </div>
                </div>

                <p className="mt-2 text-center text-xs font-medium text-gray-500">
                  {formatDate(day.date)}
                </p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function RejectedTasksChart({
  days,
}: {
  days: DailyTaskStats[];
}) {
  const maxValue = Math.max(
    1,
    ...days.map((day) => day.rejected),
  );

  return (
    <div>
      {days.length === 0 ? (
        <EmptyChart />
      ) : (
        <div className="grid min-h-[230px] grid-cols-3 items-end gap-3 border-b border-l border-gray-200 px-3 pb-2 pt-4 sm:gap-6">
          {days.map((day) => (
            <div
              key={day.date}
              className="flex h-full min-w-0 flex-col items-center justify-end"
            >
              <span className="mb-2 text-xs font-semibold text-red-600">
                {day.rejected}
              </span>

              <div className="flex h-[180px] w-full max-w-14 items-end">
                <div
                  title={`Rejected: ${day.rejected}`}
                  className="w-full rounded-t-md bg-red-400 transition-all hover:bg-red-500"
                  style={{
                    height: `${(day.rejected / maxValue) * 100}%`,
                    minHeight: day.rejected > 0 ? "4px" : "0",
                  }}
                />
              </div>

              <p className="mt-2 text-center text-xs font-medium text-gray-500">
                {formatDate(day.date)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AiScoreChart({
  days,
}: {
  days: DailyTaskStats[];
}) {
  const points = useMemo(() => {
    if (days.length === 0) return [];

    const width = 700;
    const height = 190;
    const padding = 25;

    return days.map((day, index) => {
      const x =
        days.length === 1
          ? width / 2
          : padding +
            (index * (width - padding * 2)) / (days.length - 1);

      const score = Math.min(100, Math.max(0, day.avg_score));
      const y = height - padding - (score / 100) * (height - padding * 2);

      return {
        x,
        y,
        score,
        date: day.date,
      };
    });
  }, [days]);

  const linePoints = points
    .map((point) => `${point.x},${point.y}`)
    .join(" ");

  return (
    <div>
      {days.length === 0 ? (
        <EmptyChart />
      ) : (
        <>
          <div className="mb-4 flex items-center gap-2 text-xs text-gray-500">
            <span className="h-3 w-3 rounded-full bg-violet-500" />
            Average AI Score
          </div>

          <div className="w-full overflow-hidden">
            <svg
              viewBox="0 0 700 220"
              className="h-auto w-full"
              role="img"
              aria-label="Daily average AI score trend"
            >
              {[0, 25, 50, 75, 100].map((value) => {
                const y = 190 - 25 - (value / 100) * 140;

                return (
                  <g key={value}>
                    <line
                      x1="25"
                      y1={y}
                      x2="675"
                      y2={y}
                      stroke="#e5e7eb"
                      strokeDasharray="4 4"
                    />
                    <text
                      x="5"
                      y={y + 4}
                      fontSize="11"
                      fill="#9ca3af"
                    >
                      {value}
                    </text>
                  </g>
                );
              })}

              {points.length > 1 && (
                <polyline
                  points={linePoints}
                  fill="none"
                  stroke="#8b5cf6"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {points.map((point) => (
                <g key={point.date}>
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r="6"
                    fill="#8b5cf6"
                    stroke="white"
                    strokeWidth="2"
                  />

                  <text
                    x={point.x}
                    y={Math.max(13, point.y - 13)}
                    fontSize="12"
                    fontWeight="600"
                    textAnchor="middle"
                    fill="#6d28d9"
                  >
                    {point.score}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div
            className="mt-1 grid gap-2"
            style={{
              gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))`,
            }}
          >
            {days.map((day) => (
              <p
                key={day.date}
                className="truncate text-center text-xs text-gray-500"
              >
                {formatDate(day.date)}
              </p>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function AdminTaskDashboard() {
  const [days, setDays] = useState<DailyTaskStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(false);

      const response = await getTaskDashboard();

      setDays(
        [...response.days].sort((a, b) =>
          a.date.localeCompare(b.date),
        ),
      );
    } catch (error) {
      console.error("Failed to load task dashboard:", error);
      setError(true);
      setDays([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const dateRangeInvalid = Boolean(from && to && from > to);

  const filteredDays = useMemo(() => {
    if (dateRangeInvalid) return [];

    return days.filter((day) => {
      if (from && day.date < from) return false;
      if (to && day.date > to) return false;

      return true;
    });
  }, [days, from, to, dateRangeInvalid]);

  const summary = useMemo(() => {
    const total = filteredDays.reduce(
      (sum, day) => sum + day.total,
      0,
    );

    const completed = filteredDays.reduce(
      (sum, day) => sum + day.completed,
      0,
    );

    const rejected = filteredDays.reduce(
      (sum, day) => sum + day.rejected,
      0,
    );

    const avgScore = filteredDays.length
      ? Math.round(
          filteredDays.reduce(
            (sum, day) => sum + day.avg_score,
            0,
          ) / filteredDays.length,
        )
      : 0;

    return {
      total,
      completed,
      rejected,
      avgScore,
      completionRate: total
        ? Math.round((completed / total) * 100)
        : 0,
    };
  }, [filteredDays]);

  const clearDates = () => {
    setFrom("");
    setTo("");
  };

  return (
    <div className="w-full max-w-none space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="text-blue-600" size={25} />

            <h1 className="text-2xl font-bold text-gray-900">
              Task Dashboard
            </h1>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            Monitor daily task completion, rejection and AI score performance.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadDashboard()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Date Filters */}
      <div className="rounded-xl border bg-white p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-2 font-semibold text-gray-800">
          <CalendarDays size={18} />
          Filter by Date
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label
              htmlFor="task-from-date"
              className="mb-1.5 block text-xs font-medium text-gray-500"
            >
              From Date
            </label>

            <input
              id="task-from-date"
              type="date"
              value={from}
              max={to || undefined}
              onChange={(event) => setFrom(event.target.value)}
              className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="task-to-date"
              className="mb-1.5 block text-xs font-medium text-gray-500"
            >
              To Date
            </label>

            <input
              id="task-to-date"
              type="date"
              value={to}
              min={from || undefined}
              onChange={(event) => setTo(event.target.value)}
              className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={clearDates}
              disabled={!from && !to}
              className="w-full rounded-lg border px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Clear Dates
            </button>
          </div>
        </div>

        {dateRangeInvalid && (
          <p className="mt-3 text-sm text-red-600">
            From date cannot be later than To date.
          </p>
        )}
      </div>

      {/* Error State */}
      {error ? (
        <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
          <XCircle className="mx-auto text-red-500" size={35} />

          <p className="mt-3 font-semibold text-gray-800">
            Unable to load task dashboard
          </p>

          <p className="mt-1 text-sm text-gray-500">
            Please check your connection and try again.
          </p>

          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Tasks"
              value={loading ? "—" : summary.total}
              description="Tasks in selected date range"
              icon={ClipboardList}
              color="bg-blue-50 text-blue-600"
            />

            <StatCard
              title="Completed Tasks"
              value={loading ? "—" : summary.completed}
              description="Successfully completed tasks"
              icon={CheckCircle2}
              color="bg-emerald-50 text-emerald-600"
            />

            <StatCard
              title="Completion Rate"
              value={loading ? "—" : `${summary.completionRate}%`}
              description="Completed out of total tasks"
              icon={TrendingUp}
              color="bg-violet-50 text-violet-600"
            />

            <StatCard
              title="Average AI Score"
              value={loading ? "—" : `${summary.avgScore}%`}
              description="Average score across selected days"
              icon={Activity}
              color="bg-amber-50 text-amber-600"
            />
          </div>

          {/* Completion Progress */}
          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-semibold text-gray-900">
                  Overall Task Completion
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Completed tasks compared to total assigned tasks.
                </p>
              </div>

              <p className="text-2xl font-bold text-emerald-600">
                {loading ? "—" : `${summary.completionRate}%`}
              </p>
            </div>

            <div className="mt-5 h-3 overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                style={{
                  width: `${loading ? 0 : summary.completionRate}%`,
                }}
              />
            </div>

            <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-gray-500">
              <span>
                Completed: {loading ? "—" : summary.completed}
              </span>

              <span>
                Total: {loading ? "—" : summary.total}
              </span>
            </div>
          </div>

          {/* Charts */}
          {loading ? (
            <div className="flex min-h-[300px] items-center justify-center rounded-xl border bg-white text-sm text-gray-500">
              <RefreshCw
                size={20}
                className="mr-2 animate-spin text-blue-600"
              />
              Loading task analytics...
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                {/* Total vs Completed */}
                <div className="rounded-xl border bg-white p-5 shadow-sm">
                  <div className="mb-5">
                    <h2 className="font-semibold text-gray-900">
                      Daily Task Completion
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      Total tasks compared with completed tasks.
                    </p>
                  </div>

                  <TaskComparisonChart days={filteredDays} />
                </div>

                {/* Rejected */}
                <div className="rounded-xl border bg-white p-5 shadow-sm">
                  <div className="mb-5">
                    <h2 className="font-semibold text-gray-900">
                      Daily Rejected Tasks
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      Rejected tasks recorded on each day.
                    </p>
                  </div>

                  <RejectedTasksChart days={filteredDays} />
                </div>
              </div>

              {/* AI Score Trend */}
              <div className="rounded-xl border bg-white p-5 shadow-sm">
                <div className="mb-5">
                  <h2 className="font-semibold text-gray-900">
                    Daily Average AI Score
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    AI quality score trend across selected dates.
                  </p>
                </div>

                <AiScoreChart days={filteredDays} />
              </div>

              {/* Daily Details */}
              <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
                <div className="border-b px-5 py-4">
                  <h2 className="font-semibold text-gray-900">
                    Daily Task Breakdown
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Detailed performance for each date.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                      <tr>
                        <th className="px-5 py-3">Date</th>
                        <th className="px-5 py-3">Total</th>
                        <th className="px-5 py-3">Completed</th>
                        <th className="px-5 py-3">Rejected</th>
                        <th className="px-5 py-3">Completion</th>
                        <th className="px-5 py-3">AI Score</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y">
                      {filteredDays.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-5 py-12 text-center text-gray-500"
                          >
                            No task records found for selected dates.
                          </td>
                        </tr>
                      ) : (
                        filteredDays.map((day) => {
                          const rate = day.total
                            ? Math.round(
                                (day.completed / day.total) * 100,
                              )
                            : 0;

                          return (
                            <tr
                              key={day.date}
                              className="transition hover:bg-gray-50"
                            >
                              <td className="whitespace-nowrap px-5 py-4 font-medium text-gray-800">
                                {formatFullDate(day.date)}
                              </td>

                              <td className="px-5 py-4 font-semibold text-gray-800">
                                {day.total}
                              </td>

                              <td className="px-5 py-4 font-semibold text-emerald-600">
                                {day.completed}
                              </td>

                              <td className="px-5 py-4 font-semibold text-red-600">
                                {day.rejected}
                              </td>

                              <td className="px-5 py-4">
                                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                                  {rate}%
                                </span>
                              </td>

                              <td className="px-5 py-4">
                                <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                                  {day.avg_score}%
                                </span>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Rejected Summary */}
              <div className="flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-4">
                <XCircle className="shrink-0 text-red-500" size={22} />

                <div>
                  <p className="font-semibold text-red-800">
                    Rejected Tasks
                  </p>

                  <p className="mt-1 text-sm text-red-700">
                    {summary.rejected} rejected tasks in the selected date range.
                  </p>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
