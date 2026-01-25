import React from "react";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import RootNavigator from "./src/navigation/RootNavigator";
import { ReportProvider } from "./src/store/ReportStore";
import { UserProvider } from "./src/store/UserStore";
import "./src/config/mapbox"; // Initialize Mapbox

export default function App() {
  return (
    <SafeAreaProvider>
      <UserProvider>
        <ReportProvider>
          <NavigationContainer>
            <StatusBar style="light" />
            <RootNavigator />
          </NavigationContainer>
        </ReportProvider>
      </UserProvider>
    </SafeAreaProvider>
  );
}

