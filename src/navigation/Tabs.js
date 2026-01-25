import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import HomeScreen from "../screens/HomeScreen";
import CommunityFeedScreen from "../screens/CommunityFeedScreen";
import HeatmapScreen from "../screens/HeatmapScreen";
import MunicipalDashboardScreen from "../screens/MunicipalDashboardScreen";
import ProfileScreen from "../screens/ProfileScreen";
import { colors } from "../theme/colors";
import { useUser } from "../store/UserStore";

const Tab = createBottomTabNavigator();

export default function Tabs() {
  const { currentUser } = useUser();
  const isMunicipal = currentUser?.type === "municipal";

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: "rgba(7,21,34,0.95)",
          borderTopColor: "rgba(255,255,255,0.15)",
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === "Home") {
            iconName = focused ? "home" : "home-outline";
          } else if (route.name === "Feed") {
            iconName = focused ? "newspaper" : "newspaper-outline";
          } else if (route.name === "Heatmap") {
            iconName = focused ? "map" : "map-outline";
          } else if (route.name === "Dashboard") {
            iconName = focused ? "stats-chart" : "stats-chart-outline";
          } else if (route.name === "Profile") {
            iconName = focused ? "person" : "person-outline";
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
        },
      })}
    >
      {isMunicipal ? (
        // Municipal user tabs
        <>
          <Tab.Screen name="Dashboard" component={MunicipalDashboardScreen} />
          <Tab.Screen name="Feed" component={CommunityFeedScreen} />
          <Tab.Screen name="Heatmap" component={HeatmapScreen} />
          <Tab.Screen name="Profile" component={ProfileScreen} />
        </>
      ) : (
        // Consumer user tabs
        <>
          <Tab.Screen name="Home" component={HomeScreen} />
          <Tab.Screen name="Feed" component={CommunityFeedScreen} />
          <Tab.Screen name="Heatmap" component={HeatmapScreen} />
          <Tab.Screen name="Profile" component={ProfileScreen} />
        </>
      )}
    </Tab.Navigator>
  );
}

