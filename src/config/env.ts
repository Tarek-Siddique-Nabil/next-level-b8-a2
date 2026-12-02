import dotenv from "dotenv";

dotenv.config();

const required = (name: string): string => {
	const value = process.env[name];

	if (!value) {
		throw new Error(`Missing required environment variable: ${name}`);
	}

	return value;
};

const port = Number(process.env.PORT ?? 3000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
	throw new Error("PORT must be an integer between 1 and 65535");
}

export const config = {
	node_env: process.env.NODE_ENV ?? "development",
	port,
	connection_string: required("DATABASE_URL"),
	jwt_secret: required("JWT_SECRET"),
};
