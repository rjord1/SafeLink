export const categories = [
  { key: "suspicious", label: "Suspicious Activity" },
  { key: "vandalism", label: "Vandalism" },
  { key: "noise", label: "Noise Complaints" },
  { key: "traffic", label: "Traffic / Safety" },
  { key: "other", label: "Other" },
];

export const severityLevels = [
  { key: "low", label: "Low" },
  { key: "medium", label: "Medium" },
  { key: "high", label: "High" },
];

export const initialReports = [
  {
    id: "r1",
    type: "concern",
    title: "Suspicious vehicle on Oak Street",
    description: "A van has been parked here for 2 days. No plate visible.",
    category: "suspicious",
    severity: "medium",
    locationName: "Oak Street Area",
    createdAt: Date.now() - 1000 * 60 * 35,
    isAnonymous: true,
  },
  {
    id: "r2",
    type: "update",
    title: "Street light out near Park Avenue",
    description: "The street light at the corner has been out for a week.",
    category: "traffic",
    severity: "low",
    locationName: "Park Avenue",
    createdAt: Date.now() - 1000 * 60 * 60 * 4,
    isAnonymous: false,
  },
  {
    id: "r3",
    type: "concern",
    title: "Possible vandalism reported",
    description: "Graffiti appeared overnight near the community center.",
    category: "vandalism",
    severity: "medium",
    locationName: "Community Center",
    createdAt: Date.now() - 1000 * 60 * 60 * 10,
    isAnonymous: true,
  },
];

export const heatPoints = [
  // Bessemer-ish mock coordinates
  { id: "p1", lat: 33.401, lng: -86.954, level: "low" },
  { id: "p2", lat: 33.395, lng: -86.964, level: "medium" },
  { id: "p3", lat: 33.407, lng: -86.968, level: "high" },
  { id: "p4", lat: 33.392, lng: -86.947, level: "medium" },
  { id: "p5", lat: 33.412, lng: -86.952, level: "low" },
  { id: "p6", lat: 33.398, lng: -86.943, level: "high" },
];

