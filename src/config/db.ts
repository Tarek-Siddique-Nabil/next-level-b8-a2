import pg, { Pool } from "pg";


export const pool = new Pool({
    connectionString: config
})