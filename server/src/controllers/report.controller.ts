import { Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { UploadedFile } from "express-fileupload";
import csv from "async-csv";
import { AuthRequest } from "../middleware/auth.js";
import * as reportService from "../services/report.service.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_DIR = path.join(__dirname, "..", "..", "uploads");

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
];

export async function createReport(
  req: AuthRequest,
  res: Response
): Promise<void> {
  const { category, urgency, message } = req.body;

  if (!category || !urgency || !message) {
    res
      .status(400)
      .json({ error: "category, urgency, and message are required" });
    return;
  }

  if (!reportService.validateCategory(category)) {
    res.status(400).json({
      error: "Invalid category. Must be one of: intelligence, logistics, alert",
    });
    return;
  }

  if (!reportService.validateUrgency(urgency)) {
    res.status(400).json({
      error: "Invalid urgency. Must be one of: low, medium, high",
    });
    return;
  }

  let imagePath: string | null = null;

  if (req.files?.image) {
    const image = req.files.image as UploadedFile;

    if (!ALLOWED_IMAGE_TYPES.includes(image.mimetype)) {
      res.status(400).json({
        error: "Only image files (JPEG, PNG, GIF, WebP) are allowed",
      });
      return;
    }

    if (image.size > 5 * 1024 * 1024) {
      res.status(413).json({ error: "Image file too large (max 5MB)" });
      return;
    }

    const uniqueName = `report-${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(image.name)}`;
    const savePath = path.join(UPLOADS_DIR, uniqueName);
    await image.mv(savePath);
    imagePath = `/uploads/${uniqueName}`;
  }

  const report = await reportService.createReport(
    req.user!.userId,
    category,
    urgency,
    message,
    imagePath
  );

  res.status(201).json({ report });
}

export async function importCsv(
  req: AuthRequest,
  res: Response
): Promise<void> {
  if (!req.files?.file) {
    res.status(400).json({ error: "CSV file is required (upload as form-data with field name 'file')" });
    return;
  }

  const uploadedFile = req.files.file as UploadedFile;
  const csvText = uploadedFile.data.toString("utf-8");

  let records: Array<{ category: string; urgency: string; message: string }>;
  try {
    const rows = (await csv.parse(csvText, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    })) as Array<{ category: string; urgency: string; message: string }>;
    records = rows;
  } catch {
    res.status(400).json({ error: "Invalid CSV format" });
    return;
  }

  if (records.length === 0) {
    res.status(400).json({ error: "CSV file contains no data rows" });
    return;
  }

  const result = await reportService.createReportsFromCsv(
    req.user!.userId,
    records
  );

  if ("error" in result) {
    res.status(result.status as number).json({ error: result.error });
    return;
  }

  res.status(201).json(result);
}

export async function getReports(
  req: AuthRequest,
  res: Response
): Promise<void> {
  const { agentCode, category, urgency } = req.query;

  const reports = await reportService.getReports(
    req.user!.role,
    req.user!.userId,
    {
      agentCode: agentCode as string | undefined,
      category: category as string | undefined,
      urgency: urgency as string | undefined,
    }
  );

  res.json({ reports });
}

export async function getReportById(
  req: AuthRequest,
  res: Response
): Promise<void> {
  const id = req.params.id as string;

  if (!id.match(/^[0-9a-fA-F]{24}$/)) {
    res.status(400).json({ error: "Invalid report ID" });
    return;
  }

  const result = await reportService.getReportById(
    id,
    req.user!.role,
    req.user!.userId
  );

  if ("error" in result) {
    res.status(result.status as number).json({ error: result.error });
    return;
  }

  res.json(result);
}
