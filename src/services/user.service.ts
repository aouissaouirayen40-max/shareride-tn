/**
 * User Service
 * Handles all business logic related to users
 */

import { nextFourDigitId } from "../db/idSequence";
import { User } from "../models/user.model";
import { generateToken } from "../middlewares/auth.middleware";
import { parseFourDigitId } from "../utils/fourDigitId";

// ─── Register ──────────────────────────────────────────────────────────────────

export async function registerUser(data: {
  name: string;
  email: string;
  password: string;
  phone: string;
}) {
  // Check if email is already taken
  const existing = await User.findOne({ email: data.email.toLowerCase() });
  if (existing) {
    throw { status: 409, message: "Email already registered" };
  }

  const _id = await nextFourDigitId("user");
  const user = await User.create({ _id, ...data });

  const token = generateToken({ userId: String(user._id), email: user.email });

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      createdAt: user.createdAt,
    },
    token,
  };
}

// ─── Login ─────────────────────────────────────────────────────────────────────

export async function loginUser(data: { email: string; password: string }) {
  // Find user with password (normally excluded via select: false)
  const user = await User.findOne({ email: data.email.toLowerCase() }).select("+password");

  if (!user) {
    // Vague error message for security — don't reveal which field is wrong
    throw { status: 401, message: "Invalid email or password" };
  }

  // Compare plain password with hashed one
  const isMatch = await user.comparePassword(data.password);
  if (!isMatch) {
    throw { status: 401, message: "Invalid email or password" };
  }

  const token = generateToken({ userId: String(user._id), email: user.email });

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
    },
    token,
  };
}

// ─── Get Profile ───────────────────────────────────────────────────────────────

export async function getUserProfile(userId: string) {
  const id = parseFourDigitId(userId);
  if (id === null) {
    throw { status: 400, message: "Invalid user id (must be 4 digits, 1000–9999)." };
  }
  const user = await User.findById(id);

  if (!user) {
    throw { status: 404, message: "User not found" };
  }

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    createdAt: user.createdAt,
  };
}