
import { useEffect, useState } from "react";
import { Plus, ClipboardList, LoaderCircle } from "lucide-react";

import {
  getSubLocations,
  type SubLocation,
} from "@/services/subLocations.service";

type LocationOption = {
  id: number;
  name: string;
};

type SlotOption = {
  id: number;
  label: string;
};

type BoardAssignment = {
  id: number;
  template_name: string;
  staff_name: string;
  location_id: number;
  sub_location_id: number | null;
  time_slot_id: number;
  status: string;
};

type Props = {
  locations: LocationOption[];
  slots: SlotOption[];
  assignments: BoardAssignment[];
  selectedDate: string;
  loading: boolean;
  onAssign: (
    locationId: number,
    subLocationId: number,
    slotId: number,
  ) => void;
};

export default function AssignmentBoard({
  locations,
  slots,
  assignments,
  selectedDate,
  loading,
  onAssign,
}: Props) {
  const [areas, setAreas] = useState<SubLocation[]>([]);
  const [areasLoading, setAreasLoading] = useState(false);

  useEffect(() => {
    let active = true;

    const loadAreas = async () => {
      if (locations.length === 0) {
        setAreas([]);
        return;
      }

      setAreasLoading(true);

      try {
        const responses = await Promise.all(
          locations.map((location) => getSubLocations(location.id)),
        );

        if (active) {
          setAreas(
            responses.flatMap((response) =>
              response.items.filter((item) => item.is_active),
            ),
          );
        }
      } catch {
        if (active) {
          setAreas([]);
        }
      } finally {
        if (active) {
          setAreasLoading(false);
        }
      }
    };

    void loadAreas();

    return () => {
      active = false;
    };
  }, [locations]);

  const getCellAssignments = (
    subLocationId: number,
    slotId: number,
  ) => {
    return assignments.filter(
      (item) =>
        item.sub_location_id === subLocationId &&
        item.time_slot_id === slotId,
    );
  };

  if (areasLoading || loading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-xl border bg-white p-12 text-gray-500">
        <LoaderCircle className="animate-spin" size={20} />
        Loading assignment board...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Assignment Board
          </h2>

          <p className="text-sm text-gray-500">
            {selectedDate
              ? `Assignments for ${selectedDate}`
              : "Select a date to view assignments."}
          </p>
        </div>

        <div className="flex flex-wrap gap-3 text-xs">
          <span className="rounded-full bg-yellow-100 px-3 py-1 text-yellow-800">
            Pending
          </span>

          <span className="rounded-full bg-blue-100 px-3 py-1 text-blue-800">
            In Progress
          </span>

          <span className="rounded-full bg-green-100 px-3 py-1 text-green-800">
            Completed
          </span>
        </div>
      </div>

      {!selectedDate ? (
        <div className="rounded-xl border bg-white p-8 text-center text-gray-500">
          Please select a date to display the assignment board.
        </div>
      ) : areas.length === 0 ? (
        <div className="rounded-xl border bg-white p-8 text-center text-gray-500">
          No active areas found.
        </div>
      ) : slots.length === 0 ? (
        <div className="rounded-xl border bg-white p-8 text-center text-gray-500">
          No active time slots found.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="w-full min-w-[750px] border-collapse text-left">
            <thead>
              <tr className="bg-gray-50">
                <th className="sticky left-0 z-10 border-b bg-gray-50 px-4 py-3 text-sm font-semibold text-gray-700">
                  Area
                </th>

                {slots.map((slot) => (
                  <th
                    key={slot.id}
                    className="border-b px-4 py-3 text-sm font-semibold text-gray-700"
                  >
                    {slot.label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {areas.map((area) => {
                const location = locations.find(
                  (item) => item.id === area.location_id,
                );

                return (
                  <tr key={area.id} className="border-b last:border-0">
                    <td className="sticky left-0 z-10 min-w-[190px] border-r bg-white px-4 py-4">
                      <p className="font-medium text-gray-900">
                        {area.name}
                      </p>

                      <p className="text-xs text-gray-500">
                        {location?.name ?? "Location"}
                      </p>
                    </td>

                    {slots.map((slot) => {
                      const cellAssignments = getCellAssignments(
                        area.id,
                        slot.id,
                      );

                      return (
                        <td
                          key={slot.id}
                          className="min-w-[190px] border-r p-2 align-top last:border-r-0"
                        >
                          {cellAssignments.length > 0 ? (
                            <div className="space-y-2">
                              {cellAssignments.map((assignment) => (
                                <div
                                  key={assignment.id}
                                  className={`rounded-lg border p-3 ${
                                    assignment.status === "COMPLETED"
                                      ? "border-green-200 bg-green-50"
                                      : assignment.status === "IN_PROGRESS"
                                        ? "border-blue-200 bg-blue-50"
                                        : "border-yellow-200 bg-yellow-50"
                                  }`}
                                >
                                  <div className="flex items-center gap-2">
                                    <ClipboardList size={15} />

                                    <p className="text-sm font-semibold text-gray-900">
                                      {assignment.template_name}
                                    </p>
                                  </div>

                                  <p className="mt-2 text-xs text-gray-600">
                                    Staff: {assignment.staff_name}
                                  </p>

                                  <p className="mt-1 text-xs font-medium text-gray-600">
                                    {assignment.status.replace("_", " ")}
                                  </p>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                onAssign(
                                  area.location_id,
                                  area.id,
                                  slot.id,
                                )
                              }
                              className="flex min-h-[90px] w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 text-sm text-gray-500 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700"
                            >
                              <Plus size={20} />
                              Assign Task
                            </button>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
