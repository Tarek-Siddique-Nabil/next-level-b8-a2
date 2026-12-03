import type { RequestHandler } from "express";
import { AppError } from "@/utils/app-error";
import { bookingIdSchema } from "./booking.interface";
import { bookingService } from "./booking.service";

const parseBookingId = (id: unknown) => {
	if (typeof id !== "string") {
		throw new AppError("Invalid booking id", 400);
	}
	const result = bookingIdSchema.safeParse(id);
	if (!result.success) {
		throw new AppError("Invalid booking id", 400);
	}
	return result.data;
};

const create: RequestHandler = async (req, res, next) => {
	try {
		if (!req.user) {
			res
				.status(401)
				.json({ success: false, message: "Authentication required" });
			return;
		}

		const result = await bookingService.create(req.body, req.user.id);
		res.status(201).json({
			success: true,
			message: "Tickets booked successfully",
			data: result,
		});
	} catch (error: unknown) {
		next(error);
	}
};

const getAll: RequestHandler = async (req, res, next) => {
	try {
		if (!req.user) {
			res
				.status(401)
				.json({ success: false, message: "Authentication required" });
			return;
		}

		const result = await bookingService.getAllForAttendee(req.user.id);
		res.status(200).json({
			success: true,
			message: "Bookings retrieved successfully",
			data: result,
		});
	} catch (error: unknown) {
		next(error);
	}
};

const cancel: RequestHandler = async (req, res, next) => {
	try {
		if (!req.user) {
			res
				.status(401)
				.json({ success: false, message: "Authentication required" });
			return;
		}

		const result = await bookingService.cancel(
			parseBookingId(req.params.id),
			req.user.id,
		);
		res.status(200).json({
			success: true,
			message: "Booking cancelled successfully",
			data: result,
		});
	} catch (error: unknown) {
		next(error);
	}
};

export const bookingController: {
	create: RequestHandler;
	getAll: RequestHandler;
	cancel: RequestHandler;
} = { create, getAll, cancel };
