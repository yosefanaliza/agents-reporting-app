import { Request, Response, NextFunction } from "express";
import * as userDal from "../data-access/user.dal.js";
import { verifyToken, TokenPayload } from "../services/auth.service.js";

export type { TokenPayload } from "../services/auth.service.js";

export interface AuthRequest extends Request {
  user?: TokenPayload;
}

export async function authenticate(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    res.status(401).json({ error: "Token missing" });
    return;
  }

  const token = header.slice(7);
  try {
    const payload = verifyToken(token);
    const user = await userDal.findById(payload.userId);
    if (!user) {
      res.status(401).json({ error: "User no longer exists" });
      return;
    }
    req.user = payload;
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}

export function authorize(...roles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: "Not authenticated" });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: "Forbidden: insufficient permissions" });
      return;
    }
    next();
  };
}
