import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format, subMonths } from "date-fns";
import { queryClient } from "@/lib/queryClient";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Download, FileText, Trash2, Calendar, TrendingUp, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { UploadCsv } from "./UploadCsv";
import { apiRequest } from "@/lib/queryClient";

interface CohortDrawerProps {
  cohort: {
    id: string;
    name: string;
  };
  ods: string;
  open: boolean;
  onClose: () => void;
}

export function CohortDrawer({ cohort, ods, open, onClose }: CohortDrawerProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedMonth, setSelectedMonth] = useState(() => format(new Date(), 'yyyy-MM'));
  const [selectedDimension, setSelectedDimension] = useState<string>("");
  const [showAllBreakdown, setShowAllBreakdown] = useState(false);
  const { toast } = useToast();

  const last12Months = useMemo(() => {
    const months = [];
    for (let i = 0; i < 12; i++) {
      const date = subMonths(new Date(), i);
      months.push({
        value: format(date, 'yyyy-MM'),
        label: format(date, 'MMMM yyyy'),
      });
    }
    return months;
  }, []);

  const { data: trendData, isLoading: trendLoading } = useQuery({
    queryKey: ['/api/cohorts', cohort.id, 'trend', ods],
    queryFn: async () => {
      const response = await fetch(`/api/cohorts/${cohort.id}/trend?ods=${ods}&months=12`);
      if (!response.ok) throw new Error('Failed to fetch trend data');
      return response.json();
    },
    enabled: open && activeTab === 'overview',
  });

  const { data: breakdownData, isLoading: breakdownLoading } = useQuery({
    queryKey: ['/api/cohorts', cohort.id, 'breakdown', ods, selectedMonth],
    queryFn: async () => {
      const response = await fetch(`/api/cohorts/${cohort.id}/breakdown?ods=${ods}&month=${selectedMonth}`);
      if (!response.ok) throw new Error('Failed to fetch breakdown data');
      return response.json();
    },
    enabled: open && activeTab === 'breakdown',
  });

  const { data: filesData, isLoading: filesLoading } = useQuery({
    queryKey: ['/api/cohorts/raw-files', cohort.id, ods],
    queryFn: async () => {
      const response = await fetch(`/api/cohorts/raw-files?cohort=${cohort.id}&ods=${ods}`);
      if (!response.ok) throw new Error('Failed to fetch file history');
      return response.json();
    },
    enabled: open && activeTab === 'data',
  });

  const deleteMutation = useMutation({
    mutationFn: async (month: string) => {
      const response = await fetch(`/api/cohorts/facts?cohort=${cohort.id}&ods=${ods}&month=${month}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to delete');
      }
      return response.json();
    },
    onSuccess: (_, month) => {
      toast({
        title: "Data deleted",
        description: `Successfully deleted cohort data for ${month}`,
      });
      // Invalidate all relevant caches
      queryClient.invalidateQueries({ queryKey: ['/api/cohorts/summary', ods] });
      queryClient.invalidateQueries({ queryKey: ['/api/cohorts', cohort.id, 'breakdown', ods] });
      queryClient.invalidateQueries({ queryKey: ['/api/cohorts', cohort.id, 'trend', ods] });
      queryClient.invalidateQueries({ queryKey: ['/api/cohorts/raw-files', cohort.id, ods] });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Delete failed",
        description: error.message,
      });
    },
  });

  const latestData = trendData?.trend?.[trendData.trend.length - 1];
  const dimensions = breakdownData?.dimensions || [];
  const currentDimension = selectedDimension || dimensions[0];

  const breakdownChartData = useMemo(() => {
    if (!breakdownData?.breakdown || !currentDimension) return [];
    
    const dimData = breakdownData.breakdown[currentDimension] || [];
    const sorted = [...dimData].sort((a: any, b: any) => b.count - a.count);
    
    return showAllBreakdown ? sorted : sorted.slice(0, 10);
  }, [breakdownData, currentDimension, showAllBreakdown]);

  const handleDownloadCsv = () => {
    toast({
      title: "Coming soon",
      description: "CSV download functionality will be available soon",
    });
  };

  const handleDownloadPng = () => {
    toast({
      title: "Coming soon",
      description: "PNG download functionality will be available soon",
    });
  };

  return (
    <Sheet open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-2xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{cohort.name}</SheetTitle>
          <SheetDescription>
            View trends, breakdowns, and manage data uploads for this cohort
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview" data-testid="tab-overview">
                Overview
              </TabsTrigger>
              <TabsTrigger value="breakdown" data-testid="tab-breakdown">
                Breakdown
              </TabsTrigger>
              <TabsTrigger value="data" data-testid="tab-data">
                Data
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4 mt-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Month:</span>
                </div>
                <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                  <SelectTrigger className="w-48" data-testid="month-selector">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {last12Months.map((month) => (
                      <SelectItem key={month.value} value={month.value}>
                        {month.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Card className="card-brand">
                  <CardHeader className="pb-3">
                    <CardDescription>Total Count</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {trendLoading ? (
                      <Skeleton className="h-10 w-24" />
                    ) : (
                      <div className="space-y-1" data-testid="overview-count">
                        <div className="text-3xl font-bold text-foreground">
                          {latestData?.total?.toLocaleString() || 0}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Users className="w-3 h-3" />
                          <span>patients</span>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className="card-brand">
                  <CardHeader className="pb-3">
                    <CardDescription>Per-1000 Rate</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {trendLoading ? (
                      <Skeleton className="h-10 w-24" />
                    ) : (
                      <div className="space-y-1" data-testid="overview-per1000">
                        <div className="text-3xl font-bold text-foreground">
                          {latestData?.per1000 ? latestData.per1000.toFixed(1) : 'N/A'}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <TrendingUp className="w-3 h-3" />
                          <span>per 1,000</span>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              <Card className="card-brand">
                <CardHeader>
                  <CardTitle className="text-lg">12-Month Trend</CardTitle>
                  <CardDescription>Patient count over the last 12 months</CardDescription>
                </CardHeader>
                <CardContent>
                  {trendLoading ? (
                    <Skeleton className="h-64 w-full" />
                  ) : trendData?.trend?.length > 0 ? (
                    <ResponsiveContainer width="100%" height={250} data-testid="overview-trend-chart">
                      <LineChart data={trendData.trend}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                        <XAxis 
                          dataKey="month" 
                          tick={{ fontSize: 12 }}
                          tickFormatter={(value) => format(new Date(value + '-01'), 'MMM yy')}
                        />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip 
                          labelFormatter={(value) => format(new Date(value + '-01'), 'MMMM yyyy')}
                          formatter={(value: any) => [value.toLocaleString(), 'Count']}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="total" 
                          stroke="hsl(var(--primary))" 
                          strokeWidth={2}
                          dot={{ fill: 'hsl(var(--primary))', r: 4 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-64 flex items-center justify-center text-muted-foreground">
                      No trend data available
                    </div>
                  )}
                </CardContent>
              </Card>

              {latestData?.lastUpdated && (
                <div className="text-xs text-muted-foreground text-center">
                  Last updated: {format(new Date(latestData.lastUpdated), 'PPP')}
                </div>
              )}
            </TabsContent>

            <TabsContent value="breakdown" className="space-y-4 mt-4">
              {dimensions.length > 1 && (
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Dimension:</span>
                  <Select 
                    value={currentDimension} 
                    onValueChange={setSelectedDimension}
                  >
                    <SelectTrigger className="w-48" data-testid="breakdown-dimension-selector">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {dimensions.map((dim: string) => (
                        <SelectItem key={dim} value={dim}>
                          {dim.charAt(0).toUpperCase() + dim.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <Card className="card-brand">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">
                        {currentDimension ? currentDimension.charAt(0).toUpperCase() + currentDimension.slice(1) : 'Breakdown'}
                      </CardTitle>
                      <CardDescription>
                        Distribution for {selectedMonth}
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={handleDownloadCsv}
                        data-testid="button-download-csv"
                      >
                        <Download className="w-4 h-4 mr-1" />
                        CSV
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={handleDownloadPng}
                        data-testid="button-download-png"
                      >
                        <Download className="w-4 h-4 mr-1" />
                        PNG
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {breakdownLoading ? (
                    <Skeleton className="h-80 w-full" />
                  ) : breakdownChartData.length > 0 ? (
                    <>
                      <ResponsiveContainer width="100%" height={350} data-testid="breakdown-chart">
                        <BarChart data={breakdownChartData} layout="vertical">
                          <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                          <XAxis type="number" tick={{ fontSize: 12 }} />
                          <YAxis 
                            dataKey="category" 
                            type="category" 
                            width={120}
                            tick={{ fontSize: 11 }}
                          />
                          <Tooltip 
                            formatter={(value: any) => [value.toLocaleString(), 'Count']}
                          />
                          <Bar 
                            dataKey="count" 
                            fill="hsl(var(--primary))" 
                            radius={[0, 4, 4, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                      
                      {!showAllBreakdown && breakdownData?.breakdown?.[currentDimension]?.length > 10 && (
                        <div className="mt-4 text-center">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => setShowAllBreakdown(true)}
                          >
                            Show all {breakdownData.breakdown[currentDimension].length} categories
                          </Button>
                        </div>
                      )}
                      
                      {showAllBreakdown && (
                        <div className="mt-4 text-center">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => setShowAllBreakdown(false)}
                          >
                            Show top 10
                          </Button>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="h-80 flex items-center justify-center text-muted-foreground">
                      No breakdown data available for {selectedMonth}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="data" className="space-y-4 mt-4">
              <UploadCsv 
                cohortId={cohort.id} 
                ods={ods}
                onUploadSuccess={() => {
                  queryClient.invalidateQueries({ queryKey: ['/api/cohorts/raw-files', cohort.id, ods] });
                }}
              />

              <Card className="card-brand">
                <CardHeader>
                  <CardTitle className="text-lg">File History</CardTitle>
                  <CardDescription>
                    Previously uploaded cohort data files
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {filesLoading ? (
                    <div className="space-y-3">
                      <Skeleton className="h-10 w-full" />
                      <Skeleton className="h-10 w-full" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  ) : filesData?.files?.length > 0 ? (
                    <Table data-testid="file-history-table">
                      <TableHeader>
                        <TableRow>
                          <TableHead>Month</TableHead>
                          <TableHead>Filename</TableHead>
                          <TableHead>Size (KB)</TableHead>
                          <TableHead>Uploaded</TableHead>
                          <TableHead className="w-20"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filesData.files.map((file: any) => (
                          <TableRow key={file.month}>
                            <TableCell className="font-medium">
                              <Badge variant="outline">{file.month}</Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <FileText className="w-4 h-4 text-muted-foreground" />
                                <span className="text-sm">{file.filename}</span>
                              </div>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {file.sizeKb}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {format(new Date(file.uploadedAt), 'MMM d, yyyy')}
                            </TableCell>
                            <TableCell>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => deleteMutation.mutate(file.month)}
                                disabled={deleteMutation.isPending}
                                data-testid={`button-delete-${file.month}`}
                              >
                                <Trash2 className="w-4 h-4 text-destructive" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <div className="py-12 text-center text-muted-foreground">
                      <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p className="font-medium">No files uploaded yet</p>
                      <p className="text-sm mt-1">Upload a CSV file to get started</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </SheetContent>
    </Sheet>
  );
}
