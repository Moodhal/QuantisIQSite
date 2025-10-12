import { useLocation, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ArrowLeft, Construction } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface PlaceholderPageProps {
  title: string;
  description: string;
  expectedFeatures: string[];
}

export function PlaceholderPage({ title, description, expectedFeatures }: PlaceholderPageProps) {
  const [, setLocation] = useLocation();
  const searchParams = new URLSearchParams(useSearch());
  
  const filters = Array.from(searchParams.entries());

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur">
        <div className="flex h-16 items-center px-6 gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation('/app/home')}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Button>
        </div>
      </header>

      <main className="p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <Construction className="h-8 w-8 text-muted-foreground" />
            <div>
              <h1 className="text-3xl font-bold">{title}</h1>
              <p className="text-muted-foreground">{description}</p>
            </div>
          </div>

          {filters.length > 0 && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-sm">Active Filters</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {filters.map(([key, value]) => (
                    <Badge key={key} variant="outline">
                      {key}: {value}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Coming Soon</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                This page is under development. When complete, it will include:
              </p>
              <ul className="space-y-2">
                {expectedFeatures.map((feature, index) => (
                  <li key={index} className="text-sm flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                    {feature}
                  </li>
                ))}
              </ul>
              <div className="pt-4">
                <p className="text-xs text-muted-foreground">
                  Navigation and filter preservation is working correctly. The click from the dashboard was successful.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
