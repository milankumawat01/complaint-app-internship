
import { staffHandlers } from "./staff";
import { authHandlers } from "./auth";
import { adminsHandlers } from "./admins";
import { locationsHandlers } from "./locations";
import { complaintsHandlers } from "./complaints";
import { executionsHandlers } from "./executions";
import { inventoryHandlers } from "./inventory";
import { notificationsHandlers } from "./notifications";
import { dashboardsHandlers } from "./dashboards";
import { formsHandlers } from "./forms";
import { tasksHandlers } from "./tasks";

export const handlers = [
  ...staffHandlers,
  ...authHandlers,
  ...adminsHandlers,
  ...locationsHandlers,
  ...complaintsHandlers,
  ...tasksHandlers,

  // Register dashboard routes before dynamic execution :id routes
  ...dashboardsHandlers,

  ...executionsHandlers,
  ...inventoryHandlers,
  ...notificationsHandlers,
  ...formsHandlers,
];
