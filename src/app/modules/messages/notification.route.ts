import { Router } from "express";
import auth from "../../middlewares/auth";
import validateRequest from "../../middlewares/validateRequest";
import { NotificationController } from "./notification.controller";
import { NotificationValidation } from "./messages.validation";
const route = Router();

// Everyone has their own notifications; only employees have settings
const internal = auth("SUPERADMIN", "ADMIN", "OFFICE", "FIELD");
// The list, the unread count and reading / deleting also work for customers and subcontractors:
// every query only touches the rows of the person who is logged in
const anyUser = auth("SUPERADMIN", "ADMIN", "OFFICE", "FIELD", "CUSTOMER", "SUBCONTRACTOR");

route.get("/", anyUser, NotificationController.getNotifications);

// Static paths before /:id
route.get("/summary", anyUser, NotificationController.getSummary);
route.get("/preferences", internal, NotificationController.getPreferences);
route.put("/preferences", internal, validateRequest(NotificationValidation.setPreferences), NotificationController.setPreferences);
route.post("/read-all", anyUser, NotificationController.markAllRead);
route.post("/read-record", anyUser, validateRequest(NotificationValidation.readEntity), NotificationController.markRecordRead);
route.delete("/read", anyUser, NotificationController.clearRead);

route.post("/:id/read", anyUser, NotificationController.markRead);
route.delete("/:id", anyUser, NotificationController.deleteNotification);

export const NotificationRoute = route;
