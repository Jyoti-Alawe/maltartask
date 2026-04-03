// MOCK DATA — Salon CRM
export const mockData = {
  currentUser: {
    id: "u1",
    name: "Sarah (Manager)",
    role: "manager",
    permissions: [
      "appt.read",
      "appt.create",
      // "appt.move",
      "appt.update",
      // "staff.read",
    ],
  },
  config: {
    shopOpenTime: "09:00",
    shopCloseTime: "17:00",
    slotInterval: 30,
  },
  stylists: [
    { id: "s1", name: "John Doe", color: "#FF5733" },
    { id: "s2", name: "Jane Smith", color: "#045814" },
    { id: "s3", name: "Alice Wong", color: "#3357FF" },
    { id: "s4", name: "Bob Carter", color: "#FF33A8" },
  ],
  appointments: [
    {
      id: "a1",
      stylistId: "s1",
      clientName: "Alice",
      start: "2023-10-27T09:00:00",
      end: "2023-10-27T10:00:00",
      status: "confirmed",
      service: "Haircut",
    },
    {
      id: "a2",
      stylistId: "s2",
      clientName: "Bob",
      start: "2023-10-27T10:30:00",
      end: "2023-10-27T11:00:00",
      status: "pending",
      service: "Color",
    },
    {
      id: "a3",
      stylistId: "s1",
      clientName: "Carol",
      start: "2023-10-27T11:00:00",
      end: "2023-10-27T12:00:00",
      status: "confirmed",
      service: "Blowout",
    },
    {
      id: "a4",
      stylistId: "s3",
      clientName: "David",
      start: "2023-10-27T09:30:00",
      end: "2023-10-27T10:30:00",
      status: "confirmed",
      service: "Trim",
    },
    {
      id: "a5",
      stylistId: "s4",
      clientName: "Eva",
      start: "2023-10-27T13:00:00",
      end: "2023-10-27T14:30:00",
      status: "pending",
      service: "Full Color",
    },
  ],
};

export const mockUsers = {
  manager: {
    id: "u1",
    name: "Sarah (Manager)",
    role: "manager",
    permissions: [
      "appt.read",
      "appt.create",
      // "appt.move",
      "appt.update",
      // "staff.read",
    ],
  },
  staff: {
    id: "u2",
    name: "Tom (Staff)",
    role: "staff",
    permissions: ["appt.read"],
  },
  admin: {
    id: "u3",
    name: "Rita (Admin)",
    role: "admin",
    permissions: [
      "appt.read",
      // "appt.create",
      // "appt.move",
      "appt.update",
      "staff.read",
      // "admin.access",
    ],
  },
};

export function formatTime(iso) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
