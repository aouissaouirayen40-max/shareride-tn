/**
 * Reservation Service
 * Booking logic (User → Trip). Mongo fields: passenger / driver = refs to User.
 */

import { nextFourDigitId } from "../db/idSequence";
import { Reservation } from "../models/reservation.model";
import { Trip } from "../models/trip.model";
import { parseFourDigitId } from "../utils/fourDigitId";

function idPair(userId: string, tripId: string) {
  const passenger = parseFourDigitId(userId);
  const trip = parseFourDigitId(tripId);
  if (passenger === null) {
    throw { status: 400, message: "Invalid userId (must be 4 digits, 1000–9999)." };
  }
  if (trip === null) {
    throw { status: 400, message: "Invalid tripId (must be 4 digits, 1000–9999)." };
  }
  return { passenger, trip };
}

// ─── Create Reservation ────────────────────────────────────────────────────────

/** userId = utilisateur qui réserve (User._id) */
export async function createReservation(
  userId: string,
  data: {
    tripId: string;
    seatsBooked?: number;
    message?: string;
  }
) {
  const seatsBooked = data.seatsBooked || 1;
  const { passenger, trip: tripIdNum } = idPair(userId, data.tripId);

  const trip = await Trip.findById(tripIdNum);
  if (!trip) {
    throw { status: 404, message: "Trip not found" };
  }

  if (trip.driver === passenger) {
    throw { status: 400, message: "You cannot reserve a seat on your own trip" };
  }

  if (trip.status !== "active") {
    throw { status: 400, message: "This trip is no longer available" };
  }

  if (trip.availableSeats < seatsBooked) {
    throw {
      status: 400,
      message: `Not enough seats available. Only ${trip.availableSeats} seat(s) left.`,
    };
  }

  const existing = await Reservation.findOne({
    trip: tripIdNum,
    passenger,
    status: { $in: ["pending", "accepted"] },
  });
  if (existing) {
    throw { status: 409, message: "You already have a reservation for this trip" };
  }

  const updatedTrip = await Trip.findOneAndUpdate(
    {
      _id: tripIdNum,
      status: "active",
      availableSeats: { $gte: seatsBooked },
    },
    { $inc: { availableSeats: -seatsBooked } },
    { new: true }
  );

  if (!updatedTrip) {
    const again = await Trip.findById(tripIdNum);
    if (!again) {
      throw { status: 404, message: "Trip not found" };
    }
    throw {
      status: 400,
      message: `Not enough seats available. Only ${again.availableSeats} seat(s) left.`,
    };
  }

  try {
    const _id = await nextFourDigitId("reservation");
    const reservation = await Reservation.create({
      _id,
      trip: tripIdNum,
      passenger,
      seatsBooked,
      message: data.message,
    });
    await reservation.populate("trip passenger", "departureCity arrivalCity date name email");
    return reservation;
  } catch (error) {
    await Trip.findByIdAndUpdate(tripIdNum, {
      $inc: { availableSeats: seatsBooked },
    });
    throw error;
  }
}

// ─── Update Reservation Status (trip owner only) ─────────────────────────────

export async function updateReservationStatus(
  reservationId: string,
  tripOwnerUserId: string,
  newStatus: "accepted" | "refused"
) {
  const resId = parseFourDigitId(reservationId);
  const ownerId = parseFourDigitId(tripOwnerUserId);
  if (resId === null) {
    throw { status: 400, message: "Invalid reservation id (must be 4 digits, 1000–9999)." };
  }
  if (ownerId === null) {
    throw { status: 400, message: "Invalid userId (must be 4 digits, 1000–9999)." };
  }

  const reservation = await Reservation.findById(resId).populate("trip");
  if (!reservation) {
    throw { status: 404, message: "Reservation not found" };
  }

  const trip = reservation.trip as { driver: number; _id: number };

  if (trip.driver !== ownerId) {
    throw { status: 403, message: "Only the user who created this trip can manage reservations" };
  }

  if (reservation.status !== "pending") {
    throw { status: 400, message: `Reservation is already ${reservation.status}` };
  }

  if (newStatus === "refused") {
    await Trip.findByIdAndUpdate(trip._id, {
      $inc: { availableSeats: reservation.seatsBooked },
    });
  }

  reservation.status = newStatus;
  await reservation.save();

  return reservation;
}

// ─── Get Reservations for a Trip (trip owner only) ───────────────────────────

export async function getTripReservations(tripId: string, tripOwnerUserId: string) {
  const tId = parseFourDigitId(tripId);
  const ownerId = parseFourDigitId(tripOwnerUserId);
  if (tId === null) {
    throw { status: 400, message: "Invalid trip id (must be 4 digits, 1000–9999)." };
  }
  if (ownerId === null) {
    throw { status: 400, message: "Invalid userId (must be 4 digits, 1000–9999)." };
  }

  const trip = await Trip.findById(tId);
  if (!trip) {
    throw { status: 404, message: "Trip not found" };
  }

  if (trip.driver !== ownerId) {
    throw { status: 403, message: "Only the user who created this trip can view these reservations" };
  }

  const reservations = await Reservation.find({ trip: tId }).populate(
    "passenger",
    "name email phone"
  );

  return reservations;
}

// ─── Get My Reservations (user who booked) ───────────────────────────────────

export async function getMyReservations(userId: string) {
  const uid = parseFourDigitId(userId);
  if (uid === null) {
    throw { status: 400, message: "Invalid userId (must be 4 digits, 1000–9999)." };
  }

  const reservations = await Reservation.find({ passenger: uid })
    .populate("trip", "departureCity arrivalCity date time price driver")
    .sort({ createdAt: -1 });

  return reservations;
}
