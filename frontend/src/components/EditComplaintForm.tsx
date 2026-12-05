
import { useEffect, useState } from "react";
import { X, Save, Loader2 } from "lucide-react";
import { getComplaintTypes, updateComplaint } from "@/services/complaints.service";
import type { ComplaintDetail, ComplaintType } from "@/types/complaint.types";

type EditComplaintFormProps = {
  complaint: ComplaintDetail;
  onClose: () => void;
  onSuccess: () => void;
};

function EditComplaintForm({
  complaint,
  onClose,
  onSuccess,
}: EditComplaintFormProps) {
  const [types, setTypes] = useState<ComplaintType[]>([]);
  const [typeId, setTypeId] = useState(String(complaint.type.id));
  const [block, setBlock] = useState(complaint.block);
  const [preferredTime, setPreferredTime] = useState(complaint.preferred_time);
  const [description, setDescription] = useState(complaint.description);

  const [loading, setLoading] = useState(false);
  const [loadingTypes, setLoadingTypes] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getComplaintTypes()
      .then((data) => {
        if (active) setTypes(data);
      })
      .catch(() => {
        if (active) setError("Unable to load complaint types.");
      })
      .finally(() => {
        if (active) setLoadingTypes(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!typeId || !block.trim() || !preferredTime || !description.trim()) {
      setError("Please fill all required fields.");
      return;
    }

    try {
      setLoading(true);

      await updateComplaint(complaint.id, {
        type_id: Number(typeId),
        block: block.trim(),
        preferred_time: preferredTime,
        description: description.trim(),
      });

      onSuccess();
    } catch {
      setError("Unable to update complaint. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-complaint-title"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b px-6 py-5">
          <div>
            <h2
              id="edit-complaint-title"
              className="text-xl font-semibold text-gray-900"
            >
              Edit Complaint
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Complaint #{complaint.number}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close edit form"
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            <X size={21} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Complaint Type *
            </label>
            <select
              value={typeId}
              onChange={(event) => setTypeId(event.target.value)}
              disabled={loadingTypes || loading}
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              {types.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Block / Address *
            </label>
            <input
              type="text"
              value={block}
              onChange={(event) => setBlock(event.target.value)}
              required
              maxLength={100}
              disabled={loading}
              placeholder="Example: B-204"
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Preferred Time *
            </label>
            <input
              type="text"
              value={preferredTime}
              onChange={(event) => setPreferredTime(event.target.value)}
              required
              disabled={loading}
              placeholder="Example: 10:00-12:00"
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Description *
            </label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              required
              minLength={5}
              maxLength={1000}
              rows={4}
              disabled={loading}
              placeholder="Describe the complaint..."
              className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 border-t pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-lg border px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || loadingTypes}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditComplaintForm;
