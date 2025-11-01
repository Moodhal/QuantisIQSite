import { createContext, useContext, ReactNode } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { DeploymentContext as DeploymentContextType } from "@shared/schema";

interface DeploymentContextValue {
  selectedSiteIds: string[];
  activeSiteId: string | null;
  isLoading: boolean;
  updateSelectedSiteIds: (siteIds: string[]) => Promise<void>;
  updateActiveSiteId: (siteId: string | null) => Promise<void>;
  toggleSiteInScope: (siteId: string, inScope: boolean) => Promise<void>;
}

const DeploymentContext = createContext<DeploymentContextValue>({
  selectedSiteIds: [],
  activeSiteId: null,
  isLoading: false,
  updateSelectedSiteIds: async () => {},
  updateActiveSiteId: async () => {},
  toggleSiteInScope: async () => {},
});

export function DeploymentContextProvider({ children, orgId }: { children: ReactNode; orgId: string }) {
  // Fetch deployment context from API
  const { data: context, isLoading } = useQuery<{ success: boolean; data: DeploymentContextType }>({
    queryKey: ["/api/deployment", orgId],
    enabled: !!orgId,
  });

  // Mutation to update deployment context
  const updateMutation = useMutation({
    mutationFn: async (updates: Partial<Pick<DeploymentContextType, 'selectedSiteIds' | 'activeSiteId'>>) => {
      return await apiRequest(`/api/deployment/${orgId}`, {
        method: "PATCH",
        body: JSON.stringify(updates),
        headers: { "Content-Type": "application/json" },
      });
    },
    onSuccess: () => {
      // Invalidate deployment context query to refetch
      queryClient.invalidateQueries({ queryKey: ["/api/deployment", orgId] });
    },
  });

  const updateSelectedSiteIds = async (siteIds: string[]) => {
    await updateMutation.mutateAsync({ selectedSiteIds: siteIds });
  };

  const updateActiveSiteId = async (siteId: string | null) => {
    await updateMutation.mutateAsync({ activeSiteId: siteId });
  };

  const toggleSiteInScope = async (siteId: string, inScope: boolean) => {
    const currentSelected = context?.data?.selectedSiteIds || [];
    const newSelected = inScope
      ? [...currentSelected, siteId]
      : currentSelected.filter(id => id !== siteId);
    await updateSelectedSiteIds(newSelected);
  };

  const value: DeploymentContextValue = {
    selectedSiteIds: context?.data?.selectedSiteIds || [],
    activeSiteId: context?.data?.activeSiteId || null,
    isLoading,
    updateSelectedSiteIds,
    updateActiveSiteId,
    toggleSiteInScope,
  };

  return (
    <DeploymentContext.Provider value={value}>
      {children}
    </DeploymentContext.Provider>
  );
}

export function useDeploymentContext() {
  const context = useContext(DeploymentContext);
  if (!context) {
    throw new Error("useDeploymentContext must be used within DeploymentContextProvider");
  }
  return context;
}
