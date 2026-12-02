import type { ErrorRequestHandler } from "express";

const errorMiddleware: ErrorRequestHandler = (
	error: unknown,
	_request,
	response,
	_next,
) => {
	console.error(error);
	const statusCode =
		typeof error === "object" &&
		error !== null &&
		"statusCode" in error &&
		typeof error.statusCode === "number" &&
		error.statusCode >= 400 &&
		error.statusCode <= 599
			? error.statusCode
			: 500;
	const message =
		statusCode === 500
			? "Internal Server Error"
			: error instanceof Error
				? error.message
				: "Request failed";

	response.status(statusCode).json({
		success: false,
		message,
	});
};

export default errorMiddleware;
