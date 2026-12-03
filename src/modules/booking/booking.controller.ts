import type { RequestHandler } from "express";
import { bookingIdSchema, type CreateBookingInput } from "./booking.interface";
import { bookingService } from "./booking.service";

class BookingRequestError extends Error {
	constructor(
		message: string,
		readonly statusCode: number,
	) {
		super(message);
		this.name = "BookingRequestError";
	}
}

const parseBookingId = (id: unknown) => {
	if (typeof id !== "string" || !bookingIdSchema.safeParse(id).success) {
		throw new BookingRequestError("Invalid booking id", 400);
	}
	return id;
};

const create: RequestHandler = async (req, res, next) => {
	try {
		if (!req.user) {
			res
				.status(401)
				.json({ success: false, message: "Authentication required" });
			return;
		}

		const result = await bookingService.create(
			req.body as CreateBookingInput,
			req.user.id,
		);
		res.status(201).json({
			success: true,
			message: "Booking created successfully",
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

const getById: RequestHandler = async (req, res, next) => {
	try {
		if (!req.user) {
			res
				.status(401)
				.json({ success: false, message: "Authentication required" });
			return;
		}

		const result = await bookingService.getById(
			parseBookingId(req.params.id),
			req.user.id,
		);
		res.status(200).json({
			success: true,
			message: "Booking retrieved successfully",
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
	getById: RequestHandler;
	cancel: RequestHandler;
} = { create, getAll, getById, cancel };
