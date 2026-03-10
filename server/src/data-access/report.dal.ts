import { ObjectId, Filter } from "mongodb";
import { getDb } from "../database.js";

export interface DbReport {
  _id: ObjectId;
  userId: string;
  category: "intelligence" | "logistics" | "alert";
  urgency: "low" | "medium" | "high";
  message: string;
  imagePath: string | null;
  sourceType: "form" | "csv";
  createdAt: string;
}

export type NewReport = Omit<DbReport, "_id" | "createdAt">;

export interface ReportWithUser extends DbReport {
  agentCode: string;
  fullName: string;
}

function reports() {
  return getDb().collection<DbReport>("reports");
}

function users() {
  return getDb().collection("users");
}

export async function findById(id: string): Promise<DbReport | null> {
  return reports().findOne({ _id: new ObjectId(id) });
}

export async function findByIdWithUser(
  id: string
): Promise<ReportWithUser | null> {
  const result = await reports()
    .aggregate<ReportWithUser>([
      { $match: { _id: new ObjectId(id) } },
      {
        $addFields: { userObjId: { $toObjectId: "$userId" } },
      },
      {
        $lookup: {
          from: "users",
          localField: "userObjId",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      {
        $addFields: {
          agentCode: { $ifNull: ["$user.agentCode", "unknown"] },
          fullName: { $ifNull: ["$user.fullName", "Unknown"] },
        },
      },
      { $project: { user: 0, userObjId: 0 } },
    ])
    .toArray();
  return result[0] || null;
}

export async function getFiltered(filters: {
  userId?: string;
  agentCode?: string;
  category?: string;
  urgency?: string;
}): Promise<ReportWithUser[]> {
  const match: Filter<DbReport> = {};

  if (filters.userId) {
    match.userId = filters.userId;
  }

  if (filters.agentCode) {
    const user = await users().findOne({ agentCode: filters.agentCode });
    if (!user) return [];
    match.userId = user._id.toString();
  }

  if (filters.category) match.category = filters.category as "intelligence" | "logistics" | "alert";
  if (filters.urgency) match.urgency = filters.urgency as "low" | "medium" | "high";

  return reports()
    .aggregate<ReportWithUser>([
      { $match: match },
      { $addFields: { userObjId: { $toObjectId: "$userId" } } },
      {
        $lookup: {
          from: "users",
          localField: "userObjId",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      {
        $addFields: {
          agentCode: { $ifNull: ["$user.agentCode", "unknown"] },
          fullName: { $ifNull: ["$user.fullName", "Unknown"] },
        },
      },
      { $project: { user: 0, userObjId: 0 } },
      { $sort: { createdAt: -1 } },
    ])
    .toArray();
}

export async function create(report: NewReport): Promise<DbReport> {
  const doc: Omit<DbReport, "_id"> & { _id?: ObjectId } = {
    ...report,
    createdAt: new Date().toISOString(),
  };
  const result = await reports().insertOne(doc as DbReport);
  return { ...doc, _id: result.insertedId } as DbReport;
}

export async function createBatch(items: NewReport[]): Promise<DbReport[]> {
  if (items.length === 0) return [];
  const docs = items.map((r) => ({
    ...r,
    createdAt: new Date().toISOString(),
  }));
  const result = await reports().insertMany(docs as DbReport[]);
  return docs.map((d, i) => ({
    ...d,
    _id: result.insertedIds[i],
  })) as DbReport[];
}
