import { pool } from "@/config/db";

const checkConnection = async (): Promise<void> => {
	await pool.query("SELECT NOW()");
};

const applySchema = async (schema: string): Promise<void> => {
	await pool.query(schema);
};

export const databaseRepository = { checkConnection, applySchema };
