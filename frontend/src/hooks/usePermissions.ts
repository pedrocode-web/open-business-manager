import { useAuth } from "./useAuth";
import type { Role } from "@/types";

export const usePermissions = () => {
  const { user } = useAuth();

  const canAccess = (...roles: Role[]) => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  return { canAccess };
};
