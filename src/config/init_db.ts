import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { databaseRepository } from "@/repositories/database.repository";

const initDatabase = async () => {
	const schema = await readFile(resolve(process.cwd(), "schema.sql"), "utf8");
	await databaseRepository.applySchema(schema);
};

export default { initDatabase };
