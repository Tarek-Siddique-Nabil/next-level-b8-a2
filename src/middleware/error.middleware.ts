import type { ErrorRequestHandler } from "express";

const errorMiddleware: ErrorRequestHandler = (
	error,
	_request,
	response,
	_next,
) => {
	console.error(error);
	response.status(500).json({
		success: false,
		message: "Internal server error",
	});
};

export default errorMiddleware;
