import React, { createContext, useContext, useMemo, useState, useEffect } from "react";
import { ReportRepository } from "../database/supabase/ReportRepository";
import { LocationRepository } from "../database/supabase/LocationRepository";
import { NeighborhoodIssueRepository } from "../database/supabase/NeighborhoodIssueRepository";
import { initialReports } from "../data/mockData";

const ReportContext = createContext(null);

export function ReportProvider({ children }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load reports from database on mount
  useEffect(() => {
    loadReports();
  }, []);

  // Convert database format (snake_case) to app format (camelCase)
  const convertDbReportToAppReport = (dbReport) => {
    return {
      id: dbReport.id,
      type: dbReport.type,
      title: dbReport.title,
      description: dbReport.description,
      category: dbReport.category,
      severity: dbReport.severity,
      locationName: dbReport.location_name || dbReport.locationName,
      latitude: dbReport.latitude,
      longitude: dbReport.longitude,
      isAnonymous: dbReport.is_anonymous !== undefined ? dbReport.is_anonymous : dbReport.isAnonymous,
      // Convert ISO string to timestamp for createdAt
      createdAt: dbReport.created_at 
        ? (typeof dbReport.created_at === 'string' 
            ? new Date(dbReport.created_at).getTime() 
            : dbReport.created_at)
        : (dbReport.createdAt || Date.now()),
      // Include other fields that might be useful
      status: dbReport.status,
      userId: dbReport.user_id || dbReport.userId,
      locationId: dbReport.location_id || dbReport.locationId,
      // Preserve AI analysis if present (for in-memory reports)
      aiAnalysis: dbReport.aiAnalysis,
    };
  };

  const loadReports = async () => {
    try {
      console.log("📥 Loading reports from database...");
      console.log("⏱️  Starting query (timeout: 30 seconds)...");
      
      // Add timeout to prevent hanging (increased to 30 seconds for slower connections)
      const reportsPromise = ReportRepository.getAll();
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error("Reports query timeout after 30 seconds")), 30000)
      );
      
      const startTime = Date.now();
      const dbReports = await Promise.race([reportsPromise, timeoutPromise]);
      const duration = Date.now() - startTime;
      
      console.log(`✅ Loaded ${dbReports.length} reports from database (took ${duration}ms)`);
      console.log(`📊 Report IDs:`, dbReports.map(r => r.id).join(', '));
      
      if (dbReports.length === 0) {
        console.log("⚠️ No reports found in database. Database should be seeded with 09_seed_data.sql");
        // Only initialize with mock data if truly empty (for development)
        // In production, database should be pre-seeded
        console.log("📝 Initializing with mock data as fallback...");
        for (const report of initialReports) {
          await addReport(report, false);
        }
        await loadReports();
      } else {
        console.log(`📦 Setting ${dbReports.length} reports from database`);
        // Transform database reports to app format (snake_case -> camelCase)
        const transformedReports = dbReports.map(convertDbReportToAppReport);
        console.log(`✅ Transformed ${transformedReports.length} reports for app display`);
        setReports(transformedReports);
      }
    } catch (error) {
      console.error("❌ Error loading reports:", error.message);
      // Fallback to in-memory if database fails or times out
      console.log("🔄 Using in-memory fallback data (NOT from database)");
      console.log(`📦 Setting ${initialReports.length} fallback reports`);
      setReports(initialReports);
    } finally {
      setLoading(false);
    }
  };

  const addReport = async (newReport, updateState = true) => {
    try {
      // Create or find location (REQUIRES latitude and longitude)
      let locationId = null;
      if (newReport.latitude && newReport.longitude) {
        // Ensure we have valid coordinates
        const latitude = typeof newReport.latitude === 'number' ? newReport.latitude : parseFloat(newReport.latitude);
        const longitude = typeof newReport.longitude === 'number' ? newReport.longitude : parseFloat(newReport.longitude);
        
        if (!isNaN(latitude) && !isNaN(longitude)) {
          const location = await LocationRepository.createOrUpdate({
            name: newReport.locationName || "Unknown Location",
            latitude: latitude,
            longitude: longitude,
            city: "Birmingham",
            state: "AL",
          });
          locationId = location.id;
          await LocationRepository.incrementReportCount(locationId);
        } else {
          console.warn("⚠️ Invalid coordinates provided, skipping location creation");
        }
      } else {
        console.warn("⚠️ No coordinates provided, skipping location creation");
      }

      // Create report in database
      const createdDbReport = await ReportRepository.create({
        ...newReport,
        locationId,
        locationName: newReport.locationName,
        latitude: newReport.latitude,
        longitude: newReport.longitude,
      });

      // Transform to app format
      const createdReport = convertDbReportToAppReport(createdDbReport);

      // Track neighborhood issue for AI categorization
      if (newReport.locationName) {
        const neighborhood = extractNeighborhood(newReport.locationName);
        if (neighborhood) {
          await NeighborhoodIssueRepository.createOrUpdate({
            neighborhood,
            category: newReport.category,
            issueType: newReport.type,
            severity: newReport.severity,
            description: newReport.description.substring(0, 200), // First 200 chars
          });
        }
      }

      if (updateState) {
        setReports((prev) => [createdReport, ...prev]);
      }

      return createdReport;
    } catch (error) {
      console.error("Error adding report:", error);
      // Fallback to in-memory
      if (updateState) {
        setReports((prev) => [{ ...newReport }, ...prev]);
      }
      throw error;
    }
  };

  const extractNeighborhood = (locationName) => {
    // Simple extraction - can be enhanced
    if (locationName.includes("Oak Street")) return "Oak Street Neighborhood";
    if (locationName.includes("Park Avenue")) return "Park Avenue Area";
    if (locationName.includes("Community Center")) return "Community Center Area";
    return "Birmingham, AL";
  };

  const value = useMemo(
    () => ({
      reports,
      addReport,
      loadReports,
      loading,
    }),
    [reports, loading]
  );

  return <ReportContext.Provider value={value}>{children}</ReportContext.Provider>;
}

export function useReports() {
  const ctx = useContext(ReportContext);
  if (!ctx) throw new Error("useReports must be used inside ReportProvider");
  return ctx;
}

