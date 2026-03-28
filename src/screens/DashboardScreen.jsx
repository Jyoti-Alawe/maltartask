// ============================================================
// DashboardScreen — Appointments List + Create (React Native)
// ============================================================
import React, { useState, useCallback } from "react";
import {
  View, Text, FlatList, TouchableOpacity, Modal, TextInput,
  StyleSheet, SafeAreaView, Alert, StatusBar, ScrollView,
} from "react-native";
import { useSelector } from "react-redux";
import {
  selectAllAppointments, selectStylists, createAppointment,
  updateAppointment, deleteAppointment,
} from "../store";
import { useOfflineQueue } from "../hooks/useOfflineQueue";
import { usePermission } from "../hooks/usePermission";
import { PermissionGate } from "../components/permissions/PermissionGate";
import AppointmentCard from "../components/appointments/AppointmentCard";
import { formatTime } from "../data/mockData";

// ─── Create Appointment Modal ─────────────────────────────────
function CreateModal({ visible, onClose, stylists, appointments }) {
  const { dispatchWithQueue } = useOfflineQueue();
  const [form, setForm] = useState({
    stylistId: stylists[0]?.id || "",
    clientName: "",
    service: "Haircut",
    startTime: "09:00",
    endTime: "10:00",
  });

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleCreate = () => {
    if (!form.clientName.trim()) {
      Alert.alert("Error", "Client name is required");
      return;
    }
    const start = `2023-10-27T${form.startTime}:00`;
    const end   = `2023-10-27T${form.endTime}:00`;

    // Conflict check
    const conflict = appointments.find((a) => {
      if (a.stylistId !== form.stylistId) return false;
      const s = new Date(a.start).getTime();
      const e = new Date(a.end).getTime();
      const ns = new Date(start).getTime();
      const ne = new Date(end).getTime();
      return ns < e && ne > s;
    });

    if (conflict) {
      Alert.alert(
        "Conflict Detected",
        `Slot already booked: ${conflict.clientName} at ${formatTime(conflict.start)}`,
        [{ text: "OK" }]
      );
      return;
    }

    dispatchWithQueue(createAppointment({
      stylistId: form.stylistId,
      clientName: form.clientName,
      service: form.service,
      start, end,
      status: "confirmed",
    }));
    onClose();
  };

  const stylist = stylists.find((s) => s.id === form.stylistId);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.createSheet}>
          <View style={styles.handle} />
          <Text style={styles.sheetTitle}>New Appointment</Text>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.label}>STYLIST</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
              {stylists.map((s) => (
                <TouchableOpacity
                  key={s.id}
                  onPress={() => set("stylistId", s.id)}
                  style={[
                    styles.stylistChip,
                    { borderColor: s.color, backgroundColor: form.stylistId === s.id ? s.color + "33" : "transparent" },
                  ]}
                >
                  <View style={[styles.chipDot, { backgroundColor: s.color }]} />
                  <Text style={[styles.chipText, { color: form.stylistId === s.id ? s.color : "#94a3b8" }]}>
                    {s.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.label}>CLIENT NAME</Text>
            <TextInput
              value={form.clientName}
              onChangeText={(v) => set("clientName", v)}
              placeholder="Enter client name"
              placeholderTextColor="#475569"
              style={styles.input}
            />

            <Text style={styles.label}>SERVICE</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
              {["Haircut", "Color", "Blowout", "Trim", "Full Color", "Highlights"].map((s) => (
                <TouchableOpacity
                  key={s}
                  onPress={() => set("service", s)}
                  style={[styles.serviceChip, form.service === s && styles.serviceChipActive]}
                >
                  <Text style={[styles.serviceText, form.service === s && { color: "#fff" }]}>{s}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.timeRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>START (HH:MM)</Text>
                <TextInput
                  value={form.startTime}
                  onChangeText={(v) => set("startTime", v)}
                  placeholder="09:00"
                  placeholderTextColor="#475569"
                  style={styles.input}
                  keyboardType="numbers-and-punctuation"
                />
              </View>
              <View style={{ width: 12 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>END (HH:MM)</Text>
                <TextInput
                  value={form.endTime}
                  onChangeText={(v) => set("endTime", v)}
                  placeholder="10:00"
                  placeholderTextColor="#475569"
                  style={styles.input}
                  keyboardType="numbers-and-punctuation"
                />
              </View>
            </View>

            <TouchableOpacity style={styles.createBtn} onPress={handleCreate}>
              <Text style={styles.createBtnText}>Create Appointment</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelChip} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

// ─── Main Screen ──────────────────────────────────────────────
export default function DashboardScreen() {
  const appointments = useSelector(selectAllAppointments);
  const stylists     = useSelector(selectStylists);
  const { isOnline, queue } = useOfflineQueue();
  const { can, user } = usePermission();
  const [showCreate, setShowCreate] = useState(false);

  const getStylist = useCallback(
    (id) => stylists.find((s) => s.id === id),
    [stylists]
  );

  const confirmed = appointments.filter((a) => a.status === "confirmed").length;
  const pending   = appointments.filter((a) => a.status === "pending").length;

  const renderItem = useCallback(({ item }) => {
    const stylist = getStylist(item.stylistId);
    return (
      <AppointmentCard
        appointment={item}
        stylist={stylist}
        onPress={() =>
          Alert.alert(
            item.clientName,
            `Stylist: ${stylist?.name}\nService: ${item.service}\n${formatTime(item.start)} – ${formatTime(item.end)}\nStatus: ${item.status}`
          )
        }
        style={{ marginHorizontal: 16 }}
      >
        <AppointmentCard.Header />
        <AppointmentCard.Details />
        <AppointmentCard.StatusBadge />
      </AppointmentCard>
    );
  }, [getStylist]);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0a19" />

      <FlatList
        data={appointments}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 100 }}
        ListHeaderComponent={
          <View>
            {/* Header */}
            <View style={styles.header}>
              <View>
                <Text style={styles.title}>Dashboard</Text>
                <Text style={styles.sub}>All Appointments</Text>
              </View>
              <PermissionGate permission="appt.create">
                <TouchableOpacity style={styles.addBtn} onPress={() => setShowCreate(true)}>
                  <Text style={styles.addBtnText}>+ New</Text>
                </TouchableOpacity>
              </PermissionGate>
            </View>

            {/* Offline banner */}
            {!isOnline && (
              <View style={styles.offlineBanner}>
                <Text style={styles.offlineText}>⚡ Offline Mode · {queue.length} queued</Text>
              </View>
            )}

            {/* Stats */}
            <View style={styles.statsRow}>
              <StatCard label="Total"     value={appointments.length} color="#6C63FF" />
              <StatCard label="Confirmed" value={confirmed}            color="#22c55e" />
              <StatCard label="Pending"   value={pending}              color="#f59e0b" />
            </View>

            <Text style={styles.listHeader}>ALL APPOINTMENTS</Text>
          </View>
        }
      />

      <CreateModal
        visible={showCreate}
        onClose={() => setShowCreate(false)}
        stylists={stylists}
        appointments={appointments}
      />
    </SafeAreaView>
  );
}

function StatCard({ label, value, color }) {
  return (
    <View style={[styles.statCard, { borderTopColor: color }]}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe:  { flex: 1, backgroundColor: "#0a0a19" },
  header:{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 20 },
  title: { fontSize: 24, fontWeight: "800", color: "#e2e8f0" },
  sub:   { fontSize: 12, color: "#475569", marginTop: 2 },
  addBtn:{ backgroundColor: "#6C63FF", borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10 },
  addBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },

  offlineBanner: { backgroundColor: "rgba(239,68,68,0.15)", marginHorizontal: 16, borderRadius: 10, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: "#ef4444" },
  offlineText:   { color: "#ef4444", fontSize: 13, fontWeight: "600" },

  statsRow:  { flexDirection: "row", gap: 10, paddingHorizontal: 16, marginBottom: 20 },
  statCard:  { flex: 1, backgroundColor: "rgba(255,255,255,0.04)", borderRadius: 12, padding: 14, borderTopWidth: 3, borderWidth: 1, borderColor: "rgba(255,255,255,0.08)" },
  statValue: { fontSize: 26, fontWeight: "800" },
  statLabel: { fontSize: 11, color: "#64748b", marginTop: 2 },
  listHeader:{ fontSize: 11, color: "#475569", fontWeight: "700", paddingHorizontal: 16, marginBottom: 10 },

  // Create modal
  overlay:     { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.75)" },
  createSheet: { backgroundColor: "#1a1a2e", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40, maxHeight: "90%", borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.1)" },
  handle:      { width: 40, height: 4, backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 2, alignSelf: "center", marginBottom: 20 },
  sheetTitle:  { fontSize: 20, fontWeight: "700", color: "#e2e8f0", marginBottom: 16 },
  label:       { fontSize: 11, color: "#94a3b8", fontWeight: "700", marginBottom: 6, letterSpacing: 0.5 },
  input:       { backgroundColor: "rgba(255,255,255,0.06)", borderWidth: 1, borderColor: "rgba(255,255,255,0.15)", borderRadius: 10, padding: 12, color: "#e2e8f0", fontSize: 14, marginBottom: 14 },
  timeRow:     { flexDirection: "row", marginBottom: 4 },

  stylistChip: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7, marginRight: 8, gap: 6 },
  chipDot:     { width: 8, height: 8, borderRadius: 4 },
  chipText:    { fontSize: 13, fontWeight: "600" },

  serviceChip:       { backgroundColor: "rgba(255,255,255,0.06)", borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8, borderWidth: 1, borderColor: "rgba(255,255,255,0.1)" },
  serviceChipActive: { backgroundColor: "#6C63FF", borderColor: "#6C63FF" },
  serviceText:       { fontSize: 13, color: "#94a3b8" },

  createBtn:    { backgroundColor: "#6C63FF", borderRadius: 12, padding: 16, alignItems: "center", marginTop: 8, marginBottom: 10 },
  createBtnText:{ color: "#fff", fontWeight: "700", fontSize: 16 },
  cancelChip:   { padding: 12, alignItems: "center" },
  cancelText:   { color: "#64748b", fontSize: 14 },
});
