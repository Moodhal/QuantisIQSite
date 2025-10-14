import { createContext, useContext, useState, ReactNode } from "react";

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

const ActiveSiteContext = createContext<ActiveSiteContextType>({
  activeSite: null,
  setActiveSite: () => {},
});

export function ActiveSiteProvider({ children }: { children: ReactNode }) {
  const [activeSite, setActiveSite] = useState<ActiveSite>(null);
  
  return (
    <ActiveSiteContext.Provider value={{ activeSite, setActiveSite }}>
      {children}
    </ActiveSiteContext.Provider>
  );
}

export function useActiveSite() {
  return useContext(ActiveSiteContext);
}
