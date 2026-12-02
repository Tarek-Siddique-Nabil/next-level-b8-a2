import cors from "cors";
import express, { type Express } from "express";
import errorMiddleware from "@/middleware/error.middleware";

const app: Express = express();

app.use(cors());
app.use(express.json());
app.use(errorMiddleware);

export default app;
