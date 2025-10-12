import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ArrowLeft, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function ResetPasswordPage() {
  const [, setLocation] = useLocation();
  const searchParams = new URLSearchParams(useSearch());
  const token = searchParams.get('token');
  
  const [scrolled, setScrolled] = useState(true);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isResetting, setIsResetting] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!token) {
      toast({
        variant: "destructive",
        title: "Invalid link",
        description: "This password reset link is invalid or has expired.",
      });
      setTimeout(() => setLocation('/login'), 2000);
    }
  }, [token, setLocation, toast]);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast({
        variant: "destructive",
        title: "Passwords don't match",
        description: "Please make sure both passwords match.",
      });
      return;
    }

    if (password.length < 8) {
      toast({
        variant: "destructive",
        title: "Password too short",
        description: "Password must be at least 8 characters long.",
      });
      return;
    }

    setIsResetting(true);
    
    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast({
          variant: "destructive",
          title: "Reset failed",
          description: data.message || 'Could not reset password',
        });
      } else {
        setResetSuccess(true);
        toast({
          title: "Password reset!",
          description: "Your password has been successfully reset.",
        });
        setTimeout(() => setLocation('/login'), 2000);
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: 'An error occurred. Please try again.',
      });
    } finally {
      setIsResetting(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-background">
        <Header scrolled={scrolled} />
        <div className="pt-20 min-h-[calc(100vh-200px)] bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center px-6 py-12">
          <Card className="w-full max-w-md border-border/50 shadow-xl">
            <CardContent className="pt-6 text-center">
              <XCircle className="w-16 h-16 mx-auto text-destructive mb-4" />
              <h3 className="text-lg font-semibold mb-2">Invalid Reset Link</h3>
              <p className="text-sm text-muted-foreground">
                This password reset link is invalid or has expired.
              </p>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  if (resetSuccess) {
    return (
      <div className="min-h-screen bg-background">
        <Header scrolled={scrolled} />
        <div className="pt-20 min-h-[calc(100vh-200px)] bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center px-6 py-12">
          <Card className="w-full max-w-md border-border/50 shadow-xl">
            <CardContent className="pt-6 text-center">
              <CheckCircle2 className="w-16 h-16 mx-auto text-green-500 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Password Reset!</h3>
              <p className="text-sm text-muted-foreground">
                Your password has been successfully reset. Redirecting to login...
              </p>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header scrolled={scrolled} />
      <div className="pt-20 min-h-[calc(100vh-200px)] bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <button
              onClick={() => setLocation("/login")}
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
              data-testid="link-back-to-login"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to login
            </button>
          </div>

          <Card className="border-border/50 shadow-xl">
            <CardHeader className="text-center pb-4">
              <CardTitle className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Reset Password
              </CardTitle>
              <CardDescription>
                Enter your new password
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleResetPassword} data-testid="reset-password-form">
                <div className="space-y-4">
                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-foreground mb-2">
                      New Password
                    </label>
                    <Input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full"
                      data-testid="input-new-password"
                      required
                      minLength={8}
                    />
                  </div>

                  <div>
                    <label htmlFor="confirm-password" className="block text-sm font-medium text-foreground mb-2">
                      Confirm Password
                    </label>
                    <Input
                      id="confirm-password"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full"
                      data-testid="input-confirm-password"
                      required
                      minLength={8}
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-primary to-secondary text-white"
                    size="lg"
                    data-testid="button-reset-password"
                    disabled={isResetting}
                  >
                    {isResetting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Reset password
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
      <Footer />
    </div>
  );
}
