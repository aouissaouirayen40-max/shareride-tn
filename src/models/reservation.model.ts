/**
 * Reservation Model
 * Represents a seat booking made by a passenger on a trip
 */

import mongoose, { Schema, Document } from "mongoose";

export interface IReservation extends Document {
  _id: number;
  trip: number;
  passenger: number;
  seatsBooked: number;
  status: "pending" | "accepted" | "refused" | "cancelled";
  message?: string;   // Optional message from passenger to driver
  createdAt: Date;
}

const ReservationSchema = new Schema<IReservation>(
  {
    _id: { type: Number, required: true },
    trip: {
      type: Number,
      ref: "Trip",
      required: [true, "Trip is required"],
    },
    passenger: {
      type: Number,
      ref: "User",
      required: [true, "Passenger is required"],
    },
    seatsBooked: {
      type: Number,
      required: [true, "Number of seats is required"],
      min: [1, "Must book at least 1 seat"],
      default: 1,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "refused", "cancelled"],
      default: "pending",
    },
    message: {
      type: String,
      trim: true,
      maxlength: [300, "Message cannot exceed 300 characters"],
    },
  },
  {
    timestamps: true,
  }
);

// A passenger can only have one active reservation per trip
ReservationSchema.index(
  { trip: 1, passenger: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ["pending", "accepted"] } },
  }
);

export const Reservation = mongoose.model<IReservation>("Reservation", ReservationSchema);