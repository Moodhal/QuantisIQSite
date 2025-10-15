import { useState } from "react";
import { Building2, ChevronDown, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useActiveSite } from "@/context/ActiveSiteContext";
import { useLocation } from "wouter";

export function ScopeSelector() {
  const { activeSite } = useActiveSite();
  const [, setLocation] = useLocation();
  const [showICB, setShowICB] = useState(false);

  const displayLabel = !activeSite 
    ? "No Active Site" 
    : showICB 
      ? (activeSite.icbName || activeSite.icbCode || "ICB not set")
      : (activeSite.pcnName || activeSite.pcnCode || "PCN not set");

  const hasMissingData = activeSite && (!activeSite.pcnCode || !activeSite.icbCode);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          className="ml-2 gap-2 relative" 
          data-testid="button-scope-selector"
        >
          <Building2 className="h-4 w-4" />
          <span className="hidden md:inline">{displayLabel}</span>
          {hasMissingData && (
            <AlertCircle className="h-3 w-3 text-amber-500" />
          )}
          <ChevronDown className="h-4 w-4 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuLabel>Scope Selector</DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {activeSite ? (
          <>
            <div className="px-2 py-2 text-sm">
              <div className="font-semibold">{activeSite.name}</div>
              <div className="text-muted-foreground text-xs">ODS: {activeSite.odsCode}</div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setShowICB(false)}>
              <div className="flex items-center justify-between w-full">
                <span>Show PCN</span>
                {!showICB && <span className="text-[#3E4DE5]">✓</span>}
              </div>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setShowICB(true)}>
              <div className="flex items-center justify-between w-full">
                <span>Show ICB</span>
                {showICB && <span className="text-[#3E4DE5]">✓</span>}
              </div>
            </DropdownMenuItem>
            {hasMissingData && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => setLocation('/discover/practice-profile')}
                  className="text-amber-600"
                >
                  <AlertCircle className="h-4 w-4 mr-2" />
                  Set PCN/ICB Details
                </DropdownMenuItem>
              </>
            )}
          </>
        ) : (
          <DropdownMenuItem onClick={() => setLocation('/discover/practice-profile')}>
            <Building2 className="h-4 w-4 mr-2" />
            Select Active Site
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
