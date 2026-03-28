import { useSelector } from "react-redux";
import { selectCurrentUser } from "../store";

export function usePermission() {
  const user = useSelector(selectCurrentUser);
  const can = (permission) => {
    if (!user?.permissions) return false;
    return user.permissions.includes(permission);
  };
  return { can, role: user?.role, user };
}
