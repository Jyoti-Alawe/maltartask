// ============================================================
// SettingsScreen — Role Switcher + Offline Toggle
// ============================================================
import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Switch,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { selectCurrentUser, switchUser } from "../store";
import { useOfflineQueue } from "../hooks/useOfflineQueue";

export default function SettingsScreen() {
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const { isOnline, queue, goOnline, goOffline } = useOfflineQueue();
  const roleColors = { manager: "#6C63FF", staff: "#22c55e", admin: "#f59e0b" };
  const roles = [
    {
      key: "manager",
      label: "Manager",
      desc: "Full access — create, update appointments",
    },
    {
      key: "staff",
      label: "Staff",
      desc: "Read only — can only view appointments",
    },
    {
      key: "admin",
      label: "Admin",
      desc: "All permissions including admin access",
    },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0a19" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.pageTitle}>Settings</Text>

        {/* Current User Card */}
        <View
          style={[styles.userCard, { borderTopColor: roleColors[user.role] }]}
        >
          <View
            style={[
              styles.avatar,
              { backgroundColor: roleColors[user.role] + "33" },
            ]}
          >
            <Text style={[styles.avatarText, { color: roleColors[user.role] }]}>
              {user.name[0]}
            </Text>
          </View>
          <View>
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={[styles.userRole, { color: roleColors[user.role] }]}>
              {user.role.toUpperCase()}
            </Text>
            <Text style={styles.userPerms}>
              {user.permissions.length} permissions active
            </Text>
          </View>
        </View>

        {/* Role Switcher */}
        <Text style={styles.sectionTitle}>SWITCH ROLE (Demo)</Text>
        {roles.map((r) => (
          <TouchableOpacity
            key={r.key}
            style={[
              styles.roleRow,
              user.role === r.key && {
                borderColor: roleColors[r.key],
                backgroundColor: roleColors[r.key] + "11",
              },
            ]}
            onPress={() => dispatch(switchUser(r.key))}
          >
            <View
              style={[
                styles.roleIndicator,
                { backgroundColor: roleColors[r.key] },
              ]}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.roleLabel}>{r.label}</Text>
              <Text style={styles.roleDesc}>{r.desc}</Text>
            </View>
            {user.role === r.key && (
              <View
                style={[
                  styles.activeTag,
                  { backgroundColor: roleColors[r.key] },
                ]}
              >
                <Text style={styles.activeTagText}>Active</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}

        {/* Permissions List */}
        <Text style={styles.sectionTitle}>CURRENT PERMISSIONS</Text>
        <View style={styles.permBox}>
          {user.permissions.map((p) => (
            <View key={p} style={styles.permItem}>
              <Text style={styles.permText}>✓ {p}</Text>
            </View>
          ))}
        </View>

        {/* Offline Simulation */}
        <Text style={styles.sectionTitle}>NETWORK SIMULATION</Text>
        <View style={styles.offlineRow}>
          <View>
            <Text style={styles.offlineLabel}>
              {isOnline ? "🟢 Online" : `🔴 Offline (${queue.length} queued)`}
            </Text>
            <Text style={styles.offlineDesc}>
              Simulate offline mode to test optimistic updates
            </Text>
          </View>
          <Switch
            value={isOnline}
            onValueChange={(v) => (v ? goOnline() : goOffline())}
            trackColor={{ false: "#ef4444", true: "#22c55e" }}
            thumbColor="#fff"
          />
        </View>

        {/* Queue display */}
        {queue.length > 0 && (
          <View style={styles.queueBox}>
            <Text style={styles.queueTitle}>
              Pending Queue ({queue.length})
            </Text>
            {queue.map((item, i) => (
              <Text key={i} style={styles.queueItem}>
                • {item.type} — {new Date(item.timestamp).toLocaleTimeString()}
              </Text>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0a0a19" },
  content: { padding: 20, paddingBottom: 60 },

  pageTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: "#e2e8f0",
    marginBottom: 20,
  },

  userCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 14,
    padding: 16,
    borderTopWidth: 3,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    marginBottom: 28,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 22, fontWeight: "800" },
  userName: { fontSize: 16, fontWeight: "700", color: "#e2e8f0" },
  userRole: { fontSize: 11, fontWeight: "700", marginTop: 2 },
  userPerms: { fontSize: 12, color: "#475569", marginTop: 2 },
  sectionTitle: {
    fontSize: 11,
    color: "#475569",
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 10,
    marginTop: 4,
  },
  roleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    backgroundColor: "rgba(255,255,255,0.03)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    marginBottom: 8,
  },
  roleIndicator: { width: 12, height: 12, borderRadius: 6 },
  roleLabel: { fontSize: 15, fontWeight: "700", color: "#e2e8f0" },
  roleDesc: { fontSize: 12, color: "#64748b", marginTop: 2 },
  activeTag: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  activeTagText: { color: "#fff", fontSize: 10, fontWeight: "700" },

  permBox: {
    backgroundColor: "rgba(255,255,255,0.03)",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    marginBottom: 24,
    gap: 6,
  },
  permItem: { paddingVertical: 4 },
  permText: { color: "#22c55e", fontSize: 13 },

  offlineRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.03)",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    marginBottom: 12,
  },
  offlineLabel: { fontSize: 15, fontWeight: "700", color: "#e2e8f0" },
  offlineDesc: { fontSize: 12, color: "#64748b", marginTop: 2, maxWidth: 220 },

  queueBox: {
    backgroundColor: "rgba(239,68,68,0.08)",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(239,68,68,0.3)",
  },
  queueTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#ef4444",
    marginBottom: 8,
  },
  queueItem: { fontSize: 12, color: "#94a3b8", marginBottom: 4 },
});
