import React, { createContext, useContext, useMemo, useState } from "react";

const UserContext = createContext(null);

// Hard-coded users
export const users = {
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

  const login = (userType) => {
    if (userType === "consumer") {
      setCurrentUser(users.consumer);
    } else if (userType === "municipal") {
      setCurrentUser(users.municipal);
    }
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const value = useMemo(
    () => ({
      currentUser,
      login,
      logout,
      isAuthenticated: currentUser !== null,
    }),
    [currentUser]
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used inside UserProvider");
  return ctx;
}
