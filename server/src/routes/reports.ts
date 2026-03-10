import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.js";
import * as reportController from "../controllers/report.controller.js";

const router = Router();

router.post("/", authenticate, authorize("agent", "admin"), reportController.createReport);

router.post("/csv", authenticate, authorize("agent", "admin"), reportController.importCsv);
router.get("/", authenticate, reportController.getReports);
router.get("/:id", authenticate, reportController.getReportById);

export default router;
