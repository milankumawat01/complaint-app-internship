
import { http, HttpResponse } from "msw";
import { updateMockTaskAssignmentStatus } from "./tasks";

const BASE = `${import.meta.env.VITE_API_URL}/api/v1`;

// ----------------------------------------------------
// TYPES
// ----------------------------------------------------

type ExecutionImage = {
  id: number;
  type: string;
  url: string;
  latitude: number;
  longitude: number;
  distance_m: number;
  created_at: string;
};

type Execution = {
  id: number;
  assignment: Record<string, any>;
  staff?: {
    id: number;
    name: string;
  };
  status: string;
  started_at: string | null;
  completed_at: string | null;
  images: ExecutionImage[];
  ai: Record<string, any> | null;
};

type AiRule = {
  id: number;
  name: string;
  min_score: number;
  max_score: number;
  action: "AUTO_COMPLETE" | "REVIEW" | "REJECT";
};

// ----------------------------------------------------
// INITIAL EXECUTION DATA
// ----------------------------------------------------

const executions: Execution[] = [
  {
    id: 500,
    assignment: {
      id: 300,
      date: "2026-12-05",
      template: {
        id: 1,
        name: "Washroom cleaning",
      },
      location: {
        id: 1,
        name: "Tower A",
      },
      sub_location: {
        id: 2,
        name: "Floor 2 Washroom",
      },
      time_slot: {
        id: 1,
        label: "Morning",
      },
    },
    staff: {
      id: 5,
      name: "Suresh Kumar",
    },
    status: "REVIEW",
    started_at: "2026-12-05T08:00:00.000Z",
    completed_at: "2026-12-05T09:00:00.000Z",
    images: [
      {
        id: 900,
        type: "BEFORE",
        url: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800",
        latitude: 26.9125,
        longitude: 75.7871,
        distance_m: 18,
        created_at: "2026-12-05T08:00:00.000Z",
      },
      {
        id: 901,
        type: "AFTER",
        url: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800",
        latitude: 26.9125,
        longitude: 75.7871,
        distance_m: 18,
        created_at: "2026-12-05T09:00:00.000Z",
      },
    ],
    ai: {
      status: "COMPLETED",
      score: 72,
      summary: "Cleaning requires manual review.",
      rule: {
        id: 2,
        name: "Needs review",
        action: "REVIEW",
      },
    },
  },
];

// ----------------------------------------------------
// AI RULES
// ----------------------------------------------------

const aiRules: AiRule[] = [
  {
    id: 1,
    name: "Auto complete",
    min_score: 80,
    max_score: 100,
    action: "AUTO_COMPLETE",
  },
  {
    id: 2,
    name: "Needs review",
    min_score: 50,
    max_score: 79,
    action: "REVIEW",
  },
];

let nextExecutionId = 501;
let nextImageId = 902;
let nextRuleId = 3;

// ----------------------------------------------------
// INDEXED DB PERSISTENCE
// ----------------------------------------------------

const DB_NAME = "complaint-app-mock-db";
const DB_VERSION = 1;
const STORE_NAME = "execution-state";
const STORAGE_KEY = "executions";

let databasePromise: Promise<IDBDatabase> | null = null;
let executionsLoaded = false;
let loadPromise: Promise<void> | null = null;

const openDatabase = (): Promise<IDBDatabase> => {
  if (databasePromise) {
    return databasePromise;
  }

  databasePromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;

      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      databasePromise = null;
      reject(request.error);
    };
  });

  return databasePromise;
};

// Update next IDs after restoring saved executions
const updateNextIds = () => {
  nextExecutionId =
    Math.max(500, ...executions.map((item) => item.id)) + 1;

  nextImageId =
    Math.max(
      901,
      ...executions.flatMap((item) =>
        item.images.map((image) => image.id),
      ),
    ) + 1;
};

// Restore saved executions
const restoreExecutions = async (): Promise<void> => {
  if (executionsLoaded) {
    return;
  }

  if (loadPromise) {
    await loadPromise;
    return;
  }

  loadPromise = (async () => {
    try {
      const database = await openDatabase();

      const savedExecutions = await new Promise<
        Execution[] | undefined
      >((resolve, reject) => {
        const transaction = database.transaction(
          STORE_NAME,
          "readonly",
        );

        const request = transaction
          .objectStore(STORE_NAME)
          .get(STORAGE_KEY);

        request.onsuccess = () => {
          resolve(request.result);
        };

        request.onerror = () => {
          reject(request.error);
        };
      });

      if (Array.isArray(savedExecutions)) {
        executions.splice(
          0,
          executions.length,
          ...savedExecutions,
        );
      }

      database.close();
      databasePromise = null;
    } catch (error) {
      console.error(
        "Could not restore mock executions from IndexedDB:",
        error,
      );
    }

    updateNextIds();
    executionsLoaded = true;
  })();

  await loadPromise;
};

