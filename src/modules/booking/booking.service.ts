import type { CreateBookingInput } from "./booking.interface";
import { bookingRepository } from "./booking.repository";

const create = (input: CreateBookingInput, attendeeId: number) =>
	bookingRepository.create(input, attendeeId);
const getAllForAttendee = (attendeeId: number) =>
	bookingRepository.getAllForAttendee(attendeeId);
const cancel = (id: number, attendeeId: number) =>
	bookingRepository.cancel(id, attendeeId);

export const bookingService = { create, getAllForAttendee, cancel };
