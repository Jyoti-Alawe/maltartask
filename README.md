# Salon CRM — React Native (Expo)

## How to Run

```bash
cd salon-crm-expo
npm install
npx expo start
```

Then press:
- `a` → Android emulator
- `i` → iOS simulator
- `w` → Web browser
- Scan QR → Expo Go app on phone

---

## Screens

| Screen | Description |
|--------|-------------|
| **Agenda** | Track B — Vertical SectionList timeline grouped by stylist. Long-press any appointment to edit time via bottom sheet. |
| **Dashboard** | All appointments FlatList + Create new appointment (manager only). Conflict detection. |
| **Settings** | Switch roles (manager/staff/admin), toggle offline mode, view permission list, see queued actions. |

---

## Architecture

### RBAC — PermissionGate
```jsx
<PermissionGate permission="appt.create">
  <TouchableOpacity onPress={...}>
    <Text>+ New</Text>
  </TouchableOpacity>
</PermissionGate>
```

### Memoized Per-Stylist Selectors
```js
// Each StylistSection uses its own selector instance
const selectAppts = useMemo(makeSelectAppointmentsByStylist, []);
const appointments = useSelector(state => selectAppts(state, stylist.id));
// Updating Stylist A does NOT re-render Stylist B ✅
```

### Compound Component Pattern
```jsx
<AppointmentCard appointment={appt} stylist={stylist} onPress={...} onLongPress={...}>
  <AppointmentCard.Header />
  <AppointmentCard.Details />
  <AppointmentCard.StatusBadge />
</AppointmentCard>
```

### Offline Queue
- `dispatchWithQueue(action)` — updates UI immediately (optimistic)
- If offline: queues the action in Redux
- Toggle Online in Settings → processes queue + syncs

---

## File Structure

```
src/
├── data/mockData.js
├── store/index.js              ← Redux slices + memoized selectors
├── hooks/
│   ├── usePermission.js
│   └── useOfflineQueue.js
├── components/
│   ├── permissions/PermissionGate.jsx
│   └── appointments/AppointmentCard.jsx   ← Compound component
└── screens/
    ├── AgendaScreen.jsx        ← Track B (SectionList timeline)
    ├── DashboardScreen.jsx     ← FlatList + Create form
    └── SettingsScreen.jsx      ← Role switcher + offline toggle
```
