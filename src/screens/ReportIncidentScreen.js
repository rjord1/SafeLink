import React, { useMemo, useState, useEffect, useRef } from "react";
import { View, Text, StyleSheet, TextInput, Switch, Pressable, ScrollView, Alert, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Screen from "../components/Screen";
import GradientHeader from "../components/GradientHeader";
import Card from "../components/Card";
import PrimaryButton from "../components/PrimaryButton";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";
import { categories, severityLevels } from "../data/mockData";
import { useReports } from "../store/ReportStore";
import { AITestService } from "../services/AITestService";
import { LocationService } from "../services/LocationService";

// Default Birmingham coordinates if location unavailable
const DEFAULT_LATITUDE = 33.5207;
const DEFAULT_LONGITUDE = -86.8025;
const DEFAULT_LOCATION_NAME = "Birmingham, AL";

export default function ReportIncidentScreen({ navigation }) {
  const { addReport } = useReports();

  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("suspicious");
  const [severity, setSeverity] = useState("medium");
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [location, setLocation] = useState(null);
  const [locationSearch, setLocationSearch] = useState("");
  const [locationLoading, setLocationLoading] = useState(false);
  const [searchingLocation, setSearchingLocation] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debounceTimerRef = useRef(null);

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
  }, [locationSearch]);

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

  const canSubmit = description.trim().length >= 10 && LocationService.validateLocation(location).valid;

  const submit = async () => {
    // Validate location before submitting
    const locationValidation = LocationService.validateLocation(location);
    if (!locationValidation.valid) {
      Alert.alert("Invalid Location", locationValidation.error || "Please provide a valid location.");
      return;
    }

    const id = `r_${Date.now()}`;
    const title = `${categories.find((c) => c.key === category)?.label || "Community Report"}`;

    const newReport = {
      id,
      type: "concern",
      title,
      description: description.trim(),
      category,
      severity,
      locationName: location.name,
      latitude: location.latitude,
      longitude: location.longitude,
      createdAt: Date.now(),
      isAnonymous,
    };

    // Trigger AI analysis FIRST to get AI-suggested category
    let aiAnalysis = null;
    let finalCategory = category; // Default to user-selected
    
    try {
      console.log("🤖 Triggering AI analysis for categorization...");
      aiAnalysis = await AITestService.testAIAnalysis(newReport);
      console.log("✅ AI Analysis Result:", aiAnalysis);
      
      // Use AI-suggested category (always use it, even if same as user selection, to show AI badge)
      if (aiAnalysis.aiSuggestedCategory) {
        console.log(`🔄 AI suggests category: ${aiAnalysis.aiSuggestedCategory} (user selected: ${category})`);
        finalCategory = aiAnalysis.aiSuggestedCategory;
        newReport.category = finalCategory; // Update report with AI category
      }
      
      // Show AI results in alert for demo
      Alert.alert(
        "AI Analysis Complete",
        `AI Category: ${aiAnalysis.aiSuggestedCategory.toUpperCase()}\n` +
        `Summary: ${aiAnalysis.summary}\n\n` +
        `Recommended Response: ${aiAnalysis.responseType}\n` +
        `Reasoning: ${aiAnalysis.responseReasoning}\n\n` +
        `Escalation Risk: ${aiAnalysis.escalationRisk}\n` +
        `Confidence: ${Math.round(aiAnalysis.confidence * 100)}%`,
        [{ text: "OK" }]
      );
    } catch (error) {
      console.error("AI analysis error (non-blocking):", error);
      // If AI completely fails, try fallback categorization
      try {
        console.log("🔄 Attempting fallback keyword-based categorization...");
        aiAnalysis = AITestService.getFallbackAnalysis(newReport);
        if (aiAnalysis.aiSuggestedCategory) {
          finalCategory = aiAnalysis.aiSuggestedCategory;
          newReport.category = finalCategory;
          console.log(`✅ Fallback category: ${finalCategory}`);
        }
      } catch (fallbackError) {
        console.error("Fallback categorization also failed:", fallbackError);
        // Continue with user-selected category
      }
    }

    // Add report with AI-determined category (or user-selected if AI failed)
    newReport.aiAnalysis = aiAnalysis; // Store AI analysis for future reference
    addReport(newReport);

    navigation.navigate("Tabs", { screen: "Feed" });
  };

  return (
    <Screen>
      <GradientHeader
        title="Report Safety Concern"
        subtitle="Step 1 of 1 • Your identity can stay private."
        right={
          <Pressable onPress={() => navigation.goBack()}>
            <Text style={{ color: colors.text, fontWeight: "800" }}>Close</Text>
          </Pressable>
        }
      />

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        <Card>
          <Text style={styles.label}>Description</Text>
          <TextInput
            placeholder="Describe what happened..."
            placeholderTextColor="rgba(234,242,255,0.40)"
            value={description}
            onChangeText={setDescription}
            multiline
            style={styles.inputMultiline}
          />

          <Text style={[styles.label, { marginTop: spacing.md }]}>Category</Text>
          <View style={styles.rowWrap}>
            {categories.map((c) => (
              <Pressable
                key={c.key}
                onPress={() => setCategory(c.key)}
                style={[
                  styles.pill,
                  category === c.key && { borderColor: "rgba(106,228,255,0.55)", backgroundColor: "rgba(106,228,255,0.16)" },
                ]}
              >
                <Text style={styles.pillText}>{c.label}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.label, { marginTop: spacing.md }]}>Severity</Text>
          <View style={styles.rowWrap}>
            {severityLevels.map((s) => (
              <Pressable
                key={s.key}
                onPress={() => setSeverity(s.key)}
                style={[
                  styles.pill,
                  severity === s.key && { borderColor: "rgba(255,159,67,0.60)", backgroundColor: "rgba(255,159,67,0.16)" },
                ]}
              >
                <Text style={styles.pillText}>{s.label}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.label, { marginTop: spacing.md }]}>Photo (Optional)</Text>
          <View style={styles.photoBox}>
            <Text style={{ color: colors.muted }}>Add Photo (placeholder)</Text>
          </View>

          <Text style={[styles.label, { marginTop: spacing.md }]}>Location</Text>
          <View style={styles.locationBox}>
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
          </View>

          <View style={[styles.toggleRow, { marginTop: spacing.md }]}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontWeight: "800" }}>Report anonymously</Text>
              <Text style={{ color: colors.muted, marginTop: 4, fontSize: 12 }}>
                Your identity will not be shared.
              </Text>
            </View>
            <Switch value={isAnonymous} onValueChange={setIsAnonymous} />
          </View>

          <Text style={styles.helper}>
            SafeLink can later use AI to summarize and categorize reports for community alerts and municipal review.
          </Text>

          <PrimaryButton
            label={canSubmit ? "Submit Report" : "Add more details to submit"}
            variant="accent"
            onPress={submit}
            style={{ marginTop: spacing.md, opacity: canSubmit ? 1 : 0.55 }}
          />
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.text, fontWeight: "800" },
  inputMultiline: {
    marginTop: 8,
    minHeight: 110,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    color: colors.text,
    backgroundColor: "rgba(0,0,0,0.18)",
    textAlignVertical: "top",
  },
  rowWrap: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 10 },
  pill: {
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.16)",
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  pillText: { color: colors.text, fontSize: 12, fontWeight: "700" },
  photoBox: {
    marginTop: 8,
    height: 90,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.18)",
  },
  locationBox: {
    marginTop: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    backgroundColor: "rgba(0,0,0,0.18)",
  },
  locationSearchRow: {
    flexDirection: "row",
    gap: spacing.sm,
    alignItems: "flex-start",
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
    marginTop: spacing.md,
    paddingTop: spacing.md,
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
    fontStyle: "italic",
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  helper: { color: "rgba(234,242,255,0.55)", marginTop: spacing.md, fontSize: 12, lineHeight: 16 },
});

