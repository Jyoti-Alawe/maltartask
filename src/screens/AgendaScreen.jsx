import React, { useMemo, useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  SectionList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { useSelector } from "react-redux";
import {
  selectStylists,
  selectAllAppointments,
  updateAppointment,
} from "../store";
import AppointmentCard from "../components/appointments/AppointmentCard";
import { useOfflineQueue } from "../hooks/useOfflineQueue";
import { usePermission } from "../hooks/usePermission";
import { formatTime } from "../data/mockData";
import { Picker } from "@react-native-picker/picker";
//Conflict Check 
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

// Item Row
const StylistAppointmentItem = React.memo(
  ({ appointment, stylist, onPress, onLongPress }) => (
    <View style={styles.itemRow}>
      <View style={styles.timeCol}>
        <Text style={styles.timeStart}>{formatTime(appointment.start)}</Text>
        <Text style={styles.timeEnd}>{formatTime(appointment.end)}</Text>
      </View>

      <View style={[styles.colorBar, { backgroundColor: stylist.color }]} />

      <View style={{ flex: 1 }}>
        <AppointmentCard
          appointment={appointment}
          stylist={stylist}
          onPress={() => onPress(appointment)}
          onLongPress={() => onLongPress(appointment)}
        >
          <AppointmentCard.Header />
          <AppointmentCard.Details />
          <AppointmentCard.StatusBadge />
        </AppointmentCard>
      </View>
    </View>
  ),
);

// Edit Modal 
function EditTimeModal({ appointment, visible, onClose, allAppts, stylists }) {
  const { dispatchWithQueue } = useOfflineQueue();

  const [startTime, setStartTime] = useState(
    appointment?.start?.slice(11, 16) || "",
  );

  const [endTime, setEndTime] = useState(appointment?.end?.slice(11, 16) || "");

  const [stylistId, setStylistId] = useState(appointment?.stylistId || null);

  // Update state when appointment changes
  useEffect(() => {
    if (appointment) {
      setStartTime(appointment.start.slice(11, 16));
      setEndTime(appointment.end.slice(11, 16));
      setStylistId(appointment.stylistId);
    }
  }, [appointment]);

  if (!appointment) return null;

  const handleSave = () => {
    const datePrefix = appointment.start.slice(0, 10);

    const updated = {
      ...appointment,
      stylistId,
      start: `${datePrefix}T${startTime}:00`,
      end: `${datePrefix}T${endTime}:00`,
    };

    // Conflict Check
    const conflict = checkConflict(allAppts, updated);

    if (conflict) {
      Alert.alert(
        "Conflict!",
        "This time slot is already booked for this stylist.",
      );
      return;
    }

    // Update / Move Appointment
    dispatchWithQueue(
      updateAppointment({
        id: appointment.id,
        stylistId: stylistId,
        start: updated.start,
        end: updated.end,
      }),
    );

    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Edit Appointment</Text>

          <Text style={styles.subtitle}>
            {appointment.clientName} · {appointment.service}
          </Text>

          {/* Start Time */}
          <Text style={styles.label}>Start Time</Text>
          <TextInput
            value={startTime}
            onChangeText={setStartTime}
            placeholder="09:00"
            style={styles.input}
          />

          {/* End Time */}
          <Text style={styles.label}>End Time</Text>
          <TextInput
            value={endTime}
            onChangeText={setEndTime}
            placeholder="10:00"
            style={styles.input}
          />

          {/* Stylist Dropdown (MOVE FEATURE) */}
          <Text style={styles.label}>Select Stylist</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={stylistId}
              onValueChange={(val) => setStylistId(val)}
              dropdownIconColor="#fff"
              style={{ color: "#fff" }}
            >
              {stylists.map((s) => (
                <Picker.Item key={s.id} label={s.name} value={s.id} />
              ))}
            </Picker>
          </View>

          {/* Save Button */}
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveText}>Save Changes</Text>
          </TouchableOpacity>

          {/* Cancel */}
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// MAIN SCREEN
export default function AgendaScreen() {
  const stylists = useSelector(selectStylists);
  const allAppts = useSelector(selectAllAppointments);
  const { isOnline, queue, goOnline, goOffline } = useOfflineQueue();
  const { user } = usePermission();

  const [editAppt, setEditAppt] = useState(null);
  const [visible, setVisible] = useState(false);

  const isEditable = user.role !== "staff";

  const todayDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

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

  const handlePress = useCallback((appt) => {
    Alert.alert(appt.clientName, appt.service);
  }, []);

  const handleLongPress = useCallback(
    (appt) => {
      if (!isEditable) {
        Alert.alert("Access Denied", "You can only view appointments");
        return;
      }
      setEditAppt(appt);
      setVisible(true);
    },
    [isEditable],
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Today's Schedule</Text>
          <Text style={styles.sub}>{todayDate}</Text>
        </View>
        <Text style={styles.role}>{user.role}</Text>
      </View>

      {/* Offline */}
      {!isOnline && (
        <View style={styles.banner}>
          <Text>Offline ({queue.length})</Text>
          <TouchableOpacity onPress={goOnline}>
            <Text>Go Online</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* List */}
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderSectionHeader={({ section }) => (
          <Text style={styles.section}>{section.stylist.name}</Text>
        )}
        renderItem={({ item, section }) => (
          <StylistAppointmentItem
            appointment={item}
            stylist={section.stylist}
            onPress={handlePress}
            onLongPress={handleLongPress}
          />
        )}
      />

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={isOnline ? goOffline : goOnline}
      >
        <Text style={{ color: "#fff" }}>{isOnline ? "Offline" : "Online"}</Text>
      </TouchableOpacity>

      {/* Modal */}
      <EditTimeModal
        appointment={editAppt}
        visible={visible}
        onClose={() => setVisible(false)}
        allAppts={allAppts}
        stylists={stylists}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0a0a19" },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 20,
  },
  title: { color: "#fff", fontSize: 20 },
  sub: { color: "#aaa" },
  role: {
    color: "#fff",
    backgroundColor: "#333",
    padding: "2.6%",
    borderRadius: 6,
    alignSelf: "center",
  },

  section: { color: "#fff", padding: 10 },

  itemRow: { flexDirection: "row", padding: 10 },
  timeCol: { width: 60 },
  timeStart: { color: "#fff" },
  timeEnd: { color: "#aaa" },
  colorBar: { width: 3 },
  banner: { backgroundColor: "red", padding: 10 },
  fab: {
    position: "absolute",
    bottom: 20,
    right: 20,
    backgroundColor: "blue",
    padding: 15,
    borderRadius: 30,
  },
  modalOverlay: { flex: 1, justifyContent: "flex-end" },
  bottomSheet: { backgroundColor: "#222", padding: 20 },
  input: { backgroundColor: "#333", color: "#fff", marginBottom: 10 },
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.7)",
  },
  sheet: {
    backgroundColor: "#1a1a2e",
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  title: {
    fontSize: 18,
    color: "#fff",
    fontWeight: "700",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: "#aaa",
    marginBottom: 16,
  },
  label: {
    color: "#bbb",
    marginTop: 10,
    marginBottom: 4,
  },
  input: {
    backgroundColor: "#2a2a40",
    padding: 10,
    borderRadius: 8,
    color: "#fff",
  },
  pickerWrapper: {
    backgroundColor: "#2a2a40",
    borderRadius: 8,
    marginTop: 5,
  },
  saveBtn: {
    backgroundColor: "#6C63FF",
    padding: 14,
    borderRadius: 10,
    marginTop: 20,
    alignItems: "center",
  },
  saveText: {
    color: "#fff",
    fontWeight: "700",
  },
  cancelText: {
    color: "#aaa",
    textAlign: "center",
    marginTop: 10,
  },
});
