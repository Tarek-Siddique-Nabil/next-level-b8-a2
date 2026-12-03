import { z } from "zod";

const eventRecord = z.object({
	id: z.number().int().positive(),
	title: z.string().min(1).max(100),
	description: z.string().min(1),
	category: z.string().min(1).max(255),
	date: z.iso.datetime(),
	location: z.string().min(1).max(255),
	total_seats: z.number().int().positive(),
	available_seats: z.number().int().nonnegative(),
	price: z.string(),
	organizer_id: z.number().int().positive(),
	created_at: z.date(),
	updated_at: z.date(),
});

const eventFields = eventRecord.omit({
	id: true,
	available_seats: true,
	organizer_id: true,
	created_at: true,
	updated_at: true,
});

export const createEventSchema = eventFields;

export const updateEventSchema = eventFields
	.partial()
	.refine((event) => Object.keys(event).length > 0, {
		message: "At least one event field must be provided",
	});

export const eventIdSchema = z
	.string()
	.regex(/^[1-9]\d*$/, "Invalid event id")
	.transform(Number)
	.refine(Number.isSafeInteger, "Invalid event id");

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;

export type EventRecord = z.infer<typeof eventRecord>;
