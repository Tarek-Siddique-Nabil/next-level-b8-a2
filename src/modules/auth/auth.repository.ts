import { pool } from "@/config/db";
import type { AuthUser, RegisteredUser, SignupInput } from "./auth.interface";

const createUser = async (
	input: SignupInput,
	hashedPassword: string,
): Promise<RegisteredUser> => {
	const result = await pool.query<RegisteredUser>(
		`INSERT INTO users (name, email, password, role)
		VALUES ($1, $2, $3, $4)
		RETURNING id, name, email, role, created_at, updated_at`,
		[input.name, input.email, hashedPassword, input.role],
	);
	const user = result.rows[0];
	if (!user) {
		throw new Error("User insert returned no row");
	}
	return user;
};

const findUserByEmail = async (
	email: string,
): Promise<AuthUser | undefined> => {
	const result = await pool.query<AuthUser>(
		"SELECT id, name, email, password, role FROM users WHERE email = $1",
		[email],
	);
	return result.rows[0];
};

export const authRepository = { createUser, findUserByEmail };
