import { Response } from "express";
import { AuthRequest } from "../middleware/auth.js";
import * as userService from "../services/user.service.js";

export async function createUser(
  req: AuthRequest,
  res: Response
): Promise<void> {
  const { agentCode, fullName, role } = req.body;

  if (!agentCode || !fullName || !role) {
    res
      .status(400)
      .json({ error: "agentCode, fullName, and role are required" });
    return;
  }

  if (!["admin", "agent"].includes(role)) {
    res.status(400).json({ error: 'Role must be either "admin" or "agent"' });
    return;
  }

  const result = await userService.createUser(agentCode, fullName, role);

  if ("error" in result) {
    res.status(result.status as number).json({ error: result.error });
    return;
  }

  res.status(201).json({ user: result.user });
}

export async function getUsers(
  _req: AuthRequest,
  res: Response
): Promise<void> {
  const users = await userService.getAllUsers();
  res.json({ users });
}