// Save executions
const persistExecutions = async (): Promise<void> => {
  try {
    const database = await openDatabase();

    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(
        STORE_NAME,
        "readwrite",
      );

      transaction.objectStore(STORE_NAME).put(
        executions,
        STORAGE_KEY,
      );

      transaction.oncomplete = () => {
        resolve();
      };

      transaction.onerror = () => {
        reject(transaction.error);
      };

      transaction.onabort = () => {
        reject(transaction.error);
      };
    });

    database.close();
    databasePromise = null;
  } catch (error) {
    console.error(
      "Could not save mock executions to IndexedDB:",
      error,
    );
  }
};

// ----------------------------------------------------
// HELPERS
// ----------------------------------------------------

const executionNotFound = () =>
  HttpResponse.json(
    { detail: "Execution not found" },
    { status: 404 },
  );

const aiRuleNotFound = () =>
  HttpResponse.json(
    { detail: "AI rule not found" },
    { status: 404 },
  );

// Convert uploaded image into Data URL
const fileToDataUrl = async (file: File): Promise<string> => {
  if (typeof FileReader !== "undefined") {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        if (typeof reader.result === "string") {
          resolve(reader.result);
        } else {
          reject(new Error("Unable to read image file."));
        }
      };

      reader.onerror = () => {
        reject(
          reader.error || new Error("Image reading failed."),
        );
      };

      reader.onabort = () => {
        reject(new Error("Image reading was cancelled."));
      };

      reader.readAsDataURL(file);
    });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());

  let binary = "";
  const chunkSize = 0x8000;

  for (
    let index = 0;
    index < bytes.length;
    index += chunkSize
  ) {
    binary += String.fromCharCode(
      ...bytes.subarray(index, index + chunkSize),
    );
  }

  return `data:${file.type};base64,${btoa(binary)}`;
};

// ----------------------------------------------------
// EXECUTION HANDLERS
// ----------------------------------------------------

