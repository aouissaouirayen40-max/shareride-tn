/**
 * Review Routes — All protected (require JWT)
 *
 * POST /api/reviews               — Add a review
 * GET  /api/reviews/user/:userId  — Get reviews for a user
 */

import { Elysia, t } from "elysia";
import { authMiddleware } from "../middlewares/auth.middleware";
import * as reviewService from "../services/review.service";

export const reviewRoutes = new Elysia({ prefix: "/reviews" })

  // ─── Public: Get reviews for a user ────────────────────────────────────────
  .get(
    "/user/:userId",
    async ({ params, set }) => {
      try {
        const result = await reviewService.getUserReviews(params.userId);
        return { success: true, data: result };
      } catch (err: any) {
        set.status = err.status || 500;
        return { success: false, message: err.message };
      }
    },
    {
      params: t.Object({ userId: t.String() }),
      detail: { summary: "Get all reviews for a user", tags: ["Reviews"] },
    }
  )

  // ─── Protected: Create a review ────────────────────────────────────────────
  .use(authMiddleware)

  .post(
    "/",
    async ({ body, userId, set }) => {
      try {
        const review = await reviewService.createReview(userId, body);
        set.status = 201;
        return { success: true, message: "Review submitted successfully", data: review };
      } catch (err: any) {
        set.status = err.status || 500;
        return { success: false, message: err.message };
      }
    },
    {
      body: t.Object({
        tripId: t.String(),
        revieweeId: t.String(),
        rating: t.Number({ minimum: 1, maximum: 5 }),
        comment: t.Optional(t.String({ maxLength: 500 })),
      }),
      detail: { summary: "Submit a review for another user", tags: ["Reviews"] },
    }
  );