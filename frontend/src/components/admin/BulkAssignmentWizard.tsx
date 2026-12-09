
import { useEffect, useMemo, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

import Modal from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { getSubLocations } from "@/services/subLocations.service";
import {
  createBulkTaskAssignments,
} from "@/services/task-assignments.service";

type Option = {
  id: number;
  name: string;
};

type SlotOption = {
  id: number;
  label: string;
};

type BulkAssignmentWizardProps = {
  isOpen: boolean;
  onClose: () => void;
  staffOptions: Option[];
  locationOptions: Option[];
  slotOptions: SlotOption[];
  templateOptions: Option[];
  onSuccess: () => Promise<void> | void;
};

type AreaOption = {
  id: number;
  name: string;
  location_id: number;
  is_active: boolean;
};

const steps = ["Template", "Areas", "Schedule", "Preview"];

function BulkAssignmentWizard({
  isOpen,
  onClose,
  staffOptions,
  locationOptions,
  slotOptions,
  templateOptions,
  onSuccess,
}: BulkAssignmentWizardProps) {
  const { showToast } = useToast();

  const [step, setStep] = useState(0);
  const [areas, setAreas] = useState<AreaOption[]>([]);
  const [areasLoading, setAreasLoading] = useState(false);
  const [selectedAreaIds, setSelectedAreaIds] = useState<number[]>([]);

  const [templateId, setTemplateId] = useState("");
  const [staffId, setStaffId] = useState("");
  const [timeSlotId, setTimeSlotId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;

    const loadAreas = async () => {
      setAreasLoading(true);

      try {
        const responses = await Promise.all(
          locationOptions.map((location) =>
            getSubLocations(location.id),
          ),
        );

        if (cancelled) return;

        const allAreas = responses.flatMap((response) =>
          response.items
            .filter((item) => item.is_active)
            .map((item) => ({
              id: item.id,
              name: item.name,
              location_id: item.location_id,
              is_active: item.is_active,
            })),
        );

        setAreas(allAreas);
      } catch {
        if (!cancelled) {
          showToast("Could not load areas. Please try again.", "error");
        }
      } finally {
        if (!cancelled) setAreasLoading(false);
      }
    };

    void loadAreas();

    return () => {
      cancelled = true;
    };
  }, [isOpen, locationOptions, showToast]);

  const selectedTemplate = templateOptions.find(
    (item) => item.id === Number(templateId),
  );
  const selectedStaff = staffOptions.find(
    (item) => item.id === Number(staffId),
  );
  const selectedSlot = slotOptions.find(
    (item) => item.id === Number(timeSlotId),
  );

  const selectedAreas = useMemo(
    () => areas.filter((area) => selectedAreaIds.includes(area.id)),
    [areas, selectedAreaIds],
  );

  const daysCount = useMemo(() => {
    if (!from || !to) return 0;

    const start = new Date(`${from}T00:00:00Z`).getTime();
    const end = new Date(`${to}T00:00:00Z`).getTime();

    if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) {
      return 0;
    }

    return Math.floor((end - start) / 86400000) + 1;
  }, [from, to]);

  const previewCount = selectedAreaIds.length * daysCount;

  const toggleArea = (id: number) => {
    setSelectedAreaIds((current) =>
      current.includes(id)
        ? current.filter((areaId) => areaId !== id)
        : [...current, id],
    );
  };

  const canContinue = () => {
    if (step === 0 && !templateId) {
      showToast("Please select a task template.", "error");
      return false;
    }

    if (step === 1 && selectedAreaIds.length === 0) {
      showToast("Please select at least one area.", "error");
      return false;
    }

    if (step === 2) {
      if (!staffId || !timeSlotId || !from || !to) {
        showToast("Please complete all schedule fields.", "error");
        return false;
      }

      if (daysCount === 0) {
        showToast("Please select a valid date range.", "error");
        return false;
      }
    }

    return true;
  };

  const handleNext = () => {
    if (!canContinue()) return;
    setStep((current) => Math.min(current + 1, steps.length - 1));
  };

  const handleSave = async () => {
    if (!canContinue() || !templateId || !staffId || !timeSlotId) return;

    setSaving(true);

    try {
      const result = await createBulkTaskAssignments({
        template_id: Number(templateId),
        staff_id: Number(staffId),
        time_slot_id: Number(timeSlotId),
        sub_location_ids: selectedAreaIds,
        from,
        to,
      });

      showToast(
        `Bulk assignment completed: ${result.created} created, ${result.skipped_duplicates} duplicates skipped.`,
        "success",
      );

      onClose();
      setStep(0);
      setSelectedAreaIds([]);
      setTemplateId("");
      setStaffId("");
      setTimeSlotId("");
      setFrom("");
      setTo("");

      await onSuccess();
    } catch {
      showToast("Could not save bulk assignments. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    if (saving) return;
    setStep(0);
    onClose();
  };

  const inputClass =
    "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Bulk Assign Tasks"
    >
      <div className="max-h-[70vh] space-y-5 overflow-y-auto pr-1">
        <div className="grid grid-cols-4 gap-2">
          {steps.map((label, index) => (
            <div key={label} className="space-y-1">
              <div
                className={`h-1.5 rounded-full ${
                  index <= step ? "bg-blue-600" : "bg-gray-200"
                }`}
              />
              <p
                className={`text-center text-xs ${
                  index === step
                    ? "font-semibold text-blue-700"
                    : "text-gray-500"
                }`}
              >
                {label}
              </p>
            </div>
          ))}
        </div>

        {step === 0 && (
          <div>
            <h3 className="font-semibold text-gray-800">
              Select task template
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Choose the task template to assign across selected areas.
            </p>

            <label className="mt-4 block text-sm font-medium text-gray-700">
              Task template
              <select
                className={inputClass}
                value={templateId}
                onChange={(event) => setTemplateId(event.target.value)}
              >
                <option value="">Select template</option>
                {templateOptions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        {step === 1 && (
          <div>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-gray-800">
                  Select areas
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Choose one or more active sub-locations.
                </p>
              </div>
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                {selectedAreaIds.length} selected
              </span>
            </div>

            {areasLoading ? (
              <div className="flex items-center justify-center gap-2 py-10 text-sm text-gray-500">
                <Loader2 className="animate-spin" size={18} />
                Loading areas...
              </div>
            ) : areas.length === 0 ? (
              <p className="py-8 text-center text-sm text-gray-500">
                No active areas found.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {locationOptions.map((location) => {
                  const locationAreas = areas.filter(
                    (area) => area.location_id === location.id,
                  );

                  if (locationAreas.length === 0) return null;

                  return (
                    <div
                      key={location.id}
                      className="rounded-lg border border-gray-200 p-3"
                    >
                      <p className="mb-2 text-sm font-semibold text-gray-800">
                        {location.name}
                      </p>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {locationAreas.map((area) => (
                          <label
                            key={area.id}
                            className="flex cursor-pointer items-center gap-2 rounded-md bg-gray-50 px-3 py-2 text-sm text-gray-700 hover:bg-blue-50"
                          >
                            <input
                              type="checkbox"
                              checked={selectedAreaIds.includes(area.id)}
                              onChange={() => toggleArea(area.id)}
                              className="h-4 w-4 accent-blue-600"
                            />
                            {area.name}
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div>
            <h3 className="font-semibold text-gray-800">
              Set assignment schedule
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              These details will apply to every selected area and date.
            </p>

            <div className="mt-4 space-y-3">
              <label className="block text-sm font-medium text-gray-700">
                Staff
                <select
                  className={inputClass}
                  value={staffId}
                  onChange={(event) => setStaffId(event.target.value)}
                >
                  <option value="">Select staff</option>
                  {staffOptions.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm font-medium text-gray-700">
                Time slot
                <select
                  className={inputClass}
                  value={timeSlotId}
                  onChange={(event) => setTimeSlotId(event.target.value)}
                >
                  <option value="">Select time slot</option>
                  {slotOptions.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block text-sm font-medium text-gray-700">
                  From date
                  <input
                    type="date"
                    className={inputClass}
                    value={from}
                    onChange={(event) => setFrom(event.target.value)}
                  />
                </label>

                <label className="block text-sm font-medium text-gray-700">
                  To date
                  <input
                    type="date"
                    min={from || undefined}
                    className={inputClass}
                    value={to}
                    onChange={(event) => setTo(event.target.value)}
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h3 className="font-semibold text-gray-800">
              Review assignments
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Check the details before saving.
            </p>

            <div className="mt-4 space-y-3 rounded-lg border border-gray-200 p-4 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Template</span>
                <span className="text-right font-medium text-gray-800">
                  {selectedTemplate?.name ?? "—"}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Staff</span>
                <span className="text-right font-medium text-gray-800">
                  {selectedStaff?.name ?? "—"}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Time slot</span>
                <span className="text-right font-medium text-gray-800">
                  {selectedSlot?.label ?? "—"}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Date range</span>
                <span className="text-right font-medium text-gray-800">
                  {from} to {to}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Selected areas</span>
                <span className="font-medium text-gray-800">
                  {selectedAreas.length}
                </span>
              </div>

              <div className="border-t border-gray-200 pt-3">
                <p className="mb-2 font-medium text-gray-700">
                  Areas included
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedAreas.map((area) => (
                    <span
                      key={area.id}
                      className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-700"
                    >
                      {area.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-lg bg-blue-50 p-4">
              <p className="text-sm text-blue-800">
                Estimated assignments
              </p>
              <p className="mt-1 text-2xl font-bold text-blue-900">
                {previewCount}
              </p>
              <p className="mt-1 text-xs text-blue-700">
                {selectedAreas.length} areas × {daysCount} days
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-4">
        <button
          type="button"
          onClick={() => setStep((current) => Math.max(current - 1, 0))}
          disabled={step === 0 || saving}
          className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft size={16} />
          Back
        </button>

        {step < steps.length - 1 ? (
          <button
            type="button"
            onClick={handleNext}
            disabled={areasLoading}
            className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Next
            <ChevronRight size={16} />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || previewCount === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 className="animate-spin" size={16} />
                Saving...
              </>
            ) : (
              <>
                <Check size={16} />
                Save assignments
              </>
            )}
          </button>
        )}
      </div>
    </Modal>
  );
}

export default BulkAssignmentWizard;
