import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { X, ArrowRight, Check } from "lucide-react";

interface TourStep {
  id: string;
  title: string;
  content: string;
  target?: string;
}

interface TourSystemProps {
  tourId: string;
  steps: TourStep[];
  onComplete?: () => void;
}

export function TourSystem({ tourId, steps, onComplete }: TourSystemProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const tourSeen = localStorage.getItem(`tour_seen_${tourId}`);
    if (!tourSeen) {
      setIsVisible(true);
    }
  }, [tourId]);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleComplete = () => {
    localStorage.setItem(`tour_seen_${tourId}`, 'true');
    setIsVisible(false);
    onComplete?.();
  };

  const handleSkip = () => {
    localStorage.setItem(`tour_seen_${tourId}`, 'true');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  const step = steps[currentStep];

  return (
    <div className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm flex items-center justify-center p-4">
      <Card className="max-w-md w-full shadow-2xl border-2 border-[#3E4DE5]/20">
        <CardContent className="pt-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h3 className="text-lg font-semibold mb-1" data-testid={`tour-step-${currentStep + 1}`}>
                {step.title}
              </h3>
              <div className="flex gap-1 mb-3">
                {steps.map((_, idx) => (
                  <div
                    key={idx}
                    className={`h-1 flex-1 rounded-full transition-colors ${
                      idx <= currentStep
                        ? 'bg-gradient-to-r from-[#3E4DE5] to-[#00C6C6]'
                        : 'bg-slate-200'
                    }`}
                  />
                ))}
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleSkip}
              className="ml-2"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <p className="text-sm text-muted-foreground mb-6">
            {step.content}
          </p>

          <div className="flex items-center justify-between">
            <div className="text-xs text-muted-foreground">
              Step {currentStep + 1} of {steps.length}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleSkip} size="sm">
                Skip tour
              </Button>
              <Button 
                onClick={handleNext}
                size="sm"
                className="bg-gradient-to-r from-[#3E4DE5] to-[#00C6C6] text-white"
              >
                {currentStep < steps.length - 1 ? (
                  <>
                    Next <ArrowRight className="h-4 w-4 ml-1" />
                  </>
                ) : (
                  <>
                    Done <Check className="h-4 w-4 ml-1" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function TourTrigger({ tourId, onStart }: { tourId: string; onStart: () => void }) {
  const [tourSeen, setTourSeen] = useState(false);

  useEffect(() => {
    const seen = localStorage.getItem(`tour_seen_${tourId}`);
    setTourSeen(!!seen);
  }, [tourId]);

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => {
        if (tourSeen) {
          localStorage.removeItem(`tour_seen_${tourId}`);
        }
        onStart();
      }}
      data-testid="tour-trigger"
    >
      Show me around
    </Button>
  );
}
