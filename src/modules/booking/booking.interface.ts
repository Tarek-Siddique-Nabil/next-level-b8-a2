import { z } from "zod";

const bookingFields = z.object({
	event_id: z.number().int().positive(),
	tickets_booked: z.number().int().min(1, "Must be at least 1"),
});

const bookingRecord = z.object({
	id: z.number().int().positive(),
	event_id: z.number().int().positive(),
	attendee_id: z.number().int().positive(),
	tickets_booked: z.number().int().positive(),
	total_price: z.string(),
	status: z.enum(["confirmed", "cancelled"]),
	created_at: z.date(),
	updated_at: z.date(),
});

export const createBookingSchema = bookingFields;
export const bookingIdSchema = z
	.string()
	.regex(/^[1-9]\d*$/, "Invalid booking id")
	.transform(Number)
	.refine(Number.isSafeInteger, "Invalid booking id");

export type CreateBookingInput = z.infer<typeof bookingFields>;
export type BookingRecord = z.infer<typeof bookingRecord>;
