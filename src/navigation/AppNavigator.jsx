// ============================================================
// App.js — Root: Redux Provider + Navigation
// ============================================================
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Provider } from "react-redux";
import { store } from "../store/index";
import { Text } from "react-native";

import AgendaScreen from "../screens/AgendaScreen";
import DashboardScreen from "../screens/DashboardScreen";
import SettingsScreen from "../screens/SettingsScreen";

const Tab = createBottomTabNavigator();

function TabIcon({ name, focused }) {
  const icons = { Agenda: "📅", Dashboard: "📋", Settings: "⚙️" };
  return (
    <Text style={{ fontSize: focused ? 22 : 18, opacity: focused ? 1 : 0.5 }}>
      {icons[name]}
    </Text>
  );
}

function AppNavigator() {
  return (
    <Provider store={store}>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={{
            headerShown: false,
            tabBarStyle: {
              backgroundColor: "#0f0f1e",
              borderTopColor: "rgba(255,255,255,0.08)",
              paddingTop: 8,
              height: 64,
            },
            tabBarActiveTintColor: "#6C63FF",
            tabBarInactiveTintColor: "#475569",
            tabBarLabelStyle: {
              fontSize: 11,
              fontWeight: "700",
              marginBottom: 4,
            },
          }}
        >
          <Tab.Screen
            name="Agenda"
            component={AgendaScreen}
            options={{
              tabBarIcon: ({ focused }) => (
                <TabIcon name="Agenda" focused={focused} />
              ),
            }}
          />
          <Tab.Screen
            name="Dashboard"
            component={DashboardScreen}
            options={{
              tabBarIcon: ({ focused }) => (
                <TabIcon name="Dashboard" focused={focused} />
              ),
            }}
          />
          <Tab.Screen
            name="Settings"
            component={SettingsScreen}
            options={{
              tabBarIcon: ({ focused }) => (
                <TabIcon name="Settings" focused={focused} />
              ),
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </Provider>
  );
}

export default AppNavigator;
