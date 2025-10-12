import { ReactNode } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { SparklineData, RAGStatus, ragColors } from "@/lib/dashboard-utils";
import { useLocation } from "wouter";

interface DashboardCardProps {
  title: string;
  tooltip?: string;
  metric: string | number;
  subtext?: string;
  sparkline?: SparklineData;
  rag?: RAGStatus;
  badge?: string;
  href: string;
  icon?: ReactNode;
  testId: string;
  preserveFilters?: boolean;
}

function MiniSparkline({ data }: { data: SparklineData }) {
  const max = Math.max(...data.values, 1);
  const normalized = data.values.map(v => (v / max) * 100);
  
  const trendColor = data.trend === 'up' ? 'text-green-500' : 
                     data.trend === 'down' ? 'text-red-500' : 
                     'text-muted-foreground';
  
  return (
    <div className="flex items-end gap-0.5 h-8" aria-label="Trend chart">
      {normalized.map((height, i) => (
        <div
          key={i}
          className={`flex-1 ${trendColor} bg-current opacity-60 rounded-t-sm transition-all`}
          style={{ height: `${height}%`, minHeight: '4px' }}
        />
      ))}
    </div>
  );
}

export function DashboardCard({
  title,
  tooltip,
  metric,
  subtext,
  sparkline,
  rag,
  badge,
  href,
  icon,
  testId,
  preserveFilters = true,
}: DashboardCardProps) {
  const [, setLocation] = useLocation();
  
  const handleClick = () => {
    // Preserve current filters if needed
    const currentParams = new URLSearchParams(window.location.search);
    const site = currentParams.get('site');
    const period = currentParams.get('period');
    
    let targetUrl = href;
    if (preserveFilters && (site || period)) {
      const separator = href.includes('?') ? '&' : '?';
      const filters = [];
      if (site) filters.push(`site=${site}`);
      if (period) filters.push(`period=${period}`);
      targetUrl = `${href}${separator}${filters.join('&')}`;
    }
    
    setLocation(targetUrl);
  };
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };
  
  return (
    <Card
      className="group cursor-pointer hover-elevate active-elevate-2 transition-all duration-200"
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      aria-label={`${title}: ${metric}. Click to view details.`}
      data-testid={testId}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="flex items-center gap-2">
          {icon && <span className="text-muted-foreground">{icon}</span>}
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          {tooltip && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Info className="h-3 w-3 text-muted-foreground" />
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs max-w-xs">{tooltip}</p>
              </TooltipContent>
            </Tooltip>
          )}
        </div>
        {badge && (
          <Badge variant="outline" className="text-xs">
            {badge}
          </Badge>
        )}
      </CardHeader>
      
      <CardContent>
        <div className="space-y-3">
          <div>
            <div className="text-2xl font-bold">{metric}</div>
            {subtext && (
              <p className="text-xs text-muted-foreground mt-1">{subtext}</p>
            )}
          </div>
          
          {sparkline && (
            <MiniSparkline data={sparkline} />
          )}
          
          <div className="flex items-center justify-between">
            {rag && (
              <Badge
                variant="outline"
                className={`${ragColors[rag].bg} ${ragColors[rag].text} ${ragColors[rag].border} text-xs`}
              >
                {rag.toUpperCase()}
              </Badge>
            )}
            <span className="text-xs text-muted-foreground group-hover:text-primary transition-colors ml-auto">
              View details →
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
