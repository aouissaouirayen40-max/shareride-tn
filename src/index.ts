/**
 * ShareRide TN - Main Entry Point
 * Carpooling API built with Elysia + Bun + MongoDB
 */

import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { connectDB } from "./db/connection";
import { userRoutes } from "./routes/user.routes";
import { tripRoutes } from "./routes/trip.routes";
import { reservationRoutes } from "./routes/reservation.routes";
import { reviewRoutes } from "./routes/review.routes";

const PORT = process.env.PORT || 3000;

// Connect to MongoDB before starting the server
await connectDB();

const app = new Elysia()
  // Enable CORS for all origins (restrict in production)
  .use(cors())

  // Health check endpoint
  .get("/", () => ({
    success: true,
    message: "🚗 ShareRide TN API is running",
    version: "1.0.0",
    docs: "Use Postman to test the API endpoints",
  }))

  // Mount all route groups under /api prefix
  .group("/api", (app) =>
    app
      .use(userRoutes)
      .use(tripRoutes)
      .use(reservationRoutes)
      .use(reviewRoutes)
  )

  // Global error handler
  .onError(({ code, error, set }) => {
    console.error(`[Error ${code}]:`, error.message);

    if (code === "NOT_FOUND") {
      set.status = 404;
      return { success: false, message: "Route not found" };
    }

    if (code === "VALIDATION") {
      set.status = 422;
      return { success: false, message: "Validation error", details: error.message };
    }

    set.status = 500;
    return { success: false, message: "Internal server error" };
  })

  .listen(PORT);

console.log(`🚗 ShareRide TN API running at http://localhost:${PORT}`);