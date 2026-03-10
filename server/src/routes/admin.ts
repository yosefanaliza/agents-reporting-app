import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.js";
import * as adminController from "../controllers/admin.controller.js";

const router = Router();

router.post("/users", authenticate, authorize("admin"), adminController.createUser);
router.get("/users", authenticate, authorize("admin"), adminController.getUsers);

export default router;
