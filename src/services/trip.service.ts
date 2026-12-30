/**
 * Trip Service
 * Handles all business logic related to trips
 */

import { nextFourDigitId } from "../db/idSequence";
import { Trip } from "../models/trip.model";
import { User } from "../models/user.model";
import { parseFourDigitId } from "../utils/fourDigitId";

// ─── Create Trip ───────────────────────────────────────────────────────────────

/** userId = utilisateur qui propose le trajet (référence User, champ Mongo `driver`) */
export async function createTrip(
  userId: string,
  data: {
    departureCity: string;
    arrivalCity: string;
    date: string;
    time: string;
    price: number;
    totalSeats: number;
    description?: string;
  }
) {
  const driverId = parseFourDigitId(userId);
  if (driverId === null) {
    throw { status: 400, message: "Invalid userId (must be 4 digits, 1000–9999)." };
  }

  const driver = await User.findById(driverId);
  if (!driver) {
    throw { status: 404, message: "User not found." };
  }

  const _id = await nextFourDigitId("trip");
  const trip = await Trip.create({
    _id,
    driver: driverId,
    ...data,
    date: new Date(data.date),
  });

  await trip.populate("driver", "name email phone");

  return trip;
}

// ─── List All Trips ────────────────────────────────────────────────────────────

export async function getAllTrips() {
  const trips = await Trip.find({ status: "active" })
    .populate("driver", "name phone")
    .sort({ date: 1, time: 1 });

  return trips;
}

// ─── Search Trips ──────────────────────────────────────────────────────────────

export async function searchTrips(filters: {
  departureCity?: string;
  arrivalCity?: string;
  date?: string;
}) {
  const query: Record<string, unknown> = { status: "active" };

  if (filters.departureCity) {
    query.departureCity = { $regex: filters.departureCity, $options: "i" };
  }
  if (filters.arrivalCity) {
    query.arrivalCity = { $regex: filters.arrivalCity, $options: "i" };
  }

  if (filters.date) {
    const startOfDay = new Date(filters.date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(filters.date);
    endOfDay.setHours(23, 59, 59, 999);
    query.date = { $gte: startOfDay, $lte: endOfDay };
  }

  const trips = await Trip.find(query)
    .populate("driver", "name phone")
    .sort({ date: 1, time: 1 });

  return trips;
}

// ─── Get Trip Details ──────────────────────────────────────────────────────────

export async function getTripById(tripId: string) {
  const id = parseFourDigitId(tripId);
  if (id === null) {
    throw { status: 400, message: "Invalid trip id (must be 4 digits, 1000–9999)." };
  }

  const trip = await Trip.findById(id).populate("driver", "name email phone createdAt");

  if (!trip) {
    throw { status: 404, message: "Trip not found" };
  }

  return trip;
}
