import { useState, useMemo, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { CapabilityChip } from "@/components/CapabilityChip";
import {
  HATS,
  getCapabilityCategories,
  getRecommendedCapabilitiesForRole,
  type HatId,
  type LevelId,
  type RoleId,
} from "@shared/catalogues";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export interface SelectedCapability {
  hatId: HatId;
  level: LevelId;
}

interface CapabilitySelectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  personName: string;
  personRole: RoleId;
  selectedCapabilities: SelectedCapability[];
  onSave: (capabilities: SelectedCapability[]) => void;
}

export function CapabilitySelectionDialog({
  open,
  onOpenChange,
  personName,
  personRole,
  selectedCapabilities,
  onSave,
}: CapabilitySelectionDialogProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [workingSelection, setWorkingSelection] = useState<Map<HatId, LevelId>>(
    new Map(selectedCapabilities.map(sc => [sc.hatId, sc.level]))
  );

  // Reset working selection when dialog opens or selected capabilities change
  useEffect(() => {
    if (open) {
      setWorkingSelection(new Map(selectedCapabilities.map(sc => [sc.hatId, sc.level])));
      setSearchQuery("");
      setShowAll(false);
    }
  }, [open, selectedCapabilities]);

  // Get recommended capabilities for this role
  const recommendedCaps = useMemo(
    () => getRecommendedCapabilitiesForRole(personRole),
    [personRole]
  );

  // Filter capabilities based on search and showAll toggle
  const filteredHats = useMemo(() => {
    let hats = showAll ? HATS : recommendedCaps.slice(0, 10);
    
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      hats = hats.filter(
        hat => hat.label.toLowerCase().includes(query) ||
               hat.category.toLowerCase().includes(query)
      );
    }
    
    return hats;
  }, [searchQuery, showAll, recommendedCaps]);

  // Group by category
  const groupedCapabilities = useMemo(() => {
    const groups = new Map<string, typeof HATS[number][]>();
    
    filteredHats.forEach(hat => {
      const existing = groups.get(hat.category) || [];
      groups.set(hat.category, [...existing, hat]);
    });
    
    return groups;
  }, [filteredHats]);

  const toggleCapability = (hatId: HatId) => {
    const newSelection = new Map(workingSelection);
    if (newSelection.has(hatId)) {
      newSelection.delete(hatId);
    } else {
      newSelection.set(hatId, 'L2'); // Default to L2 when adding
    }
    setWorkingSelection(newSelection);
  };

  const changeLevel = (hatId: HatId, level: LevelId) => {
    const newSelection = new Map(workingSelection);
    newSelection.set(hatId, level);
    setWorkingSelection(newSelection);
  };

  const handleSave = () => {
    const capabilities: SelectedCapability[] = Array.from(workingSelection.entries()).map(
      ([hatId, level]) => ({ hatId, level })
    );
    onSave(capabilities);
    onOpenChange(false);
  };

  const handleCancel = () => {
    // Reset to original selection
    setWorkingSelection(new Map(selectedCapabilities.map(sc => [sc.hatId, sc.level])));
    onOpenChange(false);
  };

  const categories = Array.from(groupedCapabilities.keys());
  const selectedCount = workingSelection.size;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl h-[85vh] flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-4 border-b flex-shrink-0">
          <DialogTitle>Select Capabilities for {personName}</DialogTitle>
          <DialogDescription>
            Choose capabilities and assign proficiency levels (L0/L1/L2)
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="space-y-4">
            {/* Search and controls */}
            <div className="flex items-center gap-4 sticky top-0 bg-background z-10 pb-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search capabilities..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-capabilities"
                />
              </div>
              <Button
                variant={showAll ? "default" : "outline"}
                onClick={() => setShowAll(!showAll)}
                data-testid="button-toggle-show-all"
              >
                {showAll ? `Showing All (${HATS.length})` : `Show All (${recommendedCaps.length} recommended)`}
              </Button>
              <Badge variant="secondary" data-testid="badge-selected-count">
                {selectedCount} selected
              </Badge>
            </div>

            {/* Capability categories */}
            {categories.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                No capabilities found matching "{searchQuery}"
              </div>
            ) : (
              <Accordion type="multiple" defaultValue={categories.slice(0, 3)} className="w-full">
                {categories.map((category) => {
                  const hats = groupedCapabilities.get(category) || [];
                  const selectedInCategory = hats.filter(h => workingSelection.has(h.id)).length;
                  
                  return (
                    <AccordionItem key={category} value={category}>
                      <AccordionTrigger className="hover:no-underline" data-testid={`accordion-trigger-${category}`}>
                        <div className="flex items-center gap-3">
                          <span className="font-semibold">{category}</span>
                          <Badge variant="outline" className="text-xs">
                            {selectedInCategory} / {hats.length}
                          </Badge>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="flex flex-wrap gap-2 pt-2">
                          {hats.map((hat) => (
                            <CapabilityChip
                              key={hat.id}
                              code={hat.id}
                              label={hat.label}
                              level={workingSelection.get(hat.id) || 'L0'}
                              selected={workingSelection.has(hat.id)}
                              onLevelChange={(level) => changeLevel(hat.id, level)}
                              onToggle={() => toggleCapability(hat.id)}
                            />
                          ))}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  );
                })}
              </Accordion>
            )}
          </div>
        </div>

        <DialogFooter className="px-6 py-4 border-t flex-shrink-0 gap-2">
          <Button
            variant="outline"
            onClick={handleCancel}
            data-testid="button-cancel-capabilities"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            data-testid="button-save-capabilities"
          >
            Save {selectedCount} Capabilities
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
