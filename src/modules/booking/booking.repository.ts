import type { PoolClient } from "pg";
import { pool } from "@/config/db";
import { AppError } from "@/utils/app-error";
import type { CreateBookingInput } from "./booking.interface";

type BookingRow = {
	id: number;
	event_id: number;
	attendee_id: number;
	tickets_booked: number;
	total_price: string;
	status: "confirmed" | "cancelled";
	created_at: Date;
	updated_at: Date;
};

const withTransaction = async <T>(
	action: (client: PoolClient) => Promise<T>,
): Promise<T> => {
	const client = await pool.connect();
	let transactionStarted = false;

	try {
		await client.query("BEGIN");
		transactionStarted = true;
		const result = await action(client);
		await client.query("COMMIT");
		transactionStarted = false;
		return result;
	} catch (error: unknown) {
		if (transactionStarted) {
			await client.query("ROLLBACK");
		}
		throw error;
	} finally {
		client.release();
	}
};

const create = (input: CreateBookingInput, attendeeId: number) =>
	withTransaction(async (client) => {
		const eventResult = await client.query<{
			id: number;
			date: Date;
			available_seats: number;
			organizer_id: number;
		}>(
			`SELECT id, date, available_seats, organizer_id
			FROM events
			WHERE id = $1
			FOR UPDATE`,
			[input.event_id],
		);
		const event = eventResult.rows[0];
		if (!event) {
			throw new AppError("Event not found", 404);
		}
		if (event.organizer_id === attendeeId) {
			throw new AppError("You cannot book your own event", 403);
		}
		if (new Date(event.date).getTime() <= Date.now()) {
			throw new AppError("Cannot book an event that has already passed", 400);
		}
		if (event.available_seats < input.tickets_booked) {
			throw new AppError("Insufficient available seats for this event", 400);
		}

		await client.query(
			`UPDATE events
			SET available_seats = available_seats - $2
			WHERE id = $1`,
			[input.event_id, input.tickets_booked],
		);

		const result = await client.query<BookingRow>(
			`INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price)
			SELECT id, $2, $3, price * $3
			FROM events
			WHERE id = $1
			RETURNING *`,
			[input.event_id, attendeeId, input.tickets_booked],
		);
		return result.rows[0];
	});

type BookingHistoryRow = {
	id: number;
	event_id: number;
	event_title: string;
	event_date: Date;
	event_location: string;
	tickets_booked: number;
	total_price: string;
	status: "confirmed" | "cancelled";
	created_at: Date;
};

const getAllForAttendee = async (attendeeId: number) => {
	const result = await pool.query<BookingHistoryRow>(
		`SELECT b.id, e.id AS event_id, e.title AS event_title,
			e.date AS event_date, e.location AS event_location,
			b.tickets_booked, b.total_price, b.status, b.created_at
		FROM bookings b
		JOIN events e ON e.id = b.event_id
		WHERE b.attendee_id = $1
		ORDER BY b.created_at DESC`,
		[attendeeId],
	);
	return result.rows.map(
		({ event_id, event_title, event_date, event_location, ...booking }) => ({
			...booking,
			event: {
				id: event_id,
				title: event_title,
				date: event_date,
				location: event_location,
			},
		}),
	);
};

const cancel = (id: number, attendeeId: number) =>
	withTransaction(async (client) => {
		const bookingResult = await client.query<BookingRow>(
			"SELECT * FROM bookings WHERE id = $1 FOR UPDATE",
			[id],
		);
		const booking = bookingResult.rows[0];
		if (!booking) {
			throw new AppError("Booking not found", 404);
		}
		if (booking.attendee_id !== attendeeId) {
			throw new AppError("You do not own this booking", 403);
		}
		if (booking.status === "cancelled") {
			throw new AppError("Booking has already been cancelled", 409);
		}

		const eventResult = await client.query<{ date: Date }>(
			"SELECT date FROM events WHERE id = $1 FOR UPDATE",
			[booking.event_id],
		);
		const event = eventResult.rows[0];
		if (!event) {
			throw new AppError("Event not found", 404);
		}
		if (new Date(event.date).getTime() <= Date.now()) {
			throw new AppError(
				"Cannot cancel a booking for an event that has already passed",
				400,
			);
		}

		const cancelledResult = await client.query<BookingRow>(
			"UPDATE bookings SET status = 'cancelled' WHERE id = $1 RETURNING *",
			[id],
		);
		await client.query(
			`UPDATE events
			SET available_seats = LEAST(total_seats, available_seats + $2)
			WHERE id = $1`,
			[booking.event_id, booking.tickets_booked],
		);

		return cancelledResult.rows[0];
	});

export const bookingRepository = {
	create,
	getAllForAttendee,
	cancel,
};
