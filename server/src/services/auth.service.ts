import * as userDal from "../data-access/user.dal.js";
import { atbashCipher } from "../utils/atbash.js";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "agent-reporting-secret-key-2024";

export interface TokenPayload {
  userId: string;
  agentCode: string;
  role: "admin" | "agent";
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "8h" });
}

export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, JWT_SECRET) as TokenPayload;
}

export async function login(agentCode: string, password: string) {
  const user = await userDal.findByAgentCode(agentCode);
  if (!user) return null;

  if (user.passwordHash !== atbashCipher(password)) return null;

  const payload: TokenPayload = {
    userId: user._id.toString(),
    agentCode: user.agentCode,
    role: user.role,
  };

  const token = signToken(payload);

  return {
    token,
    user: {
      id: user._id.toString(),
      agentCode: user.agentCode,
      fullName: user.fullName,
      role: user.role,
    },
  };
}

export async function getMe(userId: string) {
  const user = await userDal.findById(userId);
  if (!user) return null;

  return {
    id: user._id.toString(),
    agentCode: user.agentCode,
    fullName: user.fullName,
    role: user.role,
  };
}
