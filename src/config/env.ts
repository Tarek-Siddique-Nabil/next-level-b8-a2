import dotenv from "dotenv";

dotenv.config({
	path: ".env.local",
});

const required = (name: string): string => {
	const value = process.env[name];

	if (!value) {
		throw new Error(`Missing required environment variable: ${name}`);
	}

	return value;
};

const port = Number(process.env.PORT ?? 3000);

if (!Number.isInteger(port) || port < 1) {
	throw new Error("PORT must be an integer");
}

const jwtExpiresIn = process.env.JWT_EXPIRES_IN ?? "7d";
const expiration = /^([1-9]\d*)(s|m|h|d)$/.exec(jwtExpiresIn);

if (!expiration) {
	throw new Error("JWT_EXPIRES_IN must be a positive duration such as 7d");
}

const durationMultipliers: Record<string, number> = {
	s: 1,
	m: 60,
	h: 60 * 60,
	d: 24 * 60 * 60,
};
const [, duration, unit] = expiration;
if (!duration || !unit || durationMultipliers[unit] === undefined) {
	throw new Error("JWT_EXPIRES_IN must be a positive duration such as 7d");
}
const jwtExpiresInSeconds = Number(duration) * durationMultipliers[unit];

if (!Number.isSafeInteger(jwtExpiresInSeconds)) {
	throw new Error("JWT_EXPIRES_IN duration is too large");
}

export const config = {
	node_env: process.env.NODE_ENV ?? "development",
	port,
	connection_string: required("DATABASE_URL"),
	jwt_secret: required("JWT_SECRET"),
	jwt_expires_in_seconds: jwtExpiresInSeconds,
};
