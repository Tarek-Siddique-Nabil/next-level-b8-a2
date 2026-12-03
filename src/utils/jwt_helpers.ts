import jwt from "jsonwebtoken";
import { config } from "@/config/env";

type TokenPayload = {
	id: number;
	role: "attendee" | "organizer";
};

const generateToken = (payload: TokenPayload) => {
	return jwt.sign(payload, config.jwt_secret, {
		expiresIn: config.jwt_expires_in_seconds,
	});
};

const verifyToken = (token: string) => {
	return jwt.verify(token, config.jwt_secret);
};

export const jwtHelpers = { generateToken, verifyToken };
