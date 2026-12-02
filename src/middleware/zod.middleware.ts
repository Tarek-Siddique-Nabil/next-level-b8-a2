import type { RequestHandler } from "express";
import type { ZodType } from "zod";

export const validateSchema = (schema: ZodType): RequestHandler => {
	return async (req, res, next) => {
		const validationResult = await schema.safeParseAsync(req.body);

		if (!validationResult.success) {
			res.status(400).json({
				success: false,
				message: "Validation failed",
				errors: validationResult.error.issues,
			});
			return;
		}

		req.body = validationResult.data;
		next();
	};
};
