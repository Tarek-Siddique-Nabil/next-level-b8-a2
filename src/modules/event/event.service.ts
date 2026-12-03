import type { CreateEventInput, UpdateEventInput } from "./event.interface";
import { eventRepository } from "./event.repository";

const create = (input: CreateEventInput, organizerId: number) =>
	eventRepository.create(input, organizerId);
const getAll = (search?: string) => eventRepository.getAll(search);
const getById = (id: number) => eventRepository.getById(id);
const update = (id: number, organizerId: number, input: UpdateEventInput) =>
	eventRepository.update(id, organizerId, input);
const deleteEvent = (id: number, organizerId: number) =>
	eventRepository.delete(id, organizerId);

export const eventService = {
	create,
	getAll,
	getById,
	update,
	delete: deleteEvent,
};
