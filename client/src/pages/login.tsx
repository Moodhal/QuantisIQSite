import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ArrowLeft } from "lucide-react";

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const [scrolled, setScrolled] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (data.success) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        setLocation('/app/home');
      } else {
        alert(data.message || 'Login failed');
      }
    } catch (error) {
      alert('Login failed. Please try again.');
    }
  };

  const handleContactClick = () => {
    // Navigate to home, then scroll to contact section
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
              Client Login
            </CardTitle>
            <CardDescription>
              Access your governance dashboard
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} data-testid="login-form">
              <div className="space-y-4">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-foreground mb-2">
                    Email
                  </label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full"
                    data-testid="input-email"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-foreground mb-2">
                    Password
                  </label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full"
                    data-testid="input-password"
                    required
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-primary to-secondary text-white"
                  size="lg"
                  data-testid="button-sign-in"
                >
                  Sign in
                </Button>

                <div className="text-center">
                  <button
                    type="button"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                    data-testid="link-forgot-password"
                  >
                    Forgot password?
                  </button>
                </div>
              </div>
            </form>
          </CardContent>

          <CardFooter className="flex-col space-y-2 pb-6">
            <div className="w-full border-t border-border pt-4">
              <p className="text-sm text-center text-muted-foreground">
                Client access coming soon.
              </p>
              <p className="text-xs text-center text-muted-foreground mt-2">
                This is a placeholder login interface.
              </p>
            </div>
          </CardFooter>
        </Card>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Need access?{" "}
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
