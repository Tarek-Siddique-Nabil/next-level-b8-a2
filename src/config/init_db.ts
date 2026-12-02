import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pool } from "./db";

const initDatabase = async () => {
	const schema = await readFile(resolve(process.cwd(), "schema.sql"), "utf8");
	await pool.query(schema);
};

export default { initDatabase };
