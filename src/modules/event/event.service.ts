import type { PoolClient } from "pg";
import { pool } from "@/config/db";
import type {
    CreateEventInput,
    EventRecord,
    UpdateEventInput,
} from "./event.interface";

class EventError extends Error {
    constructor(
        message: string,
        readonly statusCode: number,
    ) {
        super(message);
        this.name = "EventError";
    }
}

const create = async (input: CreateEventInput, organizerId: string) => {
    const result = await pool.query<EventRecord>(
        `INSERT INTO events
			(title, description, category, date, location, total_seats, available_seats, price, organizer_id)
		VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
		RETURNING *`,
        [
            input.title,
            input.description,
            input.category,
            input.date,
            input.location,
            input.total_seats,
            input.price,
            organizerId,
        ],
    );

    return result.rows[0];
};

const getAll = async (search?: string) => {
    if (search !== undefined) {
        const result = await pool.query<EventRecord>(
            `SELECT * FROM events
			WHERE title ILIKE $1 OR description ILIKE $1
			ORDER BY created_at DESC`,
            [`%${search}%`],
        );
        return result.rows;
    }

    const result = await pool.query<EventRecord>(
        "SELECT * FROM events ORDER BY created_at DESC",
    );
    return result.rows;
};

const getById = async (id: string) => {
    const result = await pool.query<
        EventRecord & {
            organizer_name: string;
            organizer_email: string;
        }
    >(
        `SELECT e.*, u.name AS organizer_name, u.email AS organizer_email
		FROM events e
		JOIN users u ON u.id = e.organizer_id
		WHERE e.id = $1`,
        [id],
    );
    const event = result.rows[0];
    if (!event) {
        throw new EventError("Event not found", 404);
    }

    const { organizer_name, organizer_email, ...eventData } = event;
    return {
        ...eventData,
        organizer: {
            id: event.organizer_id,
            name: organizer_name,
            email: organizer_email,
        },
    };
};

const getOwnedEvent = async (
    client: PoolClient,
    id: string,
    organizerId: string,
) => {
    const result = await client.query<EventRecord>(
        "SELECT * FROM events WHERE id = $1 FOR UPDATE",
        [id],
    );
    const event = result.rows[0];
    if (!event) {
        throw new EventError("Event not found", 404);
    }
    if (event.organizer_id !== organizerId) {
        throw new EventError("You do not own this event", 403);
    }
    return event;
};

const update = async (
    id: string,
    organizerId: string,
    input: UpdateEventInput,
) => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        await getOwnedEvent(client, id, organizerId);

        const fields = Object.entries(input) as [
            keyof UpdateEventInput,
            UpdateEventInput[keyof UpdateEventInput],
        ][];
        const values: unknown[] = [];
        const assignments = fields.map(([field, value]) => {
            values.push(value);
            return `${field} = $${values.length}`;
        });

        if (input.total_seats !== undefined) {
            const soldResult = await client.query<{ sold: string }>(
                `SELECT COALESCE(SUM(tickets_booked), 0)::text AS sold
				FROM bookings
				WHERE event_id = $1 AND status = 'confirmed'`,
                [id],
            );
            const sold = Number(soldResult.rows[0]?.sold ?? 0);
            const availableSeats = input.total_seats - sold;
            if (availableSeats < 0) {
                throw new EventError(
                    "Total seats cannot be lower than confirmed tickets sold",
                    400,
                );
            }
            values.push(availableSeats);
            assignments.push(`available_seats = $${values.length}`);
        }

        values.push(id);
        const result = await client.query<EventRecord>(
            `UPDATE events SET ${assignments.join(", ")}
			WHERE id = $${values.length}
			RETURNING *`,
            values,
        );
        await client.query("COMMIT");
        return result.rows[0];
    } catch (error: unknown) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

const deleteEvent = async (id: string, organizerId: string) => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        await getOwnedEvent(client, id, organizerId);

        const bookings = await client.query(
            `SELECT 1 FROM bookings
			WHERE event_id = $1 AND status = 'confirmed'
			LIMIT 1`,
            [id],
        );
        if (bookings.rowCount) {
            throw new EventError("Event has confirmed bookings", 400);
        }

        await client.query("DELETE FROM events WHERE id = $1", [id]);
        await client.query("COMMIT");
    } catch (error: unknown) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

export const eventService = {
    create,
    getAll,
    getById,
    update,
    delete: deleteEvent,
};
