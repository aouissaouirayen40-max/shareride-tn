import { Elysia, t } from "elysia";
import { authMiddleware } from "../middlewares/auth.middleware";
import * as userService from "../services/user.service";

const publicUserRoutes = new Elysia({ prefix: "/users" })

  .post(
    "/register",
    async ({ body, set }) => {
      try {
        const result = await userService.registerUser(body);
        set.status = 201;
        return { success: true, message: "Account created successfully", data: result };
      } catch (err: any) {
        set.status = err.status || 500;
        return { success: false, message: err.message };
      }
    },
    {
      body: t.Object({
        name: t.String({ minLength: 2, maxLength: 100 }),
        email: t.String({ format: "email" }),
        password: t.String({ minLength: 6 }),
        phone: t.String({ minLength: 8, maxLength: 20 }),
      }),
    }
  )

  .post(
    "/login",
    async ({ body, set }) => {
      try {
        const result = await userService.loginUser(body);
        return { success: true, message: "Login successful", data: result };
      } catch (err: any) {
        set.status = err.status || 500;
        return { success: false, message: err.message };
      }
    },
    {
      body: t.Object({
        email: t.String({ format: "email" }),
        password: t.String({ minLength: 1 }),
      }),
    }
  );

const protectedUserRoutes = new Elysia({ prefix: "/users" })
  .use(authMiddleware)

  .get("/me", async ({ userId, set }) => {
    try {
      const user = await userService.getUserProfile(userId);
      return { success: true, data: user };
    } catch (err: any) {
      set.status = err.status || 500;
      return { success: false, message: err.message };
    }
  })

  .get(
    "/:id",
    async ({ params, set }) => {
      try {
        const user = await userService.getUserProfile(params.id);
        return { success: true, data: user };
      } catch (err: any) {
        set.status = err.status || 500;
        return { success: false, message: err.message };
      }
    },
    { params: t.Object({ id: t.String() }) }
  );

export const userRoutes = new Elysia()
  .use(publicUserRoutes)
  .use(protectedUserRoutes);