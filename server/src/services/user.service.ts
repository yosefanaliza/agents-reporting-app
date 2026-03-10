import * as userDal from "../data-access/user.dal.js";
import { atbashCipher } from "../utils/atbash.js";

export async function createUser(
  agentCode: string,
  fullName: string,
  role: "admin" | "agent"
) {
  const existing = await userDal.findByAgentCode(agentCode);
  if (existing) {
    return { error: "Agent code already exists", status: 409 };
  }

  const passwordHash = atbashCipher(fullName);
  const user = await userDal.create({ agentCode, fullName, passwordHash, role });

  return {
    user: {
      id: user._id.toString(),
      agentCode: user.agentCode,
      fullName: user.fullName,
      role: user.role,
      createdAt: user.createdAt,
      initialPasswordHint: `Initial password is the full name: "${fullName}"`,
    },
  };
}

export async function getAllUsers() {
  const users = await userDal.getAll();
  return users.map((u) => ({
    id: u._id.toString(),
    agentCode: u.agentCode,
    fullName: u.fullName,
    role: u.role,
    createdAt: u.createdAt,
  }));
}
