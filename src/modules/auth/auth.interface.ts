import { z } from "zod";

export const userSchema = z.object({
	id: z.number().int().positive(),
	name: z.string().min(1),
	email: z.email(),
	password: z.string().min(8),
	role: z.enum(["attendee", "organizer"]).default("attendee"),
	created_at: z.date(),
	updated_at: z.date(),
});

export const signupSchema = userSchema.omit({
	id: true,
	created_at: true,
	updated_at: true,
});
export const loginSchema = userSchema.pick({
	email: true,
	password: true,
});
export const registeredUser = userSchema.omit({
	password: true,
});
export const authUserSchema = userSchema.pick({
	id: true,
	name: true,
	email: true,
	password: true,
	role: true,
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisteredUser = z.infer<typeof registeredUser>;
export type AuthUser = z.infer<typeof authUserSchema>;
