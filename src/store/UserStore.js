import React, { createContext, useContext, useMemo, useState, useEffect } from "react";
import { UserRepository } from "../database/supabase/UserRepository";
import { storage } from "../database/storage";

const UserContext = createContext(null);

// Default users for initial setup
export const defaultUsers = {
  consumer: {
    id: "consumer-1",
    name: "Sarah Johnson",
    email: "sarah.johnson@example.com",
    type: "consumer",
    neighborhood: "Oak Street Neighborhood",
    reportsCount: 4,
    updatesCount: 2,
    memberSince: "2024-01-15",
  },
  municipal: {
    id: "municipal-1",
    name: "Michael Chen",
    email: "michael.chen@birmingham.gov",
    type: "municipal",
    department: "Public Safety Department",
    jurisdiction: "Birmingham, AL",
    reportsReviewed: 47,
    aiReportsGenerated: 12,
    memberSince: "2023-06-01",
  },
};

export function UserProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load current user from storage on mount
  useEffect(() => {
    loadCurrentUser();
  }, []);

  const loadCurrentUser = async () => {
    try {
      console.log("🔍 Loading current user from storage...");
      const storedUser = await storage.getCurrentUser();
      if (storedUser) {
        console.log(`📋 Found stored user: ${storedUser.id}`);
        try {
          // Load full user data from database with timeout (increased to 30 seconds)
          console.log("⏱️  Starting user query (timeout: 30 seconds)...");
          const startTime = Date.now();
          const dbUserPromise = UserRepository.getById(storedUser.id);
          const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error("Database query timeout after 30 seconds")), 30000)
          );
          
          const dbUser = await Promise.race([dbUserPromise, timeoutPromise]);
          const duration = Date.now() - startTime;
          
          if (dbUser) {
            console.log(`✅ User loaded from database: ${dbUser.name} (took ${duration}ms)`);
            setCurrentUser(convertDbUserToAppUser(dbUser));
          } else {
            console.log("⚠️ User not found in database, clearing storage");
            // User not in database, clear storage
            await storage.clearCurrentUser();
          }
        } catch (dbError) {
          console.warn("⚠️ Database error loading user, using stored user:", dbError.message);
          // Use stored user as fallback if database fails or times out
          setCurrentUser(storedUser);
        }
      } else {
        console.log("ℹ️ No stored user found");
      }
    } catch (error) {
      console.error("❌ Error loading current user:", error);
    } finally {
      console.log("✅ User loading complete");
      setLoading(false);
    }
  };

  const convertDbUserToAppUser = (dbUser) => {
    return {
      id: dbUser.id,
      name: dbUser.name,
      email: dbUser.email,
      type: dbUser.type,
      neighborhood: dbUser.neighborhood,
      department: dbUser.department,
      jurisdiction: dbUser.jurisdiction,
      reportsCount: dbUser.reports_count,
      updatesCount: dbUser.updates_count,
      reportsReviewed: dbUser.reports_reviewed,
      aiReportsGenerated: dbUser.ai_reports_generated,
      memberSince: dbUser.member_since,
    };
  };

  const login = async (userType) => {
    try {
      console.log(`🔐 Attempting login as: ${userType}`);
      let user;
      
      // Check if default user exists in database
      const defaultUser = defaultUsers[userType];
      if (!defaultUser) {
        throw new Error(`Unknown user type: ${userType}`);
      }

      try {
        // Get user from database (should already exist from seed data)
        const dbUser = await UserRepository.getById(defaultUser.id);
        
        if (!dbUser) {
          console.warn(`⚠️ User not found in database: ${defaultUser.id}`);
          console.log(`📝 Creating user in database as fallback...`);
          // Create user in database if doesn't exist (fallback)
          const createdUser = await UserRepository.create(defaultUser);
          console.log(`✅ User created in database`);
          user = convertDbUserToAppUser(createdUser);
        } else {
          console.log(`✅ User found in database: ${dbUser.name}`);
          user = convertDbUserToAppUser(dbUser);
        }
      } catch (dbError) {
        console.warn("⚠️ Database error during login, using fallback:", dbError.message);
        // If database fails, use in-memory user
        user = defaultUser;
      }

      // Store in AsyncStorage and state
      console.log(`💾 Storing user in AsyncStorage...`);
      await storage.setCurrentUser(user);
      console.log(`✅ User stored in AsyncStorage`);
      
      setCurrentUser(user);
      console.log(`✅ Login successful! User: ${user.name} (${user.type})`);
      console.log(`✅ isAuthenticated should now be: true`);
    } catch (error) {
      console.error("❌ Error logging in:", error);
      // Fallback to in-memory
      const fallbackUser = defaultUsers[userType];
      if (fallbackUser) {
        console.log(`🔄 Using fallback in-memory user`);
        setCurrentUser(fallbackUser);
      } else {
        console.error("❌ No fallback user available!");
      }
    }
  };

  const logout = async () => {
    try {
      await storage.clearCurrentUser();
    } catch (error) {
      console.error("Error logging out:", error);
    }
    setCurrentUser(null);
  };

  const updateUser = async (updates) => {
    if (!currentUser) return;

    try {
      const updated = await UserRepository.update(currentUser.id, updates);
      const updatedUser = convertDbUserToAppUser(updated);
      await storage.setCurrentUser(updatedUser);
      setCurrentUser(updatedUser);
    } catch (error) {
      console.error("Error updating user:", error);
    }
  };

  const value = useMemo(
    () => ({
      currentUser,
      login,
      logout,
      updateUser,
      isAuthenticated: currentUser !== null,
      loading,
    }),
    [currentUser, loading]
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used inside UserProvider");
  return ctx;
}
