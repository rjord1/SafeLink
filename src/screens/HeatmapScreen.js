import React, { useRef } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import MapView, { Circle, Marker } from "react-native-maps";
import { Ionicons } from "@expo/vector-icons";
import Screen from "../components/Screen";
import GradientHeader from "../components/GradientHeader";
import Card from "../components/Card";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";
import { heatPoints } from "../data/mockData";

// Very dark map style to match app theme
const darkMapStyle = [
  {
    elementType: "geometry",
    stylers: [{ color: "#0a1520" }],
  },
  {
    elementType: "labels.text.fill",
    stylers: [{ color: "#6b7d8a" }],
  },
  {
    elementType: "labels.text.stroke",
    stylers: [{ color: "#0a1520" }],
  },
  {
    featureType: "administrative",
    elementType: "geometry",
    stylers: [{ color: "#0f1e2e" }],
  },
  {
    featureType: "administrative.locality",
    elementType: "labels.text.fill",
    stylers: [{ color: "#8b9ba8" }],
  },
  {
    featureType: "poi",
    elementType: "labels.text.fill",
    stylers: [{ color: "#6b7d8a" }],
  },
  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [{ color: "#0a1520" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#0f1e2e" }],
  },
  {
    featureType: "road",
    elementType: "geometry.stroke",
    stylers: [{ color: "#0a1520" }],
  },
  {
    featureType: "road",
    elementType: "labels.text.fill",
    stylers: [{ color: "#6b7d8a" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [{ color: "#152030" }],
  },
  {
    featureType: "road.highway.controlled_access",
    elementType: "geometry",
    stylers: [{ color: "#152030" }],
  },
  {
    featureType: "road.local",
    elementType: "labels.text.fill",
    stylers: [{ color: "#6b7d8a" }],
  },
  {
    featureType: "transit",
    elementType: "labels.text.fill",
    stylers: [{ color: "#6b7d8a" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#071522" }],
  },
  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [{ color: "#6b7d8a" }],
  },
];

function circleColor(level) {
  if (level === "high") return "rgba(255,92,122,0.40)";
  if (level === "medium") return "rgba(255,159,67,0.35)";
  return "rgba(83,226,166,0.30)";
}

function strokeColor(level) {
  if (level === "high") return "rgba(255,92,122,0.85)";
  if (level === "medium") return "rgba(255,159,67,0.75)";
  return "rgba(83,226,166,0.70)";
}

function markerColor(level) {
  if (level === "high") return colors.danger;
  if (level === "medium") return colors.accent;
  return colors.success;
}

export default function HeatmapScreen() {
  const mapRef = useRef(null);

  const centerMap = () => {
    mapRef.current?.animateToRegion({
      latitude: 33.401,
      longitude: -86.958,
      latitudeDelta: 0.04,
      longitudeDelta: 0.04,
    }, 1000);
  };

  return (
    <Screen>
      <GradientHeader title="Safety Heatmap" subtitle="Patterns and hotspots (mock data)" />

      <View style={{ flex: 1 }}>
        <MapView
          ref={mapRef}
          style={{ flex: 1 }}
          customMapStyle={darkMapStyle}
          initialRegion={{
            latitude: 33.401,
            longitude: -86.958,
            latitudeDelta: 0.04,
            longitudeDelta: 0.04,
          }}
          showsUserLocation={false}
          showsMyLocationButton={false}
          mapType="standard"
        >
          {heatPoints.map((p) => (
            <React.Fragment key={p.id}>
              <Circle
                center={{ latitude: p.lat, longitude: p.lng }}
                radius={650}
                fillColor={circleColor(p.level)}
                strokeColor={strokeColor(p.level)}
                strokeWidth={3}
              />
              <Marker
                coordinate={{ latitude: p.lat, longitude: p.lng }}
                anchor={{ x: 0.5, y: 0.5 }}
              >
                <View style={[styles.markerContainer, { backgroundColor: markerColor(p.level) }]}>
                  <Ionicons
                    name={p.level === "high" ? "warning" : p.level === "medium" ? "alert-circle" : "checkmark-circle"}
                    size={20}
                    color={colors.text}
                  />
                </View>
              </Marker>
            </React.Fragment>
          ))}
        </MapView>

        {/* Center Map Button */}
        <Pressable style={styles.centerButton} onPress={centerMap}>
          <Ionicons name="locate" size={24} color={colors.text} />
        </Pressable>

        {/* Legend */}
        <View style={styles.legendWrap}>
          <View style={styles.legendCard}>
            <Text style={styles.legendTitle}>Risk Levels</Text>
            <View style={styles.legendContent}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: colors.success }]} />
                <Text style={styles.legendText}>Low Risk</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: colors.accent }]} />
                <Text style={styles.legendText}>Medium Risk</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: colors.danger }]} />
                <Text style={styles.legendText}>High Risk</Text>
              </View>
            </View>
            <Text style={styles.legendNote}>
              {heatPoints.length} active zones • Bessemer, AL
            </Text>
          </View>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  legendWrap: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
    bottom: 80, // Account for bottom navigation bar
  },
  legendCard: {
    backgroundColor: "rgba(7,21,34,0.95)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.20)",
    borderRadius: 18,
    padding: spacing.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 10,
  },
  legendTitle: {
    color: colors.text,
    fontWeight: "900",
    fontSize: 15,
    marginBottom: spacing.sm,
  },
  legendContent: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  legendDot: {
    width: 14,
    height: 14,
    borderRadius: 99,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.4)",
  },
  legendText: {
    color: colors.text,
    fontWeight: "800",
    fontSize: 13,
  },
  legendNote: {
    color: colors.muted,
    fontSize: 11,
    marginTop: spacing.xs,
    fontWeight: "600",
  },
  centerButton: {
    position: "absolute",
    top: spacing.lg,
    right: spacing.lg,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(7,21,34,0.90)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  markerContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.8)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 3,
    elevation: 5,
  },
});