export const executionsHandlers = [
  // --------------------------------------------------
  // STAFF: START TASK EXECUTION
  // --------------------------------------------------

  http.post(
    `${BASE}/staff/task-executions/start`,
    async ({ request }) => {
      await restoreExecutions();

      const body = (await request.json()) as {
        assignment_id: number;
        assignment?: Record<string, any>;
        staff?: {
          id: number;
          name: string;
        };
      };

      if (
        !Number.isInteger(body.assignment_id) ||
        body.assignment_id <= 0
      ) {
        return HttpResponse.json(
          { detail: "Valid assignment ID is required" },
          { status: 400 },
        );
      }

      // Find an existing execution for this assignment
      const existing = executions.find(
        (item) =>
          Number(item.assignment?.id) === body.assignment_id,
      );

      // Completed execution can only be reopened by admin
      if (existing?.status === "COMPLETED") {
        return HttpResponse.json(
          {
            detail:
              "This execution is already completed. Contact admin to reopen it.",
          },
          { status: 409 },
        );
      }

      // Resume an existing execution
      if (existing) {
        if (body.assignment) {
          existing.assignment = {
            ...existing.assignment,
            ...body.assignment,
            id: body.assignment_id,
          };
        }

        if (body.staff) {
          existing.staff = body.staff;
        }

        // Resume PENDING, REVIEW or IN_PROGRESS execution
        existing.status = "IN_PROGRESS";
        existing.completed_at = null;

        // Preserve already uploaded images
        updateMockTaskAssignmentStatus(
          body.assignment_id,
          "IN_PROGRESS",
        );

        await persistExecutions();

        return HttpResponse.json(existing);
      }

      // Update original task assignment
      const assignmentUpdated = updateMockTaskAssignmentStatus(
        body.assignment_id,
        "IN_PROGRESS",
      );

      if (!assignmentUpdated) {
        return HttpResponse.json(
          { detail: "Task assignment not found" },
          { status: 404 },
        );
      }

      // Create new execution
      const item: Execution = {
        id: nextExecutionId++,
        assignment: {
          ...(body.assignment ?? {}),
          id: body.assignment_id,
        },
        ...(body.staff
          ? {
              staff: body.staff,
            }
          : {}),
        status: "IN_PROGRESS",
        started_at: new Date().toISOString(),
        completed_at: null,
        images: [],
        ai: null,
      };

      executions.push(item);

      await persistExecutions();

      return HttpResponse.json(item, { status: 201 });
    },
  ),

  // --------------------------------------------------
  // STAFF: UPLOAD BEFORE / AFTER PHOTO
  // --------------------------------------------------

  http.post(
    `${BASE}/staff/task-executions/:id/images`,
    async ({ params, request }) => {
      await restoreExecutions();

      try {
        const execution = executions.find(
          (item) => item.id === Number(params.id),
        );

        if (!execution) {
          return executionNotFound();
        }

        if (execution.status !== "IN_PROGRESS") {
          return HttpResponse.json(
            { detail: "Execution is not in progress" },
            { status: 409 },
          );
        }

        const formData = await request.formData();
        const uploadedFile = formData.get("file");

        if (!(uploadedFile instanceof File)) {
          return HttpResponse.json(
            { detail: "Please upload an image file" },
            { status: 400 },
          );
        }

        if (!uploadedFile.type.startsWith("image/")) {
          return HttpResponse.json(
            { detail: "Only image files are allowed" },
            { status: 400 },
          );
        }

        if (uploadedFile.size === 0) {
          return HttpResponse.json(
            { detail: "Selected image is empty" },
            { status: 400 },
          );
        }

        if (uploadedFile.size > 5 * 1024 * 1024) {
          return HttpResponse.json(
            { detail: "Image size must not exceed 5 MB" },
            { status: 413 },
          );
        }

        const imageType = String(
          formData.get("type") ?? "BEFORE",
        );

        if (
          imageType !== "BEFORE" &&
          imageType !== "AFTER"
        ) {
          return HttpResponse.json(
            { detail: "Invalid image type" },
            { status: 400 },
          );
        }

        const imageUrl = await fileToDataUrl(uploadedFile);

        const image: ExecutionImage = {
          id: nextImageId++,
          type: imageType,
          url: imageUrl,
          latitude: Number(
            formData.get("latitude") ?? 26.9125,
          ),
          longitude: Number(
            formData.get("longitude") ?? 75.7871,
          ),
          distance_m: 18,
          created_at: new Date().toISOString(),
        };

        // Replace previous photo of the same type
        execution.images = execution.images.filter(
          (item) => item.type !== imageType,
        );

        execution.images.push(image);

        await persistExecutions();

        return HttpResponse.json(image, { status: 201 });
      } catch (error) {
        console.error("PHOTO UPLOAD HANDLER ERROR:", error);

        return HttpResponse.json(
          {
            detail:
              error instanceof Error
                ? error.message
                : "Photo upload failed",
          },
          { status: 500 },
        );
      }
    },
  ),

  // --------------------------------------------------
  // STAFF: COMPLETE TASK EXECUTION
  // --------------------------------------------------

  http.post(
    `${BASE}/staff/task-executions/:id/complete`,
    async ({ params }) => {
      await restoreExecutions();

      const execution = executions.find(
        (item) => item.id === Number(params.id),
      );

      if (!execution) {
        return executionNotFound();
      }

      if (execution.status !== "IN_PROGRESS") {
        return HttpResponse.json(
          { detail: "Execution is not in progress" },
          { status: 409 },
        );
      }

      const hasBeforePhoto = execution.images.some(
        (image) => image.type === "BEFORE",
      );

      const hasAfterPhoto = execution.images.some(
        (image) => image.type === "AFTER",
      );

      if (!hasBeforePhoto || !hasAfterPhoto) {
        return HttpResponse.json(
          {
            detail:
              "Before and after photos are required to complete this task",
          },
          { status: 400 },
        );
      }

      // Execution is submitted for admin review
      execution.status = "PENDING";
      execution.completed_at = new Date().toISOString();

      execution.ai = {
        status: "PENDING",
      };

      // Update assignment status
      updateMockTaskAssignmentStatus(
        Number(execution.assignment?.id),
        "COMPLETED",
      );

      await persistExecutions();

      return HttpResponse.json(execution);
    },
  ),

  // --------------------------------------------------
  // STAFF: GET EXECUTION DETAILS
  // --------------------------------------------------

  http.get(
    `${BASE}/staff/task-executions/:id`,
    async ({ params }) => {
      await restoreExecutions();

      const execution = executions.find(
        (item) => item.id === Number(params.id),
      );

      if (!execution) {
        return executionNotFound();
      }

      return HttpResponse.json(execution);
    },
  ),

  // --------------------------------------------------
  // ADMIN: LIST EXECUTIONS
  // --------------------------------------------------

  http.get(
    `${BASE}/admin/task-executions`,
    async ({ request }) => {
      await restoreExecutions();

      const url = new URL(request.url);

      const status = url.searchParams.get("status");
      const staffId = url.searchParams.get("staff_id");
      const search = url.searchParams.get("search")?.toLowerCase();
      const from = url.searchParams.get("from");
      const to = url.searchParams.get("to");
      const minScore = url.searchParams.get("min_score");
      const maxScore = url.searchParams.get("max_score");

      let items = [...executions];

      if (status) {
        items = items.filter(
          (item) => item.status === status,
        );
      }

      if (staffId) {
        items = items.filter(
          (item) => item.staff?.id === Number(staffId),
        );
      }

      if (from) {
        items = items.filter(
          (item) =>
            String(item.assignment.date ?? "") >= from,
        );
      }

      if (to) {
        items = items.filter(
          (item) =>
            String(item.assignment.date ?? "") <= to,
        );
      }

      if (search) {
        items = items.filter((item) =>
          JSON.stringify(item).toLowerCase().includes(search),
        );
      }

      if (minScore) {
        items = items.filter(
          (item) =>
            Number(item.ai?.score ?? 0) >= Number(minScore),
        );
      }

      if (maxScore) {
        items = items.filter(
          (item) =>
            Number(item.ai?.score ?? 100) <= Number(maxScore),
        );
      }

      return HttpResponse.json({
        items,
        total: items.length,
        page: 1,
        page_size: items.length,
      });
    },
  ),

  // --------------------------------------------------
  // ADMIN: GET EXECUTION DETAILS
  // --------------------------------------------------

  http.get(
    `${BASE}/admin/task-executions/:id`,
    async ({ params }) => {
      await restoreExecutions();

      const execution = executions.find(
        (item) => item.id === Number(params.id),
      );

      if (!execution) {
        return executionNotFound();
      }

      return HttpResponse.json(execution);
    },
  ),

  // --------------------------------------------------
  // ADMIN: APPROVE EXECUTION
  // --------------------------------------------------

  http.post(
    `${BASE}/admin/task-executions/:id/approve`,
    async ({ params }) => {
      await restoreExecutions();

      const execution = executions.find(
        (item) => item.id === Number(params.id),
      );

      if (!execution) {
        return executionNotFound();
      }

      execution.status = "COMPLETED";

      updateMockTaskAssignmentStatus(
        Number(execution.assignment?.id),
        "COMPLETED",
      );

      if (execution.ai) {
        execution.ai.status = "APPROVED";
      }

      await persistExecutions();

      return HttpResponse.json(execution);
    },
  ),

  // --------------------------------------------------
  // ADMIN: REOPEN EXECUTION
  // --------------------------------------------------

  http.post(
    `${BASE}/admin/task-executions/:id/reopen`,
    async ({ params }) => {
      await restoreExecutions();

      const execution = executions.find(
        (item) => item.id === Number(params.id),
      );

      if (!execution) {
        return executionNotFound();
      }

      execution.status = "IN_PROGRESS";
      execution.completed_at = null;

      updateMockTaskAssignmentStatus(
        Number(execution.assignment?.id),
        "IN_PROGRESS",
      );

      await persistExecutions();

      return HttpResponse.json(execution);
    },
  ),

  // --------------------------------------------------
  // ADMIN: RESCORE EXECUTION
  // --------------------------------------------------

  http.post(
    `${BASE}/admin/task-executions/:id/rescore`,
    async ({ params }) => {
      await restoreExecutions();

      const execution = executions.find(
        (item) => item.id === Number(params.id),
      );

      if (!execution) {
        return executionNotFound();
      }

      execution.ai = {
        status: "PENDING",
        score: null,
        summary: "AI review has been queued.",
      };

      await persistExecutions();

      return HttpResponse.json(execution);
    },
  ),

  // --------------------------------------------------
  // ADMIN: LIST AI RULES
  // --------------------------------------------------

  http.get(
    `${BASE}/admin/ai-rules`,
    () => {
      return HttpResponse.json({
        items: aiRules,
        total: aiRules.length,
      });
    },
  ),

  // --------------------------------------------------
  // ADMIN: CREATE AI RULE
  // --------------------------------------------------

  http.post(
    `${BASE}/admin/ai-rules`,
    async ({ request }) => {
      const body = (await request.json()) as Omit<
        AiRule,
        "id"
      >;

      const rule: AiRule = {
        id: nextRuleId++,
        ...body,
      };

      aiRules.push(rule);

      return HttpResponse.json(rule, { status: 201 });
    },
  ),

  // --------------------------------------------------
  // ADMIN: UPDATE AI RULE
  // --------------------------------------------------

  http.patch(
    `${BASE}/admin/ai-rules/:id`,
    async ({ params, request }) => {
      const rule = aiRules.find(
        (item) => item.id === Number(params.id),
      );

      if (!rule) {
        return aiRuleNotFound();
      }

      const body = (await request.json()) as Partial<AiRule>;

      Object.assign(rule, body);

      return HttpResponse.json(rule);
    },
  ),

  // --------------------------------------------------
  // ADMIN: DELETE AI RULE
  // --------------------------------------------------

  http.delete(
    `${BASE}/admin/ai-rules/:id`,
    ({ params }) => {
      const index = aiRules.findIndex(
        (item) => item.id === Number(params.id),
      );

      if (index === -1) {
        return aiRuleNotFound();
      }

      aiRules.splice(index, 1);

      return new HttpResponse(null, { status: 204 });
    },
  ),
];
