import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type ActiveSite = {
  odsCode: string;
  name: string;
  pcnCode?: string;
  pcnName?: string;
  icbCode?: string;
  icbName?: string;
} | null;

interface ActiveSiteContextType {
  activeSite: ActiveSite;
  setActiveSite: (site: ActiveSite) => void;
}

const STORAGE_KEY = "quantisiq_active_site";

const ActiveSiteContext = createContext<ActiveSiteContextType>({
  activeSite: null,
  setActiveSite: () => {},
});

export function ActiveSiteProvider({ children }: { children: ReactNode }) {
  const [activeSite, setActiveSite] = useState<ActiveSite>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  
  useEffect(() => {
    if (activeSite) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(activeSite));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [activeSite]);
  
  return (
    <ActiveSiteContext.Provider value={{ activeSite, setActiveSite }}>
      {children}
    </ActiveSiteContext.Provider>
  );
}

export function useActiveSite() {
  return useContext(ActiveSiteContext);
}
