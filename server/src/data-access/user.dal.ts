import { ObjectId } from "mongodb";
import { getDb } from "../database.js";

export interface DbUser {
  _id: ObjectId;
  agentCode: string;
  fullName: string;
  passwordHash: string;
  role: "admin" | "agent";
  createdAt: string;
}

export type NewUser = Omit<DbUser, "_id" | "createdAt">;

function collection() {
  return getDb().collection<DbUser>("users");
}

export async function findByAgentCode(
  agentCode: string
): Promise<DbUser | null> {
  return collection().findOne({ agentCode });
}

export async function findById(id: string): Promise<DbUser | null> {
  return collection().findOne({ _id: new ObjectId(id) });
}

export async function getAll(): Promise<DbUser[]> {
  return collection().find().sort({ createdAt: -1 }).toArray();
}

export async function create(user: NewUser): Promise<DbUser> {
  const doc: Omit<DbUser, "_id"> & { _id?: ObjectId } = {
    ...user,
    createdAt: new Date().toISOString(),
  };
  const result = await collection().insertOne(doc as DbUser);
  return { ...doc, _id: result.insertedId } as DbUser;
}
