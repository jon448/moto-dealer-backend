import { Router } from "express";
import { createAuthController } from "../controllers/authController.js";
import { validateRegistration } from "../middleware/validateRegistration.js";

export const createAuthRoutes = (users) => {
  const router = Router();
  const controller = createAuthController(users);

  router.post("/register", validateRegistration, controller.register);

  return router;
};
