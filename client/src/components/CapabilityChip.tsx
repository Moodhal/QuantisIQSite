import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LEVELS, type HatId, type LevelId } from "@shared/catalogues";
import { Check, X } from "lucide-react";

interface CapabilityChipProps {
  code: HatId;
  label: string;
  level: LevelId;
  selected: boolean;
  onLevelChange: (level: LevelId) => void;
  onToggle: () => void;
}

const getLevelColor = (level: LevelId): string => {
  switch (level) {
    case 'L0':
      return 'bg-muted text-muted-foreground border-border';
    case 'L1':
      return 'bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-100 border-amber-300 dark:border-amber-800';
    case 'L2':
      return 'bg-green-100 dark:bg-green-950 text-green-900 dark:text-green-100 border-green-300 dark:border-green-800';
  }
};

export function CapabilityChip({
  code,
  label,
  level,
  selected,
  onLevelChange,
  onToggle,
}: CapabilityChipProps) {
  const colorClasses = selected ? getLevelColor(level) : 'bg-background text-foreground border-border hover-elevate';

  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md border transition-all ${colorClasses}`}
      data-testid={`chip-capability-${code}`}
    >
      <button
        type="button"
        onClick={onToggle}
        className="flex items-center gap-2 flex-1 text-left text-sm"
        data-testid={`button-toggle-${code}`}
      >
        <div className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 ${
          selected ? 'bg-primary border-primary' : 'border-input'
        }`}>
          {selected && <Check className="w-3 h-3 text-primary-foreground" />}
        </div>
        <span className="font-medium">{label}</span>
      </button>

      {selected && (
        <div className="flex items-center gap-2 border-l pl-2 border-current/20">
          <Select value={level} onValueChange={(val) => onLevelChange(val as LevelId)}>
            <SelectTrigger
              className="h-6 w-16 text-xs border-0 bg-transparent hover:bg-black/5 dark:hover:bg-white/5"
              data-testid={`select-level-${code}`}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LEVELS.map((lvl) => (
                <SelectItem key={lvl.id} value={lvl.id}>
                  {lvl.id}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <button
            type="button"
            onClick={onToggle}
            className="p-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10"
            data-testid={`button-remove-${code}`}
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
}
