import React, { createContext, useContext, useMemo, useState } from "react";
import { initialReports } from "../data/mockData";

const ReportContext = createContext(null);

export function ReportProvider({ children }) {
  const [reports, setReports] = useState(initialReports);

  const addReport = (newReport) => {
    setReports((prev) => [{ ...newReport }, ...prev]);
  };

  const value = useMemo(() => ({ reports, addReport }), [reports]);

  return <ReportContext.Provider value={value}>{children}</ReportContext.Provider>;
}

export function useReports() {
  const ctx = useContext(ReportContext);
  if (!ctx) throw new Error("useReports must be used inside ReportProvider");
  return ctx;
}

