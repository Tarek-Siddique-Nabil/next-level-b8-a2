import type { RequestHandler } from "express";
import type { ZodType } from "zod";

export const validateSchema = (schema: ZodType): RequestHandler => {
	return async (req, res, next) => {
		const validationResult = await schema.safeParseAsync(req.body);

		if (!validationResult.success) {
			res.status(400).json({
				success: false,
				message: "Validation Error",
				errors: validationResult.error.issues.map((issue) => ({
					field: issue.path.join(".") || "body",
					message: issue.message,
				})),
			});
			return;
		}

		req.body = validationResult.data;
		next();
	};
};
