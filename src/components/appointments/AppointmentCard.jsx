// ============================================================
// AppointmentCard — Compound Component (React Native)
// ============================================================
import React, { createContext, useContext } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

const CardContext = createContext(null);
const useCard = () => {
  const ctx = useContext(CardContext);
  if (!ctx) throw new Error("Must be used inside AppointmentCard");
  return ctx;
};

function AppointmentCard({
  appointment,
  stylist,
  onPress,
  onLongPress,
  children,
  style,
}) {
  return (
    <CardContext.Provider value={{ appointment, stylist }}>
      <TouchableOpacity
        onPress={onPress}
        onLongPress={onLongPress}
        activeOpacity={0.85}
        style={[
          styles.card,
          { backgroundColor: stylist?.color || "#6C63FF" },
          style,
        ]}
      >
        {children}
      </TouchableOpacity>
    </CardContext.Provider>
  );
}

AppointmentCard.Header = React.memo(function Header() {
  const { appointment } = useCard();
  return (
    <Text style={styles.clientName} numberOfLines={1}>
      {appointment.clientName}
    </Text>
  );
});

AppointmentCard.Details = React.memo(function Details() {
  const { appointment } = useCard();
  const fmt = (iso) =>
    new Date(iso).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  return (
    <View>
      <Text style={styles.service}>{appointment.service}</Text>
      <Text style={styles.time}>
        {fmt(appointment.start)} – {fmt(appointment.end)}
      </Text>
    </View>
  );
});

AppointmentCard.StatusBadge = React.memo(function StatusBadge() {
  const { appointment } = useCard();
  const colors = {
    confirmed: "#22c55e",
    pending: "#f59e0b",
    cancelled: "#ef4444",
  };
  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: colors[appointment.status] + "33",
          borderColor: colors[appointment.status],
        },
      ]}
    >
      <Text style={[styles.badgeText, { color: colors[appointment.status] }]}>
        {appointment.status.toUpperCase()}
      </Text>
    </View>
  );
});

AppointmentCard.Actions = React.memo(function Actions({ children }) {
  return <View style={styles.actions}>{children}</View>;
});

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  clientName: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
    marginBottom: 2,
  },
  service: { color: "rgba(255,255,255,0.85)", fontSize: 13 },
  time: { color: "rgba(255,255,255,0.7)", fontSize: 12, marginTop: 2 },
  badge: {
    alignSelf: "flex-start",
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginTop: 6,
  },
  badgeText: { fontSize: 10, fontWeight: "700" },
  actions: { flexDirection: "row", gap: 8, marginTop: 8 },
});

export default AppointmentCard;
