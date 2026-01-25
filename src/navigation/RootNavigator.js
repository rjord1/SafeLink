import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Tabs from "./Tabs";
import ReportIncidentScreen from "../screens/ReportIncidentScreen";
import LoginScreen from "../screens/LoginScreen";
import { useUser } from "../store/UserStore";

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const { isAuthenticated } = useUser();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isAuthenticated ? (
        <Stack.Screen name="Login" component={LoginScreen} />
      ) : (
        <>
          <Stack.Screen name="Tabs" component={Tabs} />
          <Stack.Screen name="ReportIncident" component={ReportIncidentScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}

