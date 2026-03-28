// ============================================================
// AgendaScreen — Track B: React Native Vertical Timeline
// SectionList grouped by stylist
// ============================================================
import React, { useMemo, useState, useCallback } from "react";
import {
  View,
  Text,
  SectionList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  ScrollView,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { useSelector } from "react-redux";
import {
  selectStylists,
  selectAllAppointments,
  makeSelectAppointmentsByStylist,
  updateAppointment,
} from "../store";
import AppointmentCard from "../components/appointments/AppointmentCard";
import { useOfflineQueue } from "../hooks/useOfflineQueue";
import { usePermission } from "../hooks/usePermission";
import { PermissionGate } from "../components/permissions/PermissionGate";
import { formatTime } from "../data/mockData";

// ─── Per-Stylist Row (memoized) ───────────────────────────────
const StylistAppointmentItem = React.memo(function StylistAppointmentItem({
  appointment,
  stylist,
  onLongPress,
  onPress,
}) {
  return (
    <View style={styles.itemRow}>
      {/* Time column */}
      <View style={styles.timeCol}>
        <Text style={styles.timeStart}>{formatTime(appointment.start)}</Text>
        <Text style={styles.timeEnd}>{formatTime(appointment.end)}</Text>
      </View>

      {/* Color bar */}
      <View style={[styles.colorBar, { backgroundColor: stylist.color }]} />

      {/* Card */}
      <View style={{ flex: 1 }}>
        <AppointmentCard
          appointment={appointment}
          stylist={stylist}
          onPress={() => onPress(appointment)}
          onLongPress={() => onLongPress(appointment)}
          style={{ marginBottom: 0 }}
        >
          <AppointmentCard.Header />
          <AppointmentCard.Details />
          <AppointmentCard.StatusBadge />
        </AppointmentCard>
      </View>
    </View>
  );
});

// ─── Edit Time Bottom Sheet ────────────────────────────────────
function EditTimeModal({ appointment, visible, onClose }) {
  const { dispatchWithQueue } = useOfflineQueue();
  const [startTime, setStartTime] = useState(
    appointment ? appointment.start.slice(11, 16) : "09:00",
  );
  const [endTime, setEndTime] = useState(
    appointment ? appointment.end.slice(11, 16) : "10:00",
  );

  if (!appointment) return null;

  const handleSave = () => {
    const datePrefix = appointment.start.slice(0, 10);
    dispatchWithQueue(
      updateAppointment({
        id: appointment.id,
        start: `${datePrefix}T${startTime}:00`,
        end: `${datePrefix}T${endTime}:00`,
      }),
    );
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.bottomSheet}>
          {/* Handle */}
          <View style={styles.handle} />

          <Text style={styles.sheetTitle}>Edit Time</Text>
          <Text style={styles.sheetSubtitle}>
            {appointment.clientName} · {appointment.service}
          </Text>

          <View style={styles.timeInputRow}>
            <View style={styles.timeInputGroup}>
              <Text style={styles.inputLabel}>START TIME</Text>
              <TextInput
                value={startTime}
                onChangeText={setStartTime}
                placeholder="09:00"
                placeholderTextColor="#475569"
                style={styles.timeInput}
                keyboardType="numbers-and-punctuation"
              />
            </View>
            <View style={styles.timeInputGroup}>
              <Text style={styles.inputLabel}>END TIME</Text>
              <TextInput
                value={endTime}
                onChangeText={setEndTime}
                placeholder="10:00"
                placeholderTextColor="#475569"
                style={styles.timeInput}
                keyboardType="numbers-and-punctuation"
              />
            </View>
          </View>

          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>Save Changes</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

// ─── Conflict Alert helper ─────────────────────────────────────
function checkConflict(appointments, appt) {
  const newStart = new Date(appt.start).getTime();
  const newEnd = new Date(appt.end).getTime();
  return appointments.find((a) => {
    if (a.id === appt.id || a.stylistId !== appt.stylistId) return false;
    const s = new Date(a.start).getTime();
    const e = new Date(a.end).getTime();
    return newStart < e && newEnd > s;
  });
}

// ─── Main Screen ──────────────────────────────────────────────
export default function AgendaScreen() {
  const stylists = useSelector(selectStylists);
  const allAppts = useSelector(selectAllAppointments);
  const { isOnline, queue, goOnline, goOffline } = useOfflineQueue();
  const { user } = usePermission();

  const [editAppt, setEditAppt] = useState(null);
  const [editVisible, setEditVisible] = useState(false);

  // Build sections for SectionList
  const sections = useMemo(
    () =>
      stylists.map((stylist) => ({
        stylist,
        data: allAppts
          .filter((a) => a.stylistId === stylist.id)
          .sort((a, b) => new Date(a.start) - new Date(b.start)),
      })),
    [stylists, allAppts],
  );

  const handleLongPress = useCallback((appt) => {
    setEditAppt(appt);
    setEditVisible(true);
  }, []);

  const handlePress = useCallback((appt) => {
    Alert.alert(
      appt.clientName,
      `Service: ${appt.service}\nTime: ${formatTime(appt.start)} – ${formatTime(appt.end)}\nStatus: ${appt.status}`,
      [{ text: "OK" }],
    );
  }, []);

  const roleColors = { manager: "#6C63FF", staff: "#22c55e", admin: "#f59e0b" };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0a19" />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Today's Schedule</Text>
          <Text style={styles.headerSub}>
            Friday, October 28 · Long-press to edit
          </Text>
        </View>
        <View
          style={[styles.roleBadge, { borderColor: roleColors[user.role] }]}
        >
          <Text style={[styles.roleText, { color: roleColors[user.role] }]}>
            {user.role.toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Offline Banner */}
      {!isOnline && (
        <View style={styles.offlineBanner}>
          <Text style={styles.offlineText}>
            ⚡ Offline · {queue.length} pending
          </Text>
          <TouchableOpacity onPress={goOnline} style={styles.onlineBtn}>
            <Text style={styles.onlineBtnText}>Go Online</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* SectionList */}
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderSectionHeader={({ section: { stylist, data } }) => (
          <View
            style={[styles.sectionHeader, { borderLeftColor: stylist.color }]}
          >
            <View style={[styles.dot, { backgroundColor: stylist.color }]} />
            <Text style={styles.sectionTitle}>{stylist.name}</Text>
            <Text style={styles.sectionCount}>
              {data.length} appt{data.length !== 1 ? "s" : ""}
            </Text>
          </View>
        )}
        renderItem={({ item, section: { stylist } }) => (
          <StylistAppointmentItem
            appointment={item}
            stylist={stylist}
            onLongPress={handleLongPress}
            onPress={handlePress}
          />
        )}
        renderSectionFooter={({ section: { data } }) =>
          data.length === 0 ? (
            <View style={styles.emptySlot}>
              <Text style={styles.emptyText}>No appointments — Empty Slot</Text>
            </View>
          ) : null
        }
        stickySectionHeadersEnabled
      />

      {/* Offline toggle button */}
      <TouchableOpacity
        style={[
          styles.fab,
          { backgroundColor: isOnline ? "#ef4444" : "#22c55e" },
        ]}
        onPress={isOnline ? goOffline : goOnline}
      >
        <Text style={styles.fabText}>
          {isOnline ? "Go Offline" : "Go Online"}
        </Text>
      </TouchableOpacity>

      {/* Edit Modal */}
      <EditTimeModal
        appointment={editAppt}
        visible={editVisible}
        onClose={() => setEditVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0a0a19" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.08)",
  },
  headerTitle: { fontSize: 22, fontWeight: "800", color: "#e2e8f0" },
  headerSub: { fontSize: 12, color: "#475569", marginTop: 2 },
  roleBadge: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  roleText: { fontSize: 11, fontWeight: "700" },

  offlineBanner: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "rgba(239,68,68,0.15)",
    borderBottomWidth: 1,
    borderBottomColor: "#ef4444",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  offlineText: { color: "#ef4444", fontSize: 13, fontWeight: "600" },
  onlineBtn: {
    backgroundColor: "#22c55e",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  onlineBtnText: { color: "#fff", fontSize: 11, fontWeight: "700" },

  listContent: { paddingBottom: 100 },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#0f0f1e",
    padding: 14,
    borderLeftWidth: 3,
    marginTop: 8,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  sectionTitle: { fontSize: 15, fontWeight: "700", color: "#e2e8f0", flex: 1 },
  sectionCount: { fontSize: 11, color: "#475569" },

  itemRow: {
    flexDirection: "row",
    alignItems: "stretch",
    paddingHorizontal: 14,
    paddingVertical: 6,
    gap: 10,
  },
  timeCol: { width: 52, alignItems: "flex-end", justifyContent: "center" },
  timeStart: { fontSize: 13, fontWeight: "700", color: "#94a3b8" },
  timeEnd: { fontSize: 11, color: "#475569", marginTop: 2 },
  colorBar: { width: 3, borderRadius: 3 },

  emptySlot: {
    margin: 14,
    padding: 20,
    backgroundColor: "rgba(255,255,255,0.02)",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    borderStyle: "dashed",
    alignItems: "center",
  },
  emptyText: { color: "#475569", fontSize: 13 },

  fab: {
    position: "absolute",
    bottom: 24,
    right: 20,
    borderRadius: 28,
    paddingHorizontal: 20,
    paddingVertical: 12,
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  fabText: { color: "#fff", fontWeight: "700", fontSize: 14 },

  // Modal
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.75)",
  },
  bottomSheet: {
    backgroundColor: "#1a1a2e",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.1)",
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 20,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#e2e8f0",
    marginBottom: 4,
  },
  sheetSubtitle: { fontSize: 13, color: "#64748b", marginBottom: 20 },
  timeInputRow: { flexDirection: "row", gap: 12, marginBottom: 16 },
  timeInputGroup: { flex: 1 },
  inputLabel: {
    fontSize: 11,
    color: "#94a3b8",
    fontWeight: "700",
    marginBottom: 6,
  },
  timeInput: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    borderRadius: 10,
    padding: 12,
    color: "#e2e8f0",
    fontSize: 16,
  },
  saveBtn: {
    backgroundColor: "#6C63FF",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginBottom: 10,
  },
  saveBtnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  cancelBtn: { padding: 12, alignItems: "center" },
  cancelBtnText: { color: "#64748b", fontSize: 14 },
});
