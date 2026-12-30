/**
 * Trip Model
 * Represents a carpooling trip created by a driver
 */

import mongoose, { Schema, Document } from "mongoose";

export interface ITrip extends Document {
  _id: number;
  driver: number;
  departureCity: string;
  arrivalCity: string;
  date: Date;
  time: string;         // "HH:MM" format
  price: number;        // Price per seat in TND
  totalSeats: number;
  availableSeats: number;
  description?: string;
  status: "active" | "cancelled" | "completed";
  createdAt: Date;
}

const TripSchema = new Schema<ITrip>(
  {
    _id: { type: Number, required: true },
    driver: {
      type: Number,
      ref: "User",
      required: [true, "Driver is required"],
    },
    departureCity: {
      type: String,
      required: [true, "Departure city is required"],
      trim: true,
      minlength: [2, "City name too short"],
    },
    arrivalCity: {
      type: String,
      required: [true, "Arrival city is required"],
      trim: true,
      minlength: [2, "City name too short"],
    },
    date: {
      type: Date,
      required: [true, "Date is required"],
      validate: {
        validator: function (val: Date) {
          // Trip date must be today or in the future
          return val >= new Date(new Date().setHours(0, 0, 0, 0));
        },
        message: "Trip date cannot be in the past",
      },
    },
    time: {
      type: String,
      required: [true, "Time is required"],
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, "Time must be in HH:MM format"],
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    totalSeats: {
      type: Number,
      required: [true, "Total seats is required"],
      min: [1, "At least 1 seat is required"],
      max: [8, "Maximum 8 seats allowed"],
    },
    availableSeats: {
      type: Number,
      min: [0, "Available seats cannot be negative"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    status: {
      type: String,
      enum: ["active", "cancelled", "completed"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

// Set availableSeats = totalSeats when creating a new trip
TripSchema.pre("save", function (next) {
  if (this.isNew) {
    this.availableSeats = this.totalSeats;
  }
  next();
});

// Index for faster search by city and date
TripSchema.index({ departureCity: 1, arrivalCity: 1, date: 1 });

export const Trip = mongoose.model<ITrip>("Trip", TripSchema);