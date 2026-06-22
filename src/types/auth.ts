import { DbRole } from "@/types/database";

export type AuthUser = {
  id: string;
  email: string;
  role: DbRole;
  createdAt?: string;
};

export type AuthSession = {
  user: AuthUser;
};

export type AuthFormState = {
  isLoading: boolean;
  error: string | null;
};
