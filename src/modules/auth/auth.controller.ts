import type { RequestHandler } from "express";
import { authService } from "./auth.service";

const register: RequestHandler = async (req, res, next) => {
	try {
		const result = await authService.register(req.body);
		res.status(201).json({
			success: true,
			message: "User registered successfully",
			data: result,
		});
	} catch (error: unknown) {
		next(error);
	}
};

const login: RequestHandler = async (req, res, next) => {
	try {
		const result = await authService.login(req.body);
		res.status(200).json({
			success: true,
			message: "Login successful",
			data: result,
		});
	} catch (error: unknown) {
		next(error);
	}
};

export const authController: {
	register: RequestHandler;
	login: RequestHandler;
} = { register, login };
