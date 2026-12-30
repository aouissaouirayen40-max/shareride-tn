import mongoose from "mongoose";
import { MAX_FOUR_DIGIT_ID, MIN_FOUR_DIGIT_ID } from "../utils/fourDigitId";

const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

const Counter =
  (mongoose.models.Counter as mongoose.Model<{ _id: string; seq: number }>) ||
  mongoose.model<{ _id: string; seq: number }>("Counter", counterSchema);

/**
 * Next unique 4-digit numeric id (1000–9999) for the given counter key.
 * Each entity type (user, trip, reservation, review) has its own counter.
 */
export async function nextFourDigitId(counterKey: string): Promise<number> {
  const updated = await Counter.findOneAndUpdate(
    { _id: counterKey },
    { $inc: { seq: 1 } },
    { upsert: true, new: true }
  );

  const id = MIN_FOUR_DIGIT_ID + updated.seq - 1;
  if (id > MAX_FOUR_DIGIT_ID) {
    await Counter.findOneAndUpdate({ _id: counterKey }, { $inc: { seq: -1 } });
    throw { status: 503, message: `No more IDs available for ${counterKey}.` };
  }
  return id;
}
