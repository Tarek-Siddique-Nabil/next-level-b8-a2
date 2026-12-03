import cors from "cors";
import express, { type Express } from "express";
import errorMiddleware from "@/middleware/error.middleware";
import authRouter from "@/modules/auth/auth.routes";
import bookingRouter from "@/modules/booking/booking.routes";
import eventRouter from "@/modules/event/event.routes";

const app: Express = express();

app.use(cors({ origin: "*" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// root path
app.get("/", (_req, res) => {
	res.send({
		message: "Welcome From EventHive Assignment",
	});
});

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);

app.use(errorMiddleware);

export default app;
