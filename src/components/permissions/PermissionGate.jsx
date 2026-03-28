// ============================================================
// PermissionGate — React Native RBAC Wrapper
// ============================================================
import React from "react";
import { View } from "react-native";
import { usePermission } from "../../hooks/usePermission";

export const PermissionGate = React.memo(function PermissionGate({
  permission,
  children,
  fallback = null,
  disabled = false,
}) {
  const { can } = usePermission();

  if (!can(permission)) {
    if (disabled) {
      return (
        <View style={{ opacity: 0.4 }} pointerEvents="none">
          {children}
        </View>
      );
    }
    return fallback;
  }

  return children;
});
