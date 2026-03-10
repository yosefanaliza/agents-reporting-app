import { Response } from "express";
import { AuthRequest } from "../middleware/auth.js";
import * as authService from "../services/auth.service.js";

export async function login(req: AuthRequest, res: Response): Promise<void> {
  const { agentCode, password } = req.body;

  if (!agentCode || !password) {
    res.status(400).json({ error: "agentCode and password are required" });
    return;
  }

  const result = await authService.login(agentCode, password);

  if (!result) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  res.json(result);
}

export async function getMe(req: AuthRequest, res: Response): Promise<void> {
  const user = await authService.getMe(req.user!.userId);

  if (!user) {
    res.status(401).json({ error: "User not found" });
    return;
  }

  res.json({ user });
}
