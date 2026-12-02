import { z } from "zod";

export const userSchema = z.object({
	name: z.string().min(1),
	email: z.email(),
	password: z.string().min(8),
	role: z.enum(["attendee", "organizer"]).default("attendee"),
});

export const loginSchema = z.object({
	email: z.email(),
	password: z.string().min(1),
});

export type SignupInput = z.infer<typeof userSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type User = {
	id: string;
	name: string;
	email: string;
	password: string;
	role: "attendee" | "organizer";
};
export type RegisteredUser = Omit<User, "password"> & {
	created_at: Date;
	updated_at: Date;
};
