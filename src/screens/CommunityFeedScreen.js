import React, { useMemo, useState, useEffect, useRef } from "react";
import { View, Text, StyleSheet, FlatList, Modal, TextInput, Pressable, ActivityIndicator, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Screen from "../components/Screen";
import GradientHeader from "../components/GradientHeader";
import Chip from "../components/Chip";
import PrimaryButton from "../components/PrimaryButton";
import ReportCard from "../components/ReportCard";
import Card from "../components/Card";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";
import { categories, severityLevels } from "../data/mockData";
import { useReports } from "../store/ReportStore";
import { useUser } from "../store/UserStore";
import { LocationService } from "../services/LocationService";

// Default Birmingham coordinates if location unavailable
const DEFAULT_LATITUDE = 33.5207;
const DEFAULT_LONGITUDE = -86.8025;
const DEFAULT_LOCATION_NAME = "Birmingham, AL";

export default function CommunityFeedScreen({ navigation }) {
  const { reports, addReport } = useReports();
  const { currentUser } = useUser();
  const isMunicipal = currentUser?.type === "municipal";
  const [activeCategory, setActiveCategory] = useState("all");

  // create post modal
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [anon, setAnon] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("other");
  const [selectedSeverity, setSelectedSeverity] = useState("low");
  const [location, setLocation] = useState(null);
  const [locationSearch, setLocationSearch] = useState("");
  const [locationLoading, setLocationLoading] = useState(false);
  const [searchingLocation, setSearchingLocation] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debounceTimerRef = useRef(null);

  // Reset when modal closes
  useEffect(() => {
    if (!open) {
      setTitle("");
      setDesc("");
      setAnon(true);
      setSelectedCategory("other");
      setSelectedSeverity("low");
      setLocation(null);
      setLocationSearch("");
      setLocationError("");
      setSuggestions([]);
      setShowSuggestions(false);
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    }
  }, [open]);

  const filtered = useMemo(() => {
    if (activeCategory === "all") return reports;
    return reports.filter((r) => r.category === activeCategory);
  }, [reports, activeCategory]);

  const getCurrentLocation = async () => {
    setLocationLoading(true);
    setLocationError("");
    try {
      const result = await LocationService.getCurrentLocation();
      setLocation(result);
      setLocationSearch(result.name);
    } catch (error) {
      console.error("Error getting current location:", error);
      setLocationError("Failed to get current location");
    } finally {
      setLocationLoading(false);
    }
  };

  // Debounced autocomplete search
  useEffect(() => {
    if (!open) return;

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (locationSearch.trim().length >= 2) {
      debounceTimerRef.current = setTimeout(async () => {
        setSearchingLocation(true);
        try {
          const results = await LocationService.getAutocompleteSuggestions(locationSearch);
          console.log("📍 Autocomplete results:", results.length, "suggestions");
          setSuggestions(results);
          setShowSuggestions(results.length > 0);
        } catch (error) {
          console.error("Error getting suggestions:", error);
          setSuggestions([]);
          setShowSuggestions(false);
        } finally {
          setSearchingLocation(false);
        }
      }, 300); // 300ms debounce for faster response
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [locationSearch, open]);

  const handleSelectSuggestion = (suggestion) => {
    setLocation(suggestion);
    setLocationSearch(suggestion.name);
    setShowSuggestions(false);
    setSuggestions([]);
    setLocationError("");
  };

  const handleLocationSearch = async () => {
    if (!locationSearch.trim()) {
      setLocationError("Please enter a location");
      return;
    }

    setSearchingLocation(true);
    setLocationError("");
    setShowSuggestions(false);
    
    try {
      const result = await LocationService.searchLocation(locationSearch);
      
      if (result) {
        setLocation(result);
        setLocationSearch(result.name);
        setLocationError("");
      } else {
        setLocationError("Location not found. Please try a different address or use current location.");
      }
    } catch (error) {
      console.error("Error searching location:", error);
      setLocationError("Failed to search location. Please try again.");
    } finally {
      setSearchingLocation(false);
    }
  };

  const submitPost = () => {
    // Validate location before submitting
    const locationValidation = LocationService.validateLocation(location);
    if (!locationValidation.valid) {
      Alert.alert("Invalid Location", locationValidation.error || "Please provide a valid location.");
      return;
    }

    const id = `p_${Date.now()}`;
    addReport({
      id,
      type: "update",
      title: title.trim() || "Community Update",
      description: desc.trim() || "Update shared with the community.",
      category: selectedCategory,
      severity: selectedSeverity,
      locationName: location.name,
      latitude: location.latitude,
      longitude: location.longitude,
      createdAt: Date.now(),
      isAnonymous: anon,
    });
    setOpen(false);
  };

  return (
    <Screen>
      <GradientHeader
        title="Community Feed"
        subtitle="Connect with your neighborhood — concerns + updates."
        right={
          <Pressable onPress={() => navigation.navigate("ReportIncident")}>
            <Text style={{ color: colors.text, fontWeight: "800" }}>Report</Text>
          </Pressable>
        }
      />

      <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md }}>
        <View style={styles.chipsRow}>
          <Chip label="All" selected={activeCategory === "all"} onPress={() => setActiveCategory("all")} />
          {categories.map((c) => (
            <Chip
              key={c.key}
              label={c.label}
              selected={activeCategory === c.key}
              onPress={() => setActiveCategory(c.key)}
            />
          ))}
        </View>

        <PrimaryButton
          label="Post Community Update"
          variant="primary"
          onPress={() => setOpen(true)}
          style={{ marginTop: spacing.md }}
        />
      </View>

      <FlatList
        contentContainerStyle={{ padding: spacing.lg, paddingTop: spacing.md, paddingBottom: 40 }}
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ReportCard report={item} isMunicipal={isMunicipal} />}
        ListEmptyComponent={
          <Text style={{ color: colors.muted, padding: spacing.lg }}>
            No posts yet for this category.
          </Text>
        }
      />

      <Modal visible={open} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>New Community Update</Text>

            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Title (optional)"
              placeholderTextColor="rgba(234,242,255,0.45)"
              style={styles.modalInput}
            />
            <TextInput
              value={desc}
              onChangeText={setDesc}
              placeholder="What's happening in your neighborhood?"
              placeholderTextColor="rgba(234,242,255,0.45)"
              style={[styles.modalInput, { minHeight: 110, textAlignVertical: "top" }]}
              multiline
            />

            <Card style={{ marginTop: spacing.md }}>
              <Text style={{ color: colors.text, fontWeight: "800", marginBottom: spacing.sm }}>
                Category
              </Text>
              <View style={styles.rowWrap}>
                {categories.map((c) => (
                  <Pressable
                    key={c.key}
                    onPress={() => setSelectedCategory(c.key)}
                    style={[
                      styles.pill,
                      selectedCategory === c.key && {
                        borderColor: "rgba(106,228,255,0.55)",
                        backgroundColor: "rgba(106,228,255,0.16)",
                      },
                    ]}
                  >
                    <Text style={styles.pillText}>{c.label}</Text>
                  </Pressable>
                ))}
              </View>
            </Card>

            <Card style={{ marginTop: spacing.md }}>
              <Text style={{ color: colors.text, fontWeight: "800", marginBottom: spacing.sm }}>
                Severity
              </Text>
              <View style={styles.rowWrap}>
                {severityLevels.map((s) => (
                  <Pressable
                    key={s.key}
                    onPress={() => setSelectedSeverity(s.key)}
                    style={[
                      styles.pill,
                      selectedSeverity === s.key && {
                        borderColor: "rgba(255,159,67,0.60)",
                        backgroundColor: "rgba(255,159,67,0.16)",
                      },
                    ]}
                  >
                    <Text style={styles.pillText}>{s.label}</Text>
                  </Pressable>
                ))}
              </View>
            </Card>

            <Card style={{ marginTop: spacing.md }}>
              <Text style={{ color: colors.text, fontWeight: "800", marginBottom: spacing.sm }}>
                Location
              </Text>
              
              <View style={styles.locationSearchRow}>
                <View style={styles.inputContainer}>
                  <TextInput
                    placeholder="Search for address or location..."
                    placeholderTextColor="rgba(234,242,255,0.40)"
                    value={locationSearch}
                    onChangeText={(text) => {
                      setLocationSearch(text);
                      setLocationError("");
                      setShowSuggestions(true);
                    }}
                    onFocus={() => {
                      if (suggestions.length > 0) {
                        setShowSuggestions(true);
                      }
                    }}
                    onBlur={() => {
                      // Delay hiding suggestions to allow selection
                      setTimeout(() => setShowSuggestions(false), 200);
                    }}
                    style={styles.locationInput}
                    onSubmitEditing={handleLocationSearch}
                  />
                  {showSuggestions && suggestions.length > 0 && (
                    <View style={styles.suggestionsContainer} pointerEvents="box-none">
                      {suggestions.map((suggestion, index) => (
                        <Pressable
                          key={`${suggestion.latitude}-${suggestion.longitude}-${index}`}
                          style={styles.suggestionItem}
                          onPress={() => handleSelectSuggestion(suggestion)}
                        >
                          <Ionicons name="location" size={16} color={colors.primary} />
                          <Text style={styles.suggestionText} numberOfLines={2}>
                            {suggestion.name}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  )}
                </View>
                <Pressable
                  onPress={handleLocationSearch}
                  style={[styles.searchButton, searchingLocation && styles.searchButtonDisabled]}
                  disabled={searchingLocation || !locationSearch.trim()}
                >
                  {searchingLocation ? (
                    <ActivityIndicator size="small" color={colors.primary} />
                  ) : (
                    <Ionicons name="search" size={20} color={colors.primary} />
                  )}
                </Pressable>
              </View>

              {locationError ? (
                <Text style={styles.errorText}>{locationError}</Text>
              ) : null}

              {location && location.name && (
                <View style={styles.locationInfo}>
                  <Text style={{ color: colors.text, fontWeight: "700", fontSize: 13 }}>
                    📍 {location.name}
                  </Text>
                  <Text style={{ color: colors.muted, marginTop: 4, fontSize: 11 }}>
                    {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
                  </Text>
                </View>
              )}

              <Pressable 
                style={[styles.locationButton, locationLoading && styles.locationButtonDisabled]}
                onPress={getCurrentLocation}
                disabled={locationLoading}
              >
                {locationLoading ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <Ionicons name="locate" size={16} color={colors.primary} />
                )}
                <Text style={styles.locationButtonText}>
                  {locationLoading ? "Getting location..." : "Use Current Location"}
                </Text>
              </Pressable>
            </Card>

            <Card style={{ marginTop: spacing.md }}>
              <Text style={{ color: colors.text, fontWeight: "800" }}>
                Post anonymously: <Text style={{ color: colors.muted }}>{anon ? "Yes" : "No"}</Text>
              </Text>
              <View style={{ flexDirection: "row", gap: spacing.md, marginTop: spacing.md }}>
                <PrimaryButton
                  label="Anonymous"
                  variant={anon ? "accent" : "neutral"}
                  onPress={() => setAnon(true)}
                  style={{ flex: 1 }}
                />
                <PrimaryButton
                  label="Not anonymous"
                  variant={!anon ? "accent" : "neutral"}
                  onPress={() => setAnon(false)}
                  style={{ flex: 1 }}
                />
              </View>
            </Card>

            <View style={{ flexDirection: "row", gap: spacing.md, marginTop: spacing.lg }}>
              <PrimaryButton label="Cancel" variant="neutral" onPress={() => setOpen(false)} style={{ flex: 1 }} />
              <PrimaryButton label="Post" variant="accent" onPress={submitPost} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.55)", justifyContent: "flex-end" },
  modalSheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: spacing.lg,
    borderTopWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
  },
  modalTitle: { color: colors.text, fontSize: 18, fontWeight: "900" },
  modalInput: {
    marginTop: spacing.md,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    color: colors.text,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  locationSearchRow: {
    flexDirection: "row",
    gap: spacing.sm,
    alignItems: "flex-start",
    marginBottom: spacing.sm,
  },
  inputContainer: {
    flex: 1,
    position: "relative",
    zIndex: 10,
  },
  locationInput: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    paddingHorizontal: spacing.md,
    color: colors.text,
    backgroundColor: "rgba(255,255,255,0.06)",
    fontSize: 14,
  },
  suggestionsContainer: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    marginTop: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
    maxHeight: 200,
    overflow: "hidden",
    zIndex: 1000,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
  },
  suggestionItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.05)",
  },
  suggestionText: {
    color: colors.text,
    fontSize: 14,
    flex: 1,
  },
  searchButton: {
    padding: spacing.sm,
    borderRadius: 8,
    backgroundColor: "rgba(106,228,255,0.15)",
    borderWidth: 1,
    borderColor: "rgba(106,228,255,0.3)",
    justifyContent: "center",
    alignItems: "center",
    minWidth: 44,
    minHeight: 44,
  },
  searchButtonDisabled: {
    opacity: 0.6,
  },
  locationInfo: {
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.1)",
  },
  locationButton: {
    marginTop: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: 8,
    backgroundColor: "rgba(106,228,255,0.15)",
    borderWidth: 1,
    borderColor: "rgba(106,228,255,0.3)",
  },
  locationButtonDisabled: {
    opacity: 0.6,
  },
  locationButtonText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "700",
  },
  errorText: {
    color: colors.error,
    fontSize: 11,
    marginTop: spacing.xs,
    marginBottom: spacing.xs,
    fontStyle: "italic",
  },
  rowWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: spacing.sm,
  },
  pill: {
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.16)",
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  pillText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: "700",
  },
});

