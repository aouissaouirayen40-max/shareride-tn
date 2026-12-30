import { Elysia, t } from "elysia";
import * as reservationService from "../services/reservation.service";

/**
 * Réservations sans token : tout passe par `userId` (même collection User).
 * - Création : userId = celui qui réserve
 * - Liste trajet / statut : userId = celui qui a créé le trajet (propriétaire)
 */
export const reservationRoutes = new Elysia({ prefix: "/reservations" })
  .post(
    "",
    async ({ body, set }) => {
      try {
        const { userId, ...rest } = body as {
          userId: string;
          tripId: string;
          seatsBooked?: number;
          message?: string;
        };
        const reservation = await reservationService.createReservation(userId, rest);
        set.status = 201;
        return {
          success: true,
          message: "Reservation created. Waiting for trip owner confirmation.",
          data: reservation,
        };
      } catch (err: any) {
        set.status = err.status || 500;
        return { success: false, message: err.message };
      }
    },
    {
      body: t.Object({
        userId: t.String(),
        tripId: t.String(),
        seatsBooked: t.Optional(t.Number({ minimum: 1 })),
        message: t.Optional(t.String({ maxLength: 300 })),
      }),
    }
  )
  .post(
    "/",
    async ({ body, set }) => {
      try {
        const { userId, ...rest } = body as {
          userId: string;
          tripId: string;
          seatsBooked?: number;
          message?: string;
        };
        const reservation = await reservationService.createReservation(userId, rest);
        set.status = 201;
        return {
          success: true,
          message: "Reservation created. Waiting for trip owner confirmation.",
          data: reservation,
        };
      } catch (err: any) {
        set.status = err.status || 500;
        return { success: false, message: err.message };
      }
    },
    {
      body: t.Object({
        userId: t.String(),
        tripId: t.String(),
        seatsBooked: t.Optional(t.Number({ minimum: 1 })),
        message: t.Optional(t.String({ maxLength: 300 })),
      }),
    }
  )

  .get(
    "/mine",
    async ({ query, set }) => {
      try {
        const userId = query.userId;
        if (!userId) {
          set.status = 400;
          return { success: false, message: "Query parameter userId is required" };
        }
        const reservations = await reservationService.getMyReservations(userId);
        return { success: true, count: reservations.length, data: reservations };
      } catch (err: any) {
        set.status = err.status || 500;
        return { success: false, message: err.message };
      }
    },
    {
      query: t.Object({
        userId: t.String(),
      }),
    }
  )

  .get(
    "/trip/:tripId",
    async ({ params, query, set }) => {
      try {
        const userId = query.userId;
        if (!userId) {
          set.status = 400;
          return { success: false, message: "Query parameter userId is required (trip owner)" };
        }
        const reservations = await reservationService.getTripReservations(
          params.tripId,
          userId
        );
        return { success: true, count: reservations.length, data: reservations };
      } catch (err: any) {
        set.status = err.status || 500;
        return { success: false, message: err.message };
      }
    },
    {
      params: t.Object({ tripId: t.String() }),
      query: t.Object({
        userId: t.String(),
      }),
    }
  )

  .patch(
    "/:id/status",
    async ({ params, body, set }) => {
      try {
        const { userId, status } = body as { userId: string; status: "accepted" | "refused" };
        const reservation = await reservationService.updateReservationStatus(
          params.id,
          userId,
          status
        );
        return {
          success: true,
          message: `Reservation ${status} successfully`,
          data: reservation,
        };
      } catch (err: any) {
        set.status = err.status || 500;
        return { success: false, message: err.message };
      }
    },
    {
      params: t.Object({ id: t.String() }),
      body: t.Object({
        userId: t.String(),
        status: t.Union([t.Literal("accepted"), t.Literal("refused")]),
      }),
    }
  );
