import { type Router as ExpressRouter, Router } from "express";
import { validateSchema } from "@/middleware/zod.middleware";
import { authController } from "./auth.controller";
import { loginSchema, signupSchema } from "./auth.interface";

const authRouter: ExpressRouter = Router();

authRouter.post(
	"/signup",
	validateSchema(signupSchema),
	authController.register,
);
authRouter.post("/login", validateSchema(loginSchema), authController.login);

export default authRouter;
