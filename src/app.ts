import cors from "cors";
import express, { type Express } from "express";
import errorMiddleware from "@/middleware/error.middleware";

const app: Express = express();

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//  global error middleware
app.use(errorMiddleware);

// root path
app.get("/", (_req, res) => {
    res.send({
        message: "Welcome From EventHive Assignment",
    });
});

export default app;
