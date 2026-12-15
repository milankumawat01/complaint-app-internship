
import { useEffect, useState } from "react";
import {
  getNotificationTemplates,
  updateNotificationTemplate,
} from "@/services/notifications.service";
import type { NotificationTemplate } from "@/types/notification.types";
import { useToast } from "@/components/ui/toast";

function AdminNotificationTemplates() {
  const [templates, setTemplates] = useState<NotificationTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingType, setSavingType] = useState<string | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    const loadTemplates = async () => {
      try {
        const data = await getNotificationTemplates();
        setTemplates(data);
      } catch {
        showToast("Unable to load notification templates.", "error");
      } finally {
        setLoading(false);
      }
    };

    loadTemplates();
  }, []);

  const updateLocalTemplate = (
    type: string,
    field: "title" | "body",
    value: string,
  ) => {
    setTemplates((current) =>
      current.map((template) =>
        template.type === type
          ? { ...template, [field]: value }
          : template,
      ),
    );
  };

  const saveTemplate = async (template: NotificationTemplate) => {
    if (!template.title.trim() || !template.body.trim()) {
      showToast("Title and body are required.", "error");
      return;
    }

    try {
      setSavingType(template.type);

      const updated = await updateNotificationTemplate(template.type, {
        title: template.title.trim(),
        body: template.body.trim(),
      });

      setTemplates((current) =>
        current.map((item) =>
          item.type === template.type ? updated : item,
        ),
      );

      showToast("Notification template updated successfully.", "success");
    } catch {
      showToast("Failed to update notification template.", "error");
    } finally {
      setSavingType(null);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-500">
        Loading notification templates...
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Notification Templates
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Edit notification messages for different system events.
        </p>
      </div>

      {templates.length === 0 ? (
        <div className="rounded-xl border bg-white p-10 text-center text-gray-500">
          No notification templates found.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {templates.map((template) => (
            <div
              key={template.type}
              className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold text-gray-900">
                  {template.type.replaceAll("_", " ")}
                </h2>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  {template.type}
                </span>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Notification Title
                </label>
                <input
                  value={template.title}
                  onChange={(event) =>
                    updateLocalTemplate(
                      template.type,
                      "title",
                      event.target.value,
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Enter notification title"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Notification Body
                </label>
                <textarea
                  rows={4}
                  value={template.body}
                  onChange={(event) =>
                    updateLocalTemplate(
                      template.type,
                      "body",
                      event.target.value,
                    )
                  }
                  className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Enter notification message"
                />
              </div>

              <div>
                <p className="mb-2 text-sm font-medium text-gray-700">
                  Available Placeholders
                </p>

                {template.placeholders.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {template.placeholders.map((placeholder) => (
                      <span
                        key={placeholder}
                        className="rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 font-mono text-xs text-indigo-700"
                      >
                        {"{"}{placeholder}{"}"}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-400">
                    No placeholders available.
                  </p>
                )}
              </div>

              <div className="flex justify-end border-t pt-4">
                <button
                  type="button"
                  onClick={() => saveTemplate(template)}
                  disabled={savingType === template.type}
                  className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingType === template.type ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminNotificationTemplates;
