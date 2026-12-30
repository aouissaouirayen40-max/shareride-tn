import { Elysia, t } from "elysia";
import * as tripService from "../services/trip.service";

const publicTripRoutes = new Elysia({ prefix: "/trips" })

  // Support both /api/trips and /api/trips/
  .get("", async ({ set }) => {
    try {
      const trips = await tripService.getAllTrips();
      return { success: true, count: trips.length, data: trips };
    } catch (err: any) {
      set.status = err.status || 500;
      return { success: false, message: err.message };
    }
  })
  .get("/", async ({ set }) => {
    try {
      const trips = await tripService.getAllTrips();
      return { success: true, count: trips.length, data: trips };
    } catch (err: any) {
      set.status = err.status || 500;
      return { success: false, message: err.message };
    }
  })

  .get(
    "/search",
    async ({ query, set }) => {
      try {
        const trips = await tripService.searchTrips(query);
        return { success: true, count: trips.length, data: trips };
      } catch (err: any) {
        set.status = err.status || 500;
        return { success: false, message: err.message };
      }
    },
    {
      query: t.Object({
        departureCity: t.Optional(t.String()),
        arrivalCity: t.Optional(t.String()),
        date: t.Optional(t.String()),
      }),
    }
  )

  .get(
    "/:id",
    async ({ params, set }) => {
      try {
        const trip = await tripService.getTripById(params.id);
        return { success: true, data: trip };
      } catch (err: any) {
        set.status = err.status || 500;
        return { success: false, message: err.message };
      }
    },
    { params: t.Object({ id: t.String() }) }
  );

export const tripRoutes = new Elysia()
  .use(publicTripRoutes)
  .post(
    "/trips",
    async ({ body, set }) => {
      try {
        const { userId, ...data } = body as any;
        const trip = await tripService.createTrip(userId, data);
        set.status = 201;
        return { success: true, message: "Trip created successfully", data: trip };
      } catch (err: any) {
        set.status = err.status || 500;
        return { success: false, message: err.message };
      }
    },
    {
      // Permet POST /api/trips sans token
      body: t.Object({
        userId: t.String(),
        departureCity: t.String({ minLength: 2 }),
        arrivalCity: t.String({ minLength: 2 }),
        date: t.String(),
        time: t.String(),
        price: t.Number({ minimum: 0 }),
        totalSeats: t.Number({ minimum: 1, maximum: 8 }),
        description: t.Optional(t.String({ maxLength: 500 })),
      }),
    }
  );

// Also accept trailing slash: POST /api/trips/
tripRoutes.post(
  "/trips/",
  async ({ body, set }) => {
    try {
      const { userId, ...data } = body as any;
      const trip = await tripService.createTrip(userId, data);
      set.status = 201;
      return { success: true, message: "Trip created successfully", data: trip };
    } catch (err: any) {
      set.status = err.status || 500;
      return { success: false, message: err.message };
    }
  },
  {
    body: t.Object({
      userId: t.String(),
      departureCity: t.String({ minLength: 2 }),
      arrivalCity: t.String({ minLength: 2 }),
      date: t.String(),
      time: t.String(),
      price: t.Number({ minimum: 0 }),
      totalSeats: t.Number({ minimum: 1, maximum: 8 }),
      description: t.Optional(t.String({ maxLength: 500 })),
    }),
  }
);