import type { ErrorRequestHandler } from "express";
import { AppError } from "@/utils/app-error";

const errorMiddleware: ErrorRequestHandler = (
	error: unknown,
	_request,
	response,
	_next,
) => {
	console.error(error);
	const statusCode = error instanceof AppError ? error.statusCode : 500;
	const message =
		error instanceof AppError ? error.message : "Internal Server Error";

	response.status(statusCode).json({
		success: false,
		message,
	});
};

export default errorMiddleware;
