import app from "@/app";
import { pool } from "@/config/db";
import { config } from "@/config/env";

const startServer = async (): Promise<void> => {
    try {
        await pool.query("SELECT NOW()");
        app.listen(config.port, () => {
            console.info(`Server listening on port localhost:${config.port}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        await pool.end();
        process.exitCode = 1;
    }
};

void startServer();
