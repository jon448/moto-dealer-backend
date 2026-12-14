import { Router } from "express";
import { createMotorController } from "../controllers/motorController.js";
import {
  validateMotor,
  validateMotorId,
} from "../middleware/validateMotor.js";

export const createMotorRoutes = (motorModel) => {
  const router = Router();
  const controller = createMotorController(motorModel);

  router.get("/", controller.list);
  router.get("/:id", validateMotorId, controller.get);
  router.post("/", validateMotor, controller.create);
  router.put("/:id", validateMotorId, validateMotor, controller.update);
  router.delete("/:id", validateMotorId, controller.remove);

  return router;
};
