/**
 * Review Service
 * Handles ratings and comments between users after a completed trip
 */

import { nextFourDigitId } from "../db/idSequence";
import { Review } from "../models/review.model";
import { Reservation } from "../models/reservation.model";
import { Trip } from "../models/trip.model";
import { User } from "../models/user.model";
import { parseFourDigitId } from "../utils/fourDigitId";

// ─── Create Review ─────────────────────────────────────────────────────────────

export async function createReview(
  reviewerId: string,
  data: {
    tripId: string;
    revieweeId: string;
    rating: number;
    comment?: string;
  }
) {
  const tripId = parseFourDigitId(data.tripId);
  const revieweeId = parseFourDigitId(data.revieweeId);
  const reviewerNum = parseFourDigitId(reviewerId);
  if (tripId === null || revieweeId === null || reviewerNum === null) {
    throw { status: 400, message: "Invalid id (must be 4 digits, 1000–9999)." };
  }

  if (reviewerNum === revieweeId) {
    throw { status: 400, message: "You cannot review yourself" };
  }

  const trip = await Trip.findById(tripId);
  if (!trip) {
    throw { status: 404, message: "Trip not found" };
  }

  const reviewee = await User.findById(revieweeId);
  if (!reviewee) {
    throw { status: 404, message: "User to review not found" };
  }

  const tripDriver =
    typeof trip.driver === "number" ? trip.driver : Number(trip.driver);
  const isDriver = tripDriver === reviewerNum;
  const isPassenger = await Reservation.findOne({
    trip: tripId,
    passenger: reviewerNum,
    status: "accepted",
  });

  if (!isDriver && !isPassenger) {
    throw { status: 403, message: "You were not part of this trip" };
  }

  const existing = await Review.findOne({
    trip: tripId,
    reviewer: reviewerNum,
    reviewee: revieweeId,
  });
  if (existing) {
    throw { status: 409, message: "You have already reviewed this user for this trip" };
  }

  const _id = await nextFourDigitId("review");
  const review = await Review.create({
    _id,
    trip: tripId,
    reviewer: reviewerNum,
    reviewee: revieweeId,
    rating: data.rating,
    comment: data.comment,
  });

  await review.populate("reviewer reviewee", "name");

  return review;
}

// ─── Get Reviews for a User ────────────────────────────────────────────────────

export async function getUserReviews(userId: string) {
  const uid = parseFourDigitId(userId);
  if (uid === null) {
    throw { status: 400, message: "Invalid user id (must be 4 digits, 1000–9999)." };
  }

  const user = await User.findById(uid);
  if (!user) {
    throw { status: 404, message: "User not found" };
  }

  const reviews = await Review.find({ reviewee: uid })
    .populate("reviewer", "name")
    .populate("trip", "departureCity arrivalCity date")
    .sort({ createdAt: -1 });

  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : null;

  return {
    user: { id: user._id, name: user.name },
    averageRating: avgRating ? Math.round(avgRating * 10) / 10 : null,
    totalReviews: reviews.length,
    reviews,
  };
}
