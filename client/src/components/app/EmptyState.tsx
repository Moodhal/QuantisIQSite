import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
}

export function EmptyState({ icon: Icon, title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <Card className="card-brand">
      <CardContent className="flex flex-col items-center justify-center py-12 px-6 text-center">
        <div className="h-16 w-16 rounded-full bg-gradient-to-br from-[#3E4DE5]/10 to-[#00C6C6]/10 flex items-center justify-center mb-4">
          <Icon className="h-8 w-8 text-[#3E4DE5]" />
        </div>
        <h3 className="text-lg font-bold mb-2">{title}</h3>
        <p className="text-sm text-muted-foreground mb-6 max-w-md">
          {description}
        </p>
        <Button 
          onClick={onAction}
          className="bg-gradient-to-r from-[#3E4DE5] to-[#00C6C6] text-white hover:opacity-90 transition-opacity"
        >
          {actionLabel}
        </Button>
      </CardContent>
    </Card>
  );
}
