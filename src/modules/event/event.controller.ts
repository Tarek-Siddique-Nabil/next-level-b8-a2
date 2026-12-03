import type { RequestHandler } from "express";
import { eventIdSchema } from "./event.interface";
import { eventService } from "./event.service";

class EventRequestError extends Error {
    constructor(
        message: string,
        readonly statusCode: number,
    ) {
        super(message);
        this.name = "EventRequestError";
    }
}

const parseEventId = (id: unknown) => {
    if (typeof id !== "string") {
        throw new EventRequestError("Invalid event id", 400);
    }
    const result = eventIdSchema.safeParse(id);
    if (!result.success) {
        throw new EventRequestError("Invalid event id", 400);
    }
    return result.data;
};

const create: RequestHandler = async (req, res, next) => {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: "Authentication required",
            });
            return;
        }
        const result = await eventService.create(req.body, req.user.id);
        res.status(201).json({
            success: true,
            message: "Event created successfully",
            data: result,
        });
    } catch (error: unknown) {
        next(error);
    }
};

const getAll: RequestHandler = async (req, res, next) => {
    try {
        const search = req.query.search;
        if (search !== undefined && typeof search !== "string") {
            throw new EventRequestError("Invalid search query", 400);
        }

        const result = await eventService.getAll(search);
        res.status(200).json({
            success: true,
            message: "Events retrieved successfully",
            data: result,
        });
    } catch (error: unknown) {
        next(error);
    }
};

const getById: RequestHandler = async (req, res, next) => {
    try {
        const result = await eventService.getById(parseEventId(req.params.id));
        res.status(200).json({
            success: true,
            message: "Event retrieved successfully",
            data: result,
        });
    } catch (error: unknown) {
        next(error);
    }
};

const update: RequestHandler = async (req, res, next) => {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: "Authentication required",
            });
            return;
        }
        const result = await eventService.update(
            parseEventId(req.params.id),
            req.user.id,
            req.body,
        );
        res.status(200).json({
            success: true,
            message: "Event updated successfully",
            data: result,
        });
    } catch (error: unknown) {
        next(error);
    }
};

const deleteEvent: RequestHandler = async (req, res, next) => {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: "Authentication required",
            });
            return;
        }
        await eventService.delete(parseEventId(req.params.id), req.user.id);
        res.status(200).json({
            success: true,
            message: "Event deleted successfully",
            data: null,
        });
    } catch (error: unknown) {
        next(error);
    }
};

export const eventController: {
    create: RequestHandler;
    getAll: RequestHandler;
    getById: RequestHandler;
    update: RequestHandler;
    delete: RequestHandler;
} = {
    create,
    getAll,
    getById,
    update,
    delete: deleteEvent,
};
