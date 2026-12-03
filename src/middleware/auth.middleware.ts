import type { RequestHandler } from "express";
import { jwtHelpers } from "@/utils/jwt_helpers";

export type AuthenticatedUser = {
	id: number;
	role: "attendee" | "organizer";
};

declare global {
	namespace Express {
		interface Request {
			user?: AuthenticatedUser;
		}
	}
}

const isAuthenticatedUser = (value: unknown): value is AuthenticatedUser =>
	typeof value === "object" &&
	value !== null &&
	"id" in value &&
	typeof value.id === "number" &&
	Number.isInteger(value.id) &&
	"role" in value &&
	(value.role === "attendee" || value.role === "organizer");

export const authenticate: RequestHandler = (req, res, next) => {
	const authorization = req.header("Authorization");
	const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1] ?? authorization;

	if (!token) {
		res
			.status(401)
			.json({ success: false, message: "Authentication required" });
		return;
	}

	try {
		const payload: unknown = jwtHelpers.verifyToken(token);
		if (!isAuthenticatedUser(payload)) {
			res.status(401).json({ success: false, message: "Invalid token" });
			return;
		}

		req.user = { id: payload.id, role: payload.role };
		next();
	} catch {
		res.status(401).json({ success: false, message: "Invalid token" });
	}
};

export const requireOrganizer: RequestHandler = (req, res, next) => {
	if (req.user?.role !== "organizer") {
		res
			.status(403)
			.json({ success: false, message: "Organizer access required" });
		return;
	}

	next();
};
