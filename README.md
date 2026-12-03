# EventHive API

A TypeScript, Express, and PostgreSQL API for community events, ticket bookings, and organizer-managed event listings. It supports attendee and organizer roles, event search, seat inventory, booking history, and cancellation.

## Submission links

- **Live deployment:** Pending deployment
- **Interview video:** Pending upload

Replace these entries with the public service URL and the public Google Drive or unlisted YouTube interview link before submitting.

## Requirements

- Node.js 22.x or 24.x
- pnpm
- PostgreSQL

## Local setup

1. Install dependencies: `pnpm install`
2. Create `.env.local` from `.env.example` and set `DATABASE_URL` and a strong `JWT_SECRET`. If `.env.local` already exists, add any missing variables without replacing its existing values.
3. Start the server with `pnpm dev`.

The server reads `.env.local` for local development and applies `schema.sql` at startup. If your database was created using the earlier UUID-based schema, back it up and run `migrations/001_uuid_to_integer_ids.sql` once before starting the updated app. The migration preserves users, events, and bookings while remapping their IDs and relationships. Do not run it against a fresh database or run it more than once.

To create a production build, run `pnpm build`, then `pnpm start`. Set the same environment variables in the deployment platform.

## Environment variables

| Variable         | Required | Description                                                                       |
| ---------------- | -------- | --------------------------------------------------------------------------------- |
| `DATABASE_URL`   | Yes      | PostgreSQL connection string                                                      |
| `JWT_SECRET`     | Yes      | Secret used to sign and verify access tokens                                      |
| `JWT_EXPIRES_IN` | No       | Token lifetime: positive duration such as `7d`, `24h`, or `30m`; defaults to `7d` |
| `PORT`           | No       | HTTP port; defaults to `3000`                                                     |

## Authentication and response format

Protected routes accept `Authorization: Bearer <token>` or `Authorization: <token>`. Signup and login are public. Successful responses use `{ "success": true, "message": "...", "data": ... }`; errors use `{ "success": false, "message": "..." }`. Validation errors also include an `errors` array.

IDs are positive integers. Event and booking identifiers in URL paths are integers.
Event objects expose `id`, `title`, `description`, `category`, `date`, `location`, `total_seats`, `available_seats`, `price`, `organizer_id`, `created_at`, and `updated_at`; `price` is returned as a two-decimal string.

## API

### Authentication

| Method and path            | Access | Request body                                                                                                            | Success                                                                                                                       |
| -------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `POST /api/v1/auth/signup` | Public | `{ "name": "...", "email": "...", "password": "...", "role": "attendee" }`; `role` may be omitted or set to `organizer` | `201 User registered successfully`; data has `id`, `name`, `email`, `role`, `created_at`, and `updated_at` (never `password`) |
| `POST /api/v1/auth/login`  | Public | `{ "email": "...", "password": "..." }`                                                                                 | `200 Login successful`; data is `{ "token": "...", "user": { "id", "name", "email", "role" } }`                               |

Signup returns `409` for an existing email. Login returns `401` with the same message for an unknown email or incorrect password. Validation failures return `400`.

### Events

| Method and path             | Access           | Request/query                                                                                 | Success                                                                                                                                                     |
| --------------------------- | ---------------- | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /api/v1/events`       | Organizer        | `{ "title", "description", "category", "date", "location", "total_seats", "price" }`          | `201 Event created successfully`; event includes its fields, generated `id`, `organizer_id`, timestamps, and `available_seats` initialized to `total_seats` |
| `GET /api/v1/events`        | Public           | Optional `?search=...`; case-insensitive partial match on title and description               | `200 Events retrieved successfully`; array of event objects, newest first; empty results return `[]`                                                        |
| `GET /api/v1/events/:id`    | Public           | Integer event ID                                                                              | `200 Event retrieved successfully`; event object with nested organizer `{ "id", "name", "email" }`                                                          |
| `PATCH /api/v1/events/:id`  | Owning organizer | One or more of `title`, `description`, `category`, `date`, `location`, `total_seats`, `price` | `200 Event updated successfully`; returns the updated event                                                                                                 |
| `DELETE /api/v1/events/:id` | Owning organizer | Integer event ID                                                                              | `200 Event deleted successfully`; `data: null`; rejected with `400` while confirmed bookings exist                                                          |

When `total_seats` changes, available seats are recalculated after accounting for confirmed tickets. A total below tickets already sold is rejected with `400`.

### Bookings

| Method and path                     | Access                 | Request                                  | Success                                                                                                                                                                                             |
| ----------------------------------- | ---------------------- | ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /api/v1/bookings`             | Any authenticated user | `{ "event_id": 1, "tickets_booked": 2 }` | `201 Tickets booked successfully`; data has booking `id`, `event_id`, `attendee_id`, `tickets_booked`, `total_price`, `status`, `created_at`, and `updated_at`                                      |
| `GET /api/v1/bookings`              | Any authenticated user | No body                                  | `200 Bookings retrieved successfully`; own bookings newest first, each with `id`, `tickets_booked`, `total_price`, `status`, `created_at`, and nested event `{ "id", "title", "date", "location" }` |
| `PATCH /api/v1/bookings/:id/cancel` | Booking owner          | Integer booking ID                       | `200 Booking cancelled successfully`; returns the booking with `status: "cancelled"` and refreshed `updated_at`                                                                                     |

An organizer cannot book their own event. Booking and cancellation are rejected for past events; insufficient inventory returns `400`. Cancelling an already-cancelled booking returns `409`.

Validation errors return `400` with field details. Missing or invalid authentication returns `401`; role, ownership, or own-event booking restrictions return `403`; missing resources return `404`; duplicate email and repeated cancellation return `409`. Unexpected failures return `500` without exposing SQL details.

## Interview video

Answer any two questions from the assignment and add the public video URL to the submission links above:

1. How JWT authentication works and how middleware verifies tokens.
2. How role-based access control protects organizer-only actions.
3. How parameterized SQL prevents injection.
4. Why PostgreSQL connection pooling is useful.
5. How centralized Express error handling handles synchronous and asynchronous failures.
