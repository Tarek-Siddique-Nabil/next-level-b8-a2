import type { NextFunction, Request, Response } from "express";

const errorMiddleware = (
    error: any,
    _request: Request,
    response: Response,
    _next: NextFunction,
) => {
    console.error(error);
    const statusCode = error.statusCode ?? 500;
    const message = error.message || "Internal Server Error";
    const errorDetails = error;

    response.status(statusCode).send({
        message,
        error: errorDetails,
    });
};

export default errorMiddleware;
