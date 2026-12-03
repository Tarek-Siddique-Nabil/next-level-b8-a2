import { type Router as ExpressRouter, Router } from "express";
import { authenticate } from "@/middleware/auth.middleware";
import { validateSchema } from "@/middleware/zod.middleware";
import { bookingController } from "./booking.controller";
import { createBookingSchema } from "./booking.interface";

const bookingRouter: ExpressRouter = Router();

bookingRouter.post(
	"/",
	authenticate,
	validateSchema(createBookingSchema),
	bookingController.create,
);
bookingRouter.get("/", authenticate, bookingController.getAll);
bookingRouter.get("/:id", authenticate, bookingController.getById);
bookingRouter.patch("/:id/cancel", authenticate, bookingController.cancel);

export default bookingRouter;
