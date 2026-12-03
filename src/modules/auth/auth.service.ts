import { AppError } from "@/utils/app-error";
import { jwtHelpers } from "@/utils/jwt_helpers";
import { passwordHelpers } from "../../utils/password_helpers";
import type { LoginInput, SignupInput } from "./auth.interface";
import { authRepository } from "./auth.repository";

const isUniqueViolation = (error: unknown): error is { code: string } =>
	typeof error === "object" &&
	error !== null &&
	"code" in error &&
	error.code === "23505";

const register = async (payload: SignupInput) => {
	const hashedPassword = await passwordHelpers.hashPassword(payload.password);

	try {
		return await authRepository.createUser(payload, hashedPassword);
	} catch (error: unknown) {
		if (isUniqueViolation(error)) {
			throw new AppError("Email already registered", 409);
		}

		throw error;
	}
};

const login = async (loginPayload: LoginInput) => {
	const user = await authRepository.findUserByEmail(loginPayload.email);
	const passwordMatches = user
		? await passwordHelpers.compareHash(loginPayload.password, user.password)
		: false;

	if (!user || !passwordMatches) {
		throw new AppError("Invalid email or password", 401);
	}

	const token = jwtHelpers.generateToken({
		id: user.id,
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
