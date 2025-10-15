import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const [scrolled, setScrolled] = useState(true);
  const { toast } = useToast();

  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [require2FA, setRequire2FA] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Register state
  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);

  // Forgot password state
  const [forgotEmail, setForgotEmail] = useState("");
  const [isSendingReset, setIsSendingReset] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ 
          email: loginEmail, 
          password: loginPassword,
          ...(totpCode && { totpCode })
        }),
      });

      const data = await response.json();

      // Check if 2FA is required
      if (data.require2FA) {
        setRequire2FA(true);
        toast({
          title: "2FA Required",
          description: data.message || "Please enter your 6-digit code from your authenticator app",
        });
        return;
      }

      if (!data.ok) {
        toast({
          variant: "destructive",
          title: "Login failed",
          description: data.message || 'Invalid credentials',
        });
        // Reset 2FA state on error
        setRequire2FA(false);
        setTotpCode("");
      } else {
        toast({
          title: "Welcome back!",
          description: "Redirecting to dashboard...",
        });
        setTimeout(() => setLocation('/discover/overview'), 500);
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Login failed",
        description: 'An error occurred. Please try again.',
      });
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsRegistering(true);
    
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ 
          name: registerName, 
          email: registerEmail, 
          password: registerPassword 
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast({
          variant: "destructive",
          title: "Registration failed",
          description: data.message || 'Could not create account',
        });
      } else {
        toast({
          title: "Account created!",
          description: data.message || "Please check your email to verify your account.",
        });
        
        // Show verify URL in dev mode
        if (data.verifyUrl) {
          console.log('Verify URL:', data.verifyUrl);
        }
        
        // Clear form
        setRegisterName("");
        setRegisterEmail("");
        setRegisterPassword("");
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Registration failed",
        description: 'An error occurred. Please try again.',
      });
    } finally {
      setIsRegistering(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSendingReset(true);
    
    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast({
          variant: "destructive",
          title: "Error",
          description: data.message || 'Could not send reset email',
        });
      } else {
        toast({
          title: "Email sent!",
          description: data.message || "Check your email for reset instructions.",
        });
        
        // Show reset URL in dev mode
        if (data.resetUrl) {
          console.log('Reset URL:', data.resetUrl);
        }
        
        setForgotEmail("");
        setShowForgotPassword(false);
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: 'An error occurred. Please try again.',
      });
    } finally {
      setIsSendingReset(false);
    }
  };

  const handleContactClick = () => {
    setLocation("/");
    setTimeout(() => {
      const contactSection = document.getElementById("contact");
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: "smooth" });
        setTimeout(() => {
          const nameInput = document.querySelector<HTMLInputElement>('[name="name"]');
          if (nameInput) nameInput.focus();
        }, 500);
      }
    }, 100);
  };

  if (showForgotPassword) {
    return (
      <div className="min-h-screen bg-background">
        <Header scrolled={scrolled} />
        <div className="pt-20 min-h-[calc(100vh-200px)] bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <button
                onClick={() => setShowForgotPassword(false)}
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
                  Enter your email to receive a reset link
                </CardDescription>
              </CardHeader>

              <CardContent>
                <form onSubmit={handleForgotPassword} data-testid="forgot-password-form">
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="forgot-email" className="block text-sm font-medium text-foreground mb-2">
                        Email
                      </label>
                      <Input
                        id="forgot-email"
                        type="email"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full"
                        data-testid="input-forgot-email"
                        required
                      />
                    </div>

                    <Button
                      type="submit"
                      className="w-full bg-gradient-to-r from-primary to-secondary text-white"
                      size="lg"
                      data-testid="button-send-reset"
                      disabled={isSendingReset}
                    >
                      {isSendingReset && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Send reset link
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

  return (
    <div className="min-h-screen bg-background">
      <Header scrolled={scrolled} />
      <div className="pt-20 min-h-[calc(100vh-200px)] bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <button
              onClick={() => setLocation("/")}
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
              data-testid="link-back-to-site"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to site
            </button>
          </div>

          <Card className="border-border/50 shadow-xl">
            <CardHeader className="text-center pb-4">
              <CardTitle className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Welcome to QuantisIQ
              </CardTitle>
              <CardDescription>
                Access your governance platform
              </CardDescription>
            </CardHeader>

            <CardContent>
              <Tabs defaultValue="login" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="login" data-testid="tab-login">Login</TabsTrigger>
                  <TabsTrigger value="register" data-testid="tab-register">Register</TabsTrigger>
                </TabsList>

                <TabsContent value="login">
                  <form onSubmit={handleLogin} data-testid="login-form">
                    <div className="space-y-4">
                      <div>
                        <label htmlFor="login-email" className="block text-sm font-medium text-foreground mb-2">
                          Email
                        </label>
                        <Input
                          id="login-email"
                          type="email"
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full"
                          data-testid="input-login-email"
                          required
                        />
                      </div>

                      <div>
                        <label htmlFor="login-password" className="block text-sm font-medium text-foreground mb-2">
                          Password
                        </label>
                        <Input
                          id="login-password"
                          type="password"
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full"
                          data-testid="input-login-password"
                          required
                        />
                      </div>

                      {require2FA && (
                        <div>
                          <label htmlFor="totp-code" className="block text-sm font-medium text-foreground mb-2">
                            2FA Code
                          </label>
                          <Input
                            id="totp-code"
                            type="text"
                            value={totpCode}
                            onChange={(e) => setTotpCode(e.target.value)}
                            placeholder="000000"
                            maxLength={6}
                            className="w-full"
                            data-testid="input-totp-code"
                            required
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            Enter the 6-digit code from your authenticator app
                          </p>
                        </div>
                      )}

                      <Button
                        type="submit"
                        className="w-full bg-gradient-to-r from-primary to-secondary text-white"
                        size="lg"
                        data-testid="button-sign-in"
                        disabled={isLoggingIn}
                      >
                        {isLoggingIn && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Sign in
                      </Button>

                      <div className="text-center">
                        <button
                          type="button"
                          onClick={() => setShowForgotPassword(true)}
                          className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                          data-testid="link-forgot-password"
                        >
                          Forgot password?
                        </button>
                      </div>
                    </div>
                  </form>
                </TabsContent>

                <TabsContent value="register">
                  <form onSubmit={handleRegister} data-testid="register-form">
                    <div className="space-y-4">
                      <div>
                        <label htmlFor="register-name" className="block text-sm font-medium text-foreground mb-2">
                          Full Name
                        </label>
                        <Input
                          id="register-name"
                          type="text"
                          value={registerName}
                          onChange={(e) => setRegisterName(e.target.value)}
                          placeholder="John Doe"
                          className="w-full"
                          data-testid="input-register-name"
                          required
                        />
                      </div>

                      <div>
                        <label htmlFor="register-email" className="block text-sm font-medium text-foreground mb-2">
                          Email
                        </label>
                        <Input
                          id="register-email"
                          type="email"
                          value={registerEmail}
                          onChange={(e) => setRegisterEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full"
                          data-testid="input-register-email"
                          required
                        />
                      </div>

                      <div>
                        <label htmlFor="register-password" className="block text-sm font-medium text-foreground mb-2">
                          Password
                        </label>
                        <Input
                          id="register-password"
                          type="password"
                          value={registerPassword}
                          onChange={(e) => setRegisterPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full"
                          data-testid="input-register-password"
                          required
                          minLength={8}
                        />
                      </div>

                      <Button
                        type="submit"
                        className="w-full bg-gradient-to-r from-primary to-secondary text-white"
                        size="lg"
                        data-testid="button-register"
                        disabled={isRegistering}
                      >
                        {isRegistering && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Create account
                      </Button>
                    </div>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>

            <CardFooter className="flex-col space-y-2 pb-6">
              <div className="w-full border-t border-border pt-4">
                <p className="text-sm text-center text-muted-foreground">
                  For demo: Use <span className="font-mono text-xs">admin@nwlondonpcn.nhs.uk</span> with password <span className="font-mono text-xs">password123</span>
                </p>
              </div>
            </CardFooter>
          </Card>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Need help?{" "}
            <button
              onClick={handleContactClick}
              className="text-primary hover:text-primary/80 transition-colors duration-200 font-medium"
              data-testid="link-contact-us"
            >
              Contact us
            </button>
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
}
