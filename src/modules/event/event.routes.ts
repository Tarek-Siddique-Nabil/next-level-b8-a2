import { type Router as ExpressRouter, Router } from "express";
import { authenticate, requireOrganizer } from "@/middleware/auth.middleware";
import { validateSchema } from "@/middleware/zod.middleware";
import { eventController } from "./event.controller";
import { createEventSchema, updateEventSchema } from "./event.interface";

const eventRouter: ExpressRouter = Router();

eventRouter.post(
    "/",
    authenticate,
    requireOrganizer,
    validateSchema(createEventSchema),
    eventController.create,
);
eventRouter.get("/", eventController.getAll);
eventRouter.get("/:id", eventController.getById);
eventRouter.patch(
    "/:id",
    authenticate,
    requireOrganizer,
    validateSchema(updateEventSchema),
    eventController.update,
);
eventRouter.delete(
    "/:id",
    authenticate,
    requireOrganizer,
    eventController.delete,
);

export default eventRouter;
