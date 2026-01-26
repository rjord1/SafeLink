import React, { useRef, useEffect, useState, useMemo } from "react";
import { View, StyleSheet, Pressable, Alert, Text, Animated } from "react-native";
import { MapView, Camera, StyleURL, setAccessToken, PointAnnotation, ShapeSource, FillLayer, LineLayer } from "@rnmapbox/maps";
import { Ionicons } from "@expo/vector-icons";
import Screen from "../components/Screen";
import GradientHeader from "../components/GradientHeader";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";
import { MAPBOX_ACCESS_TOKEN } from "../config/mapbox";
import { useReports } from "../store/ReportStore";
import { categories } from "../data/mockData";
import { 
  loadCouncilDistricts,
  calculateDistrictRisk,
  getRiskColor,
  getRiskBorderColor
} from "../data/districts";

// Mapbox style URL
const DARK_STYLE_URL = StyleURL.Light;

export default function HeatmapScreen() {
  const mapRef = useRef(null);
  const cameraRef = useRef(null);
  const [mapReady, setMapReady] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(11); // Zoom to show districts
  const [legendOpen, setLegendOpen] = useState(false);
  const [districts, setDistricts] = useState([]);
  const { reports } = useReports();
  const legendAnimation = useRef(new Animated.Value(0)).current;

  // Load council districts on mount
  useEffect(() => {
    const loadDistricts = () => {
      try {
        const districtsData = require('../data/bham_council_districts_6_9.json');
        
        if (districtsData && districtsData.features && districtsData.features.length > 0) {
          const loaded = loadCouncilDistricts(districtsData);
          if (loaded && loaded.length > 0) {
            setDistricts(loaded);
            console.log('✅ Loaded council districts:', loaded.length, 'districts');
            console.log('   Districts:', loaded.map(d => d.name).join(', '));
          }
        }
      } catch (error) {
        console.log('❌ Council districts not found');
        console.log('   To fix: Run "npm run fetch-council-districts" to download districts');
        console.log('   Error:', error.message);
        Alert.alert(
          "Districts Not Found",
          "Council districts data is required. Please run 'npm run fetch-council-districts' to download the boundaries."
        );
      }
    };
    
    loadDistricts();
  }, []);

  // Filter reports with valid coordinates
  const reportsWithLocation = reports.filter(
    (r) => r.latitude && r.longitude && !isNaN(r.latitude) && !isNaN(r.longitude)
  );

  // Calculate risk levels for districts based on reports
  const districtsWithRisk = useMemo(() => {
    return districts.map((district) => ({
      ...district,
      riskLevel: calculateDistrictRisk(reportsWithLocation, district),
    }));
  }, [reportsWithLocation, districts]);

  // Animate legend open/close
  useEffect(() => {
    Animated.timing(legendAnimation, {
      toValue: legendOpen ? 1 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [legendOpen]);

  // Ensure token is set when component mounts
  useEffect(() => {
    try {
      setAccessToken(MAPBOX_ACCESS_TOKEN);
    } catch (error) {
      Alert.alert("Mapbox Error", "Failed to initialize map. Please check your token.");
    }
  }, []);

  const centerMap = () => {
    cameraRef.current?.setCamera({
      centerCoordinate: [-86.8800, 33.5100], // Birmingham center
      zoomLevel: 11, // Zoom level to show all districts
      animationDuration: 1000,
    });
    setZoomLevel(11);
  };

  const zoomIn = () => {
    const newZoom = Math.min(zoomLevel + 1, 20);
    setZoomLevel(newZoom);
    cameraRef.current?.setCamera({
      zoomLevel: newZoom,
      animationDuration: 300,
    });
  };

  const zoomOut = () => {
    const newZoom = Math.max(zoomLevel - 1, 0);
    setZoomLevel(newZoom);
    cameraRef.current?.setCamera({
      zoomLevel: newZoom,
      animationDuration: 300,
    });
  };

  return (
    <Screen>
      <GradientHeader 
        title="Safety Heatmap" 
        subtitle={`Birmingham Districts 6-9 • ${reportsWithLocation.length} report${reportsWithLocation.length !== 1 ? 's' : ''} • ${districtsWithRisk.length} district${districtsWithRisk.length !== 1 ? 's' : ''}`} 
      />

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
          onDidFailLoadingMap={(error) => {
            const errorMsg = error?.message || JSON.stringify(error);
            Alert.alert("Map Error", `Failed to load map: ${errorMsg}`);
          }}
          onDidFinishLoadingMap={() => {
            setMapReady(true);
          }}
          onDidFailLoadingStyle={(error) => {
            const errorMsg = error?.message || JSON.stringify(error);
            Alert.alert("Style Error", `Failed to load map style: ${errorMsg}`);
          }}
        >
          <Camera
            ref={cameraRef}
            zoomLevel={zoomLevel}
            centerCoordinate={[-86.8800, 33.5100]} // Birmingham center
            animationDuration={0} // No animation on initial load
          />
          
          {/* Display council districts with risk-based coloring */}
          {districtsWithRisk.map((district) => {
            // Create GeoJSON polygon for this district
            const geoJson = {
              type: "Feature",
              geometry: {
                type: "Polygon",
                coordinates: [district.coordinates],
              },
              properties: {
                id: district.id,
                districtNumber: district.districtNumber,
                name: district.name,
                riskLevel: district.riskLevel,
              },
            };

            return (
              <ShapeSource key={district.id} id={`district-${district.id}`} shape={geoJson}>
                <FillLayer
                  id={`fill-${district.id}`}
                  style={{
                    fillColor: getRiskColor(district.riskLevel, 0.25),
                    fillOpacity: 0.6,
                  }}
                />
                <LineLayer
                  id={`line-${district.id}`}
                  style={{
                    lineColor: getRiskBorderColor(district.riskLevel),
                    lineWidth: 3,
                    lineOpacity: 0.8,
                  }}
                />
              </ShapeSource>
            );
          })}
          
          {/* Display report locations as points */}
          {reportsWithLocation.map((report) => (
            <PointAnnotation
              key={report.id}
              id={report.id}
              coordinate={[report.longitude, report.latitude]}
            >
              <View style={styles.markerContainer}>
                <View style={[
                  styles.marker,
                  { backgroundColor: getMarkerColor(report.severity) }
                ]}>
                  <Ionicons 
                    name={getMarkerIcon(report.category)} 
                    size={16} 
                    color={colors.text} 
                  />
                </View>
              </View>
            </PointAnnotation>
          ))}
        </MapView>

        {/* Zoom Controls */}
        <View style={styles.zoomControls}>
          <Pressable style={styles.zoomButton} onPress={zoomIn}>
            <Ionicons name="add" size={24} color={colors.text} />
          </Pressable>
          <View style={styles.zoomDivider} />
          <Pressable style={styles.zoomButton} onPress={zoomOut}>
            <Ionicons name="remove" size={24} color={colors.text} />
          </Pressable>
        </View>

        {/* Center Map Button */}
        <Pressable style={styles.centerButton} onPress={centerMap}>
          <Ionicons name="locate" size={24} color={colors.text} />
        </Pressable>

        {/* Legend Toggle Button */}
        <Pressable 
          style={styles.legendToggleButton} 
          onPress={() => setLegendOpen(!legendOpen)}
        >
          <Ionicons 
            name={legendOpen ? "close" : "information-circle"} 
            size={24} 
            color={colors.text} 
          />
        </Pressable>

        {/* Expandable Legend */}
        <Animated.View 
          style={[
            styles.legendContainer,
            {
              opacity: legendAnimation,
              transform: [{
                translateY: legendAnimation.interpolate({
                  inputRange: [0, 1],
                  outputRange: [200, 0],
                }),
              }],
            },
          ]}
          pointerEvents={legendOpen ? "auto" : "none"}
        >
          <View style={styles.legendCard}>
            <Text style={styles.legendTitle}>Map Legend</Text>
            
            {/* District Risk Levels */}
            <Text style={styles.legendSectionTitle}>District Risk</Text>
            <View style={styles.legendSection}>
              <View style={styles.legendItem}>
                <View style={[styles.legendMarker, { backgroundColor: getRiskColor("high", 0.6) }]}>
                  <View style={styles.legendMarkerInner} />
                </View>
                <Text style={styles.legendText}>High Risk Area</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendMarker, { backgroundColor: getRiskColor("medium", 0.6) }]}>
                  <View style={styles.legendMarkerInner} />
                </View>
                <Text style={styles.legendText}>Medium Risk Area</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendMarker, { backgroundColor: getRiskColor("low", 0.6) }]}>
                  <View style={styles.legendMarkerInner} />
                </View>
                <Text style={styles.legendText}>Low Risk Area</Text>
              </View>
            </View>

            {/* Report Severity Colors */}
            <Text style={[styles.legendSectionTitle, { marginTop: spacing.md }]}>Report Severity</Text>
            <View style={styles.legendSection}>
              <View style={styles.legendItem}>
                <View style={[styles.legendMarker, { backgroundColor: "rgba(255,92,122,0.9)" }]}>
                  <View style={styles.legendMarkerInner} />
                </View>
                <Text style={styles.legendText}>High</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendMarker, { backgroundColor: "rgba(255,159,67,0.9)" }]}>
                  <View style={styles.legendMarkerInner} />
                </View>
                <Text style={styles.legendText}>Medium</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendMarker, { backgroundColor: "rgba(83,226,166,0.9)" }]}>
                  <View style={styles.legendMarkerInner} />
                </View>
                <Text style={styles.legendText}>Low</Text>
              </View>
            </View>

            {/* Category Icons */}
            <Text style={[styles.legendSectionTitle, { marginTop: spacing.md }]}>Categories</Text>
            <View style={styles.legendSection}>
              {categories.map((cat) => (
                <View key={cat.key} style={styles.legendItem}>
                  <View style={[styles.legendMarker, { backgroundColor: "rgba(106,228,255,0.9)" }]}>
                    <Ionicons 
                      name={getMarkerIcon(cat.key)} 
                      size={14} 
                      color={colors.text} 
                    />
                  </View>
                  <Text style={styles.legendText}>{cat.label}</Text>
                </View>
              ))}
            </View>

          </View>
        </Animated.View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  legendContainer: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
    bottom: 100, // Account for bottom navigation bar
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
    fontSize: 16,
    marginBottom: spacing.md,
  },
  legendSectionTitle: {
    color: colors.primary,
    fontWeight: "800",
    fontSize: 13,
    marginBottom: spacing.sm,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  legendSection: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    minWidth: 120,
  },
  legendMarker: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.8)",
    alignItems: "center",
    justifyContent: "center",
  },
  legendMarkerInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.text,
  },
  legendText: {
    color: colors.text,
    fontWeight: "700",
    fontSize: 12,
  },
  legendToggleButton: {
    position: "absolute",
    bottom: 100, // Position above bottom navigation
    left: spacing.lg,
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
    zIndex: 10,
  },
  zoomControls: {
    position: "absolute",
    top: spacing.lg,
    right: spacing.lg,
    width: 48,
    backgroundColor: "rgba(7,21,34,0.90)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    borderRadius: 24,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  centerButton: {
    position: "absolute",
    top: spacing.lg + 97 + 8, // Position below zoom controls (48px + 1px divider + 48px = 97px) + 8px gap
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
  zoomButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  zoomDivider: {
    width: "100%",
    height: 1,
    backgroundColor: "rgba(255,255,255,0.15)",
  },
  markerContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  marker: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.8)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 5,
  },
});

// Helper functions for marker styling
function getMarkerColor(severity) {
  switch (severity) {
    case "high":
      return "rgba(255,92,122,0.9)";
    case "medium":
      return "rgba(255,159,67,0.9)";
    case "low":
      return "rgba(83,226,166,0.9)";
    default:
      return "rgba(106,228,255,0.9)";
  }
}

function getMarkerIcon(category) {
  switch (category) {
    case "suspicious":
      return "eye";
    case "vandalism":
      return "construct";
    case "noise":
      return "volume-high";
    case "traffic":
      return "car";
    default:
      return "alert-circle";
  }
}
