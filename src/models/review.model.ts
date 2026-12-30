/**
 * Review Model
 * Represents a rating/comment left by one user for another after a trip
 */

import mongoose, { Schema, Document } from "mongoose";

export interface IReview extends Document {
  _id: number;
  trip: number;
  reviewer: number;
  reviewee: number;
  rating: number;                       // 1 to 5 stars
  comment?: string;
  createdAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    _id: { type: Number, required: true },
    trip: {
      type: Number,
      ref: "Trip",
      required: [true, "Trip reference is required"],
    },
    reviewer: {
      type: Number,
      ref: "User",
      required: [true, "Reviewer is required"],
    },
    reviewee: {
      type: Number,
      ref: "User",
      required: [true, "Reviewee is required"],
    },
    rating: {
      type: Number,
      required: [true, "Rating is required"],
      min: [1, "Rating must be at least 1"],
      max: [5, "Rating cannot exceed 5"],
    },
    comment: {
      type: String,
      trim: true,
      maxlength: [500, "Comment cannot exceed 500 characters"],
    },
  },
  {
    timestamps: true,
  }
);

// A user can only leave one review per trip per reviewee
ReviewSchema.index({ trip: 1, reviewer: 1, reviewee: 1 }, { unique: true });

export const Review = mongoose.model<IReview>("Review", ReviewSchema);