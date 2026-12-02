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

export const config = {
    node_env: process.env.NODE_ENV ?? "development",
    port,
    connection_string: required("DATABASE_URL"),
    jwt_secret: required("JWT_SECRET"),
};
