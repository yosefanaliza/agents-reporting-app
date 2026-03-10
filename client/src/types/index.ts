export type User = {
  id: string;
  agentCode: string;
  fullName: string;
  role: "admin" | "agent";
};

export type UserWithMeta = User & {
  createdAt: string;
};

export type Report = {
  id: string;
  userId: string;
  category: "intelligence" | "logistics" | "alert";
  urgency: "low" | "medium" | "high";
  message: string;
  imagePath: string | null;
  sourceType: "form" | "csv";
  createdAt: string;
  agentCode?: string;
  fullName?: string;
};

export type LoginResponse = {
  token: string;
  user: User;
};

export type CreateUserResponse = {
  user: UserWithMeta & { initialPasswordHint: string };
};
