import React, { useRef, useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable, Alert } from "react-native";
import { MapView, Camera, PointAnnotation, ShapeSource, CircleLayer, StyleURL, setAccessToken } from "@rnmapbox/maps";
import { Ionicons } from "@expo/vector-icons";
import Screen from "../components/Screen";
import GradientHeader from "../components/GradientHeader";
import Card from "../components/Card";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";
import { heatPoints } from "../data/mockData";
import { MAPBOX_ACCESS_TOKEN } from "../config/mapbox";

// Mapbox style URL - try StyleURL constant (most reliable)
// The mapbox:// protocol may not resolve correctly on Android v10
const DARK_STYLE_URL = StyleURL.Light;

// Enhanced heatmap colors with gradients
function circleColor(level) {
  if (level === "high") return "#ff5c7a";
  if (level === "medium") return "#ff9f43";
  return "#53e2a6";
}

function markerColor(level) {
  if (level === "high") return colors.danger;
  if (level === "medium") return colors.accent;
  return colors.success;
}

export default function HeatmapScreen() {
  const mapRef = useRef(null);
  const cameraRef = useRef(null);
  const [mapReady, setMapReady] = useState(false);

  // Ensure token is set when component mounts
  useEffect(() => {
    try {
      setAccessToken(MAPBOX_ACCESS_TOKEN);
      console.log("✅ Mapbox token set in HeatmapScreen:", MAPBOX_ACCESS_TOKEN.substring(0, 20) + "...");
      console.log("📍 Using style URL:", DARK_STYLE_URL);
      
      // Test if MapView ref is available after a delay and check style
      setTimeout(() => {
        if (mapRef.current) {
          console.log("✅ MapView ref is available");
          // Try to get style info if possible
          try {
            // Check if we can access style URL
            console.log("🔍 Checking MapView state...");
            console.log("🔍 Style URL should be:", DARK_STYLE_URL);
          } catch (e) {
            console.log("⚠️ Could not access MapView style info:", e.message);
          }
        } else {
          console.warn("⚠️ MapView ref is NOT available yet");
        }
      }, 2000);
    } catch (error) {
      console.error("❌ Failed to set Mapbox token:", error);
      Alert.alert("Mapbox Error", "Failed to initialize map. Please check your token.");
    }
  }, []);

  const centerMap = () => {
    cameraRef.current?.setCamera({
      centerCoordinate: [-86.8025, 33.5207], // Birmingham, Alabama
      zoomLevel: 13,
      animationDuration: 1000,
    });
  };

  return (
    <Screen>
      <GradientHeader title="Safety Heatmap" subtitle="Patterns and hotspots (mock data)" />

      <View style={{ flex: 1 }}>
        <MapView
          ref={mapRef}
          style={{ flex: 1 }}
          styleURL={DARK_STYLE_URL}
          logoEnabled={false}
          attributionEnabled={false}
          pitchEnabled={true}
          scrollEnabled={true}
          zoomEnabled={true}
          rotateEnabled={true}
          onPress={(feature) => {
            console.log("🗺️ MapView onPress fired - MapView is interactive");
          }}
          onDidFailLoadingMap={(error) => {
            const errorMsg = error?.message || JSON.stringify(error);
            console.error("❌ Mapbox map loading FAILED:", errorMsg);
            console.error("❌ Full error object:", error);
            Alert.alert("Map Error", `Failed to load map: ${errorMsg}`);
          }}
          onDidFinishLoadingMap={() => {
            console.log("✅✅✅ Mapbox MAP loaded successfully");
            setMapReady(true);
          }}
          onDidFinishLoadingStyle={() => {
            console.log("✅✅✅ Mapbox STYLE loaded successfully");
          }}
          onDidFailLoadingStyle={(error) => {
            const errorMsg = error?.message || JSON.stringify(error);
            console.error("❌❌❌ Mapbox STYLE loading FAILED:", errorMsg);
            console.error("❌ Full style error:", error);
            Alert.alert("Style Error", `Failed to load map style: ${errorMsg}`);
          }}
          onMapIdle={() => {
            console.log("🗺️ Map is idle (fully loaded and rendered)");
          }}
          onCameraChanged={(state) => {
            // This fires frequently, so only log once
            if (!mapReady) {
              console.log("📷 Camera changed - MapView is responding to camera");
            }
          }}
        >
          <Camera
            ref={cameraRef}
            zoomLevel={13}
            centerCoordinate={[-86.8025, 33.5207]} // Birmingham, Alabama
          />

          {/* Render heat points with circles and markers */}
          {heatPoints.map((p) => (
            <React.Fragment key={p.id}>
              {/* Heat circles using ShapeSource and CircleLayer */}
              <ShapeSource
                id={`circle-outer-${p.id}`}
                shape={{
                  type: "Feature",
                  geometry: {
                    type: "Point",
                    coordinates: [p.lng, p.lat],
                  },
                  properties: {
                    level: p.level,
                  },
                }}
              >
                <CircleLayer
                  id={`circle-outer-layer-${p.id}`}
                  style={{
                    circleRadius: p.level === "high" ? 1200 : p.level === "medium" ? 900 : 750,
                    circleColor: circleColor(p.level),
                    circleOpacity: 0.15,
                    circleStrokeWidth: 0,
                  }}
                />
              </ShapeSource>

              <ShapeSource
                id={`circle-middle-${p.id}`}
                shape={{
                  type: "Feature",
                  geometry: {
                    type: "Point",
                    coordinates: [p.lng, p.lat],
                  },
                  properties: {
                    level: p.level,
                  },
                }}
              >
                <CircleLayer
                  id={`circle-middle-layer-${p.id}`}
                  style={{
                    circleRadius: p.level === "high" ? 800 : p.level === "medium" ? 600 : 500,
                    circleColor: circleColor(p.level),
                    circleOpacity: 0.30,
                    circleStrokeWidth: 0,
                  }}
                />
              </ShapeSource>

              <ShapeSource
                id={`circle-inner-${p.id}`}
                shape={{
                  type: "Feature",
                  geometry: {
                    type: "Point",
                    coordinates: [p.lng, p.lat],
                  },
                  properties: {
                    level: p.level,
                  },
                }}
              >
                <CircleLayer
                  id={`circle-inner-layer-${p.id}`}
                  style={{
                    circleRadius: p.level === "high" ? 480 : p.level === "medium" ? 360 : 300,
                    circleColor: circleColor(p.level),
                    circleOpacity: 0.50,
                    circleStrokeColor: "#ffffff",
                    circleStrokeWidth: 2,
                  }}
                />
              </ShapeSource>

              {/* Marker at center */}
              <PointAnnotation
                id={`marker-${p.id}`}
                coordinate={[p.lng, p.lat]}
                anchor={{ x: 0.5, y: 0.5 }}
              >
                <View style={[styles.markerContainer, { backgroundColor: markerColor(p.level) }]}>
                  <Ionicons
                    name={p.level === "high" ? "warning" : p.level === "medium" ? "alert-circle" : "checkmark-circle"}
                    size={20}
                    color={colors.text}
                  />
                </View>
              </PointAnnotation>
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
              {heatPoints.length} active zones • Birmingham, AL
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
