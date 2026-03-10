import * as reportDal from "../data-access/report.dal.js";

const VALID_CATEGORIES = ["intelligence", "logistics", "alert"];
const VALID_URGENCIES = ["low", "medium", "high"];

export function validateCategory(category: string): boolean {
  return VALID_CATEGORIES.includes(category);
}

export function validateUrgency(urgency: string): boolean {
  return VALID_URGENCIES.includes(urgency);
}

export async function createReport(
  userId: string,
  category: string,
  urgency: string,
  message: string,
  imagePath: string | null
) {
  const report = await reportDal.create({
    userId,
    category: category as "intelligence" | "logistics" | "alert",
    urgency: urgency as "low" | "medium" | "high",
    message,
    imagePath,
    sourceType: "form",
  });

  return {
    id: report._id.toString(),
    userId: report.userId,
    category: report.category,
    urgency: report.urgency,
    message: report.message,
    imagePath: report.imagePath,
    sourceType: report.sourceType,
    createdAt: report.createdAt,
  };
}

export async function createReportsFromCsv(
  userId: string,
  rows: Array<{ category: string; urgency: string; message: string }>
) {
  // Validate all rows
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (!row.category || !row.urgency || !row.message) {
      return {
        error: `Row ${i + 1}: category, urgency, and message are required`,
        status: 400,
      };
    }
    if (!validateCategory(row.category)) {
      return {
        error: `Row ${i + 1}: invalid category "${row.category}"`,
        status: 400,
      };
    }
    if (!validateUrgency(row.urgency)) {
      return {
        error: `Row ${i + 1}: invalid urgency "${row.urgency}"`,
        status: 400,
      };
    }
  }

  const inputs = rows.map((row) => ({
    userId,
    category: row.category as "intelligence" | "logistics" | "alert",
    urgency: row.urgency as "low" | "medium" | "high",
    message: row.message,
    imagePath: null,
    sourceType: "csv" as const,
  }));

  const reports = await reportDal.createBatch(inputs);

  return {
    importedCount: reports.length,
    reports: reports.map((r) => ({
      id: r._id.toString(),
      userId: r.userId,
      category: r.category,
      urgency: r.urgency,
      message: r.message,
      imagePath: r.imagePath,
      sourceType: r.sourceType,
      createdAt: r.createdAt,
    })),
  };
}

export async function getReports(
  role: string,
  userId: string,
  filters: { agentCode?: string; category?: string; urgency?: string }
) {
  const queryFilters: {
    userId?: string;
    agentCode?: string;
    category?: string;
    urgency?: string;
  } = {};

  if (role === "agent") {
    queryFilters.userId = userId;
  }

  if (filters.agentCode) queryFilters.agentCode = filters.agentCode;
  if (filters.category && validateCategory(filters.category)) {
    queryFilters.category = filters.category;
  }
  if (filters.urgency && validateUrgency(filters.urgency)) {
    queryFilters.urgency = filters.urgency;
  }

  const reports = await reportDal.getFiltered(queryFilters);

  return reports.map((r) => ({
    id: r._id.toString(),
    userId: r.userId,
    category: r.category,
    urgency: r.urgency,
    message: r.message,
    imagePath: r.imagePath,
    sourceType: r.sourceType,
    createdAt: r.createdAt,
    agentCode: r.agentCode,
    fullName: r.fullName,
  }));
}

export async function getReportById(id: string, role: string, userId: string) {
  const report = await reportDal.findByIdWithUser(id);
  if (!report) return { error: "Report not found", status: 404 };

  if (role === "agent" && report.userId !== userId) {
    return { error: "Access denied", status: 403 };
  }

  return {
    report: {
      id: report._id.toString(),
      userId: report.userId,
      category: report.category,
      urgency: report.urgency,
      message: report.message,
      imagePath: report.imagePath,
      sourceType: report.sourceType,
      createdAt: report.createdAt,
      agentCode: report.agentCode,
      fullName: report.fullName,
    },
  };
}
