import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Upload, FileUp, CheckCircle2, XCircle, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

interface UploadCsvProps {
  cohortId: string;
  ods: string;
  onUploadSuccess?: (data: { inserted: number; uploadMonth: string }) => void;
}

export function UploadCsv({ cohortId, ods, onUploadSuccess }: UploadCsvProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [month, setMonth] = useState<string>('');
  const [inferredMonth, setInferredMonth] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const monthInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Load last used month from localStorage on mount
  useEffect(() => {
    const savedMonth = localStorage.getItem(`cohort-month-${cohortId}`);
    if (savedMonth) {
      setMonth(savedMonth);
    }
  }, [cohortId]);

  // Mutation to infer month from file
  const inferMonthMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('/api/cohorts/infer-month', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to infer month');
      }

      return response.json();
    },
    onSuccess: (data) => {
      if (data.inferredMonth) {
        setInferredMonth(data.inferredMonth);
        setMonth(data.inferredMonth);
      } else {
        setInferredMonth(null);
        // Focus month input if inference failed
        monthInputRef.current?.focus();
      }
    },
    onError: () => {
      // Silently fail - user can still enter month manually
      setInferredMonth(null);
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!selectedFile || !month) {
        throw new Error('File and month are required');
      }

      // Validate month format
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
        throw new Error('Month must be in YYYY-MM format (e.g., 2025-01)');
      }

      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('month', month);
      
      const response = await fetch(`/api/cohorts/upload?cohort=${cohortId}&ods=${ods}`, {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json();
        
        // Handle MONTH_REQUIRED error specifically
        if (error.code === 'MONTH_REQUIRED') {
          monthInputRef.current?.focus();
          throw new Error(error.message || 'Please select a month (YYYY-MM).');
        }
        
        throw new Error(error.message || 'Upload failed');
      }

      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Upload successful",
        description: `Successfully uploaded ${data.inserted} facts for ${data.month}`,
      });
      
      // Save month to localStorage for next time
      localStorage.setItem(`cohort-month-${cohortId}`, month);
      
      setSelectedFile(null);
      setInferredMonth(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      // Invalidate all cohort-related caches to refresh tiles and drawer data
      queryClient.invalidateQueries({ queryKey: ['/api/cohorts/summary', ods] });
      queryClient.invalidateQueries({ queryKey: ['/api/cohorts', cohortId, 'breakdown', ods] });
      queryClient.invalidateQueries({ queryKey: ['/api/cohorts', cohortId, 'trend', ods] });
      queryClient.invalidateQueries({ queryKey: ['/api/cohorts/raw-files', cohortId, ods] });
      
      if (onUploadSuccess) {
        onUploadSuccess(data);
      }
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Upload failed",
        description: error.message || "Failed to upload CSV file. Please check the file format and try again.",
      });
    },
  });

  const handleFileSelect = (file: File) => {
    if (!file.name.endsWith('.csv')) {
      toast({
        variant: "destructive",
        title: "Invalid file type",
        description: "Please upload a CSV file",
      });
      return;
    }

    setSelectedFile(file);
    
    // Try to infer month from file
    inferMonthMutation.mutate(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleUpload = () => {
    if (selectedFile && month) {
      uploadMutation.mutate();
    }
  };

  return (
    <Card className="card-brand">
      <CardHeader>
        <CardTitle>Upload Cohort Data</CardTitle>
        <CardDescription>
          Upload a CSV file containing patient cohort data
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            isDragging
              ? 'border-primary bg-primary/5'
              : 'border-border hover:border-primary/50'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleInputChange}
            className="hidden"
            data-testid="cohort-upload-input"
          />
          
          <div className="flex flex-col items-center gap-4">
            <FileUp className="w-12 h-12 text-muted-foreground" />
            
            {selectedFile ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <p className="font-medium text-foreground">{selectedFile.name}</p>
                </div>
                <p className="text-sm text-muted-foreground">
                  {(selectedFile.size / 1024).toFixed(2)} KB
                </p>
                {inferMonthMutation.isPending && (
                  <p className="text-xs text-muted-foreground">Detecting month...</p>
                )}
                {inferredMonth && (
                  <p className="text-xs text-green-600">
                    Inferred month: {inferredMonth}
                  </p>
                )}
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <p className="text-sm font-medium text-foreground">
                    Drag and drop your CSV file here
                  </p>
                  <p className="text-xs text-muted-foreground">or</p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Browse Files
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Month selector */}
        <div className="space-y-2">
          <Label htmlFor="data-month" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Data Month
          </Label>
          <Input
            ref={monthInputRef}
            id="data-month"
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            placeholder="YYYY-MM"
            pattern="\d{4}-(0[1-9]|1[0-2])"
            required
            data-testid="cohort-upload-month"
            className="font-mono"
          />
          <p className="text-xs text-muted-foreground">
            We try to auto-detect the month from your file or filename. If we can't, please select it.
          </p>
          {inferredMonth && month !== inferredMonth && (
            <p className="text-xs text-yellow-600">
              Using selected month: {month}
            </p>
          )}
        </div>

        {uploadMutation.isPending && (
          <div className="space-y-2" data-testid="upload-progress">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Uploading...</span>
              <span className="text-muted-foreground">Processing</span>
            </div>
            <Progress value={50} className="h-2" />
          </div>
        )}

        {uploadMutation.isError && (
          <div
            className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20"
            data-testid="upload-error"
          >
            <XCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-destructive">Upload Error</p>
              <p className="text-xs text-destructive/80 mt-1">
                {uploadMutation.error?.message || 'Failed to upload file'}
              </p>
            </div>
          </div>
        )}

        <div className="flex gap-3">
          <Button
            onClick={handleUpload}
            disabled={!selectedFile || !month || uploadMutation.isPending}
            className="flex-1"
            data-testid="cohort-upload-submit"
          >
            {uploadMutation.isPending ? 'Uploading...' : 'Upload CSV'}
          </Button>
          
          {selectedFile && !uploadMutation.isPending && (
            <Button
              variant="outline"
              onClick={() => {
                setSelectedFile(null);
                setInferredMonth(null);
                if (fileInputRef.current) {
                  fileInputRef.current.value = '';
                }
              }}
            >
              Cancel
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
