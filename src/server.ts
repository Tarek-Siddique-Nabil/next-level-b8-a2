import app from "@/app";
import { pool } from "@/config/db";
import { config } from "@/config/env";
import initDB from "@/config/init_db";
import { databaseRepository } from "@/repositories/database.repository";

const startServer = async (): Promise<void> => {
	try {
		await databaseRepository.checkConnection();
		await initDB.initDatabase();
		app.listen(config.port, () => {
			console.info(`Server listening on port localhost:${config.port}`);
		});
	} catch (error) {
		console.error("Failed to start server:", error);
		await pool.end();
		process.exitCode = 1;
	}
};

startServer();
