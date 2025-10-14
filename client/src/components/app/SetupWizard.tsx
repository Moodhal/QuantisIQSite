import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Building2, Database, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const STEPS = [
  { id: 1, title: "Add Your Practice", icon: Building2 },
  { id: 2, title: "Pick Data Sources", icon: Database },
  { id: 3, title: "Preview & Finish", icon: Check }
];

const DATA_SOURCES = [
  { type: 'GPAD', name: 'GPAD (Appointments)', description: 'Track appointment data and online booking' },
  { type: 'NHS_APP', name: 'NHS App', description: 'Monitor NHS App registration rates' },
  { type: 'QOF', name: 'QOF', description: 'Quality and Outcomes Framework scores' },
  { type: 'FFT', name: 'Friends & Family Test', description: 'Patient satisfaction metrics' },
  { type: 'GPPS', name: 'GPPS', description: 'GP Patient Survey scores' },
];

interface SetupWizardProps {
  open: boolean;
  onComplete: () => void;
}

export function SetupWizard({ open, onComplete }: SetupWizardProps) {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [odsCode, setOdsCode] = useState("");
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [odsData, setOdsData] = useState<any>(null);
  const [isManual, setIsManual] = useState(false);
  const [manualData, setManualData] = useState({
    name: "",
    address: "",
    postcode: "",
    imdDecile: ""
  });
  const [selectedSources, setSelectedSources] = useState<string[]>([]);
  const [createdSiteId, setCreatedSiteId] = useState<string | null>(null);

  const createSiteMutation = useMutation({
    mutationFn: (data: any) => apiRequest('/api/sites', 'POST', data),
    onSuccess: (response) => {
      setCreatedSiteId(response.data.id);
      queryClient.invalidateQueries({ queryKey: ['/api/sites'] });
      setCurrentStep(2);
    },
    onError: () => {
      toast({ title: "Failed to add site", variant: "destructive" });
    }
  });

  const setupConnectorsMutation = useMutation({
    mutationFn: async () => {
      if (!createdSiteId) return;
      
      const promises = selectedSources.map(source =>
        apiRequest(`/api/sites/${createdSiteId}/connectors`, 'POST', {
          type: source,
          status: 'MANUAL',
          metadata: {}
        })
      );
      
      return Promise.all(promises);
    },
    onSuccess: () => {
      localStorage.setItem('setup_completed', 'true');
      toast({ title: "Setup complete! Welcome to QuantisIQ." });
      onComplete();
    },
    onError: () => {
      toast({ title: "Failed to configure data sources", variant: "destructive" });
    }
  });

  const handleODSLookup = async () => {
    if (!odsCode.trim()) {
      toast({ title: "Please enter an ODS code", variant: "destructive" });
      return;
    }

    setIsLookingUp(true);
    try {
      const response = await fetch(`/api/ods-lookup/${odsCode}`, { credentials: 'include' });
      const result = await response.json();
      
      if (result.success) {
        setOdsData(result.data);
        setIsManual(false);
      } else {
        toast({ title: "ODS lookup failed. Please enter details manually.", variant: "destructive" });
        setIsManual(true);
        setManualData({ ...manualData, name: "" });
      }
    } catch (error) {
      toast({ title: "Lookup failed. Please enter details manually.", variant: "destructive" });
      setIsManual(true);
    } finally {
      setIsLookingUp(false);
    }
  };

  const handleStep1Complete = () => {
    if (isManual) {
      if (!odsCode || !manualData.name) {
        toast({ title: "Please enter ODS code and practice name", variant: "destructive" });
        return;
      }
      
      // Sanitize manual data - parse numbers, convert empty strings to null
      const sanitizedData = {
        odsCode,
        name: manualData.name,
        address: manualData.address || null,
        postcode: manualData.postcode || null,
        imdDecile: manualData.imdDecile ? parseInt(manualData.imdDecile, 10) : null,
        isManual: true
      };
      
      createSiteMutation.mutate(sanitizedData);
    } else {
      if (!odsData) {
        toast({ title: "Please lookup your ODS code first", variant: "destructive" });
        return;
      }
      createSiteMutation.mutate({
        ...odsData,
        isManual: false
      });
    }
  };

  const handleStep2Complete = () => {
    setCurrentStep(3);
  };

  const handleFinish = () => {
    setupConnectorsMutation.mutate();
  };

  const toggleSource = (sourceType: string) => {
    setSelectedSources(prev =>
      prev.includes(sourceType)
        ? prev.filter(s => s !== sourceType)
        : [...prev, sourceType]
    );
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="max-w-3xl" data-testid="setup-wizard">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-r from-[#3E4DE5] to-[#00C6C6] flex items-center justify-center text-white font-bold">
              Q
            </div>
            Welcome to QuantisIQ
          </DialogTitle>
          <DialogDescription>
            Let's get your organization set up in a few quick steps
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-2 my-4">
          {STEPS.map((step, index) => (
            <div key={step.id} className="flex items-center flex-1">
              <div className="flex items-center gap-2 flex-1">
                <div
                  className={`h-8 w-8 rounded-full flex items-center justify-center transition-colors ${
                    currentStep >= step.id
                      ? 'bg-gradient-to-r from-[#3E4DE5] to-[#00C6C6] text-white'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {currentStep > step.id ? <Check className="h-4 w-4" /> : step.id}
                </div>
                <span
                  className={`text-sm font-medium transition-colors ${
                    currentStep >= step.id ? 'text-slate-900' : 'text-slate-400'
                  }`}
                >
                  {step.title}
                </span>
              </div>
              {index < STEPS.length - 1 && (
                <div
                  className={`h-0.5 flex-1 mx-2 transition-colors ${
                    currentStep > step.id ? 'bg-[#3E4DE5]' : 'bg-slate-200'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {currentStep === 1 && (
          <div className="space-y-4">
            <div>
              <Label>ODS Code</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  value={odsCode}
                  onChange={(e) => setOdsCode(e.target.value.toUpperCase())}
                  placeholder="e.g. A12345"
                  data-testid="input-wizard-ods"
                />
                <Button
                  onClick={handleODSLookup}
                  disabled={isLookingUp}
                  data-testid="button-wizard-lookup"
                >
                  {isLookingUp ? "Looking up..." : "Lookup"}
                </Button>
              </div>
            </div>

            {odsData && !isManual && (
              <Card className="card-brand">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
                      <Check className="h-5 w-5 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold">{odsData.name}</p>
                      <p className="text-sm text-slate-600">{odsData.address}</p>
                      <p className="text-sm text-slate-600">{odsData.postcode}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {isManual && (
              <div className="space-y-3">
                <p className="text-sm text-amber-600">ODS lookup failed. Please enter details manually:</p>
                <div>
                  <Label>Practice Name *</Label>
                  <Input
                    value={manualData.name}
                    onChange={(e) => setManualData({ ...manualData, name: e.target.value })}
                    placeholder="e.g. Main Street Surgery"
                    data-testid="input-wizard-name"
                  />
                </div>
                <div>
                  <Label>Address</Label>
                  <Input
                    value={manualData.address}
                    onChange={(e) => setManualData({ ...manualData, address: e.target.value })}
                    placeholder="e.g. 123 Main Street, London"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Postcode</Label>
                    <Input
                      value={manualData.postcode}
                      onChange={(e) => setManualData({ ...manualData, postcode: e.target.value })}
                      placeholder="e.g. SW1A 1AA"
                    />
                  </div>
                  <div>
                    <Label>IMD Decile</Label>
                    <Input
                      type="number"
                      value={manualData.imdDecile}
                      onChange={(e) => setManualData({ ...manualData, imdDecile: e.target.value })}
                      placeholder="1-10"
                      min="1"
                      max="10"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Select the data sources you want to track. You can add more later in Settings.
            </p>
            <div className="grid gap-3">
              {DATA_SOURCES.map((source) => (
                <Card
                  key={source.type}
                  className={`card-brand cursor-pointer transition-all ${
                    selectedSources.includes(source.type) ? 'ring-2 ring-[#3E4DE5]' : ''
                  }`}
                  onClick={() => toggleSource(source.type)}
                  data-testid={`wizard-source-${source.type.toLowerCase()}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <Checkbox
                        checked={selectedSources.includes(source.type)}
                        onCheckedChange={() => toggleSource(source.type)}
                      />
                      <div className="flex-1">
                        <p className="font-medium">{source.name}</p>
                        <p className="text-xs text-slate-600">{source.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-4">
            <Card className="card-brand">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4">Setup Summary</h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-slate-600">Practice</p>
                    <p className="font-medium">{isManual ? manualData.name : odsData?.name}</p>
                    {isManual && manualData.address && (
                      <p className="text-sm text-slate-500">{manualData.address}</p>
                    )}
                    {!isManual && odsData?.address && (
                      <p className="text-sm text-slate-500">{odsData.address}</p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-slate-600">Data Sources ({selectedSources.length})</p>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {selectedSources.map(source => {
                        const sourceDef = DATA_SOURCES.find(s => s.type === source);
                        return (
                          <span
                            key={source}
                            className="px-2 py-1 bg-[#3E4DE5]/10 text-[#3E4DE5] text-xs rounded-md"
                          >
                            {sourceDef?.name}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            <p className="text-sm text-slate-600">
              Click Finish to complete setup. You can upload data and configure settings anytime.
            </p>
          </div>
        )}

        <DialogFooter>
          {currentStep > 1 && (
            <Button
              variant="outline"
              onClick={() => setCurrentStep(currentStep - 1)}
            >
              Back
            </Button>
          )}
          {currentStep === 1 && (
            <Button
              onClick={handleStep1Complete}
              disabled={
                createSiteMutation.isPending || 
                (!isManual && !odsData) || 
                (isManual && (!odsCode || !manualData.name))
              }
              className="bg-gradient-to-r from-[#3E4DE5] to-[#00C6C6] text-white"
              data-testid="button-wizard-next"
            >
              {createSiteMutation.isPending ? "Creating..." : "Next"}
            </Button>
          )}
          {currentStep === 2 && (
            <Button
              onClick={handleStep2Complete}
              className="bg-gradient-to-r from-[#3E4DE5] to-[#00C6C6] text-white"
              data-testid="button-wizard-next"
            >
              Next
            </Button>
          )}
          {currentStep === 3 && (
            <Button
              onClick={handleFinish}
              disabled={setupConnectorsMutation.isPending}
              className="bg-gradient-to-r from-[#3E4DE5] to-[#00C6C6] text-white"
              data-testid="button-wizard-finish"
            >
              {setupConnectorsMutation.isPending ? "Finishing..." : "Finish"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
