import { jwtHelpers } from "@/utils/jwt_helpers";
import { pool } from "../../config/db";
import { passwordHelpers } from "../../utils/password_helpers";
import type {
	LoginInput,
	RegisteredUser,
	SignupInput,
	User,
} from "./auth.interface";

class AuthError extends Error {
	constructor(
		message: string,
		readonly statusCode: number,
	) {
		super(message);
		this.name = "AuthError";
	}
}

const isUniqueViolation = (error: unknown): error is { code: string } =>
	typeof error === "object" &&
	error !== null &&
	"code" in error &&
	error.code === "23505";

const register = async (payload: SignupInput) => {
	const { name, email, role, password } = payload;

	const hashedPassword = await passwordHelpers.hashPassword(password);

	try {
		const result = await pool.query<RegisteredUser>(
			`INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role, created_at, updated_at`,
			[name, email, hashedPassword, role],
		);

		return result.rows[0];
	} catch (error: unknown) {
		if (isUniqueViolation(error)) {
			throw new AuthError("Email already registered", 409);
		}

		throw error;
	}
};

const login = async (loginPayload: LoginInput) => {
	const isUserExists = await pool.query<User>(
		"SELECT id, name, email, password, role FROM users WHERE email = $1",
		[loginPayload.email],
	);

	const user = isUserExists.rows[0];
	const passwordMatches = user
		? await passwordHelpers.compareHash(loginPayload.password, user.password)
		: false;

	if (!user || !passwordMatches) {
		throw new AuthError("Invalid email or password", 401);
	}

	const token = jwtHelpers.generateToken({
		id: user.id,
		email: user.email,
		role: user.role,
	});

	return {
		token,
		user: {
			id: user.id,
			name: user.name,
			email: user.email,
			role: user.role,
		},
	};
};
export const authService = {
	register,
	login,
};
