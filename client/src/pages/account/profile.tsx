import { useState, useEffect } from "react";
import { AppShell } from "@/components/app/AppShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Shield, User, Key, QrCode } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function ProfilePage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [name, setName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [disablePassword, setDisablePassword] = useState("");
  const [showQRDialog, setShowQRDialog] = useState(false);
  const [showDisableDialog, setShowDisableDialog] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [secret, setSecret] = useState("");

  const { data: user, isLoading: userLoading } = useQuery<{ user: any }>({
    queryKey: ['/api/auth/me'],
  });

  const updateProfileMutation = useMutation({
    mutationFn: (data: { name: string }) => 
      apiRequest('PUT', '/api/auth/profile', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      toast({ title: "Profile updated successfully" });
    },
    onError: (error: any) => {
      toast({ title: error.message || "Failed to update profile", variant: "destructive" });
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: (data: { currentPassword: string; newPassword: string }) => 
      apiRequest('POST', '/api/auth/change-password', data),
    onSuccess: () => {
      toast({ title: "Password changed successfully" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    },
    onError: (error: any) => {
      toast({ title: error.message || "Failed to change password", variant: "destructive" });
    },
  });

  const setupTwoFactorMutation = useMutation({
    mutationFn: () => apiRequest('POST', '/api/auth/2fa/setup', {}),
    onSuccess: (data: any) => {
      setQrCodeUrl(data.qrCodeUrl);
      setSecret(data.secret);
      setShowQRDialog(true);
    },
    onError: (error: any) => {
      toast({ title: error.message || "Failed to setup 2FA", variant: "destructive" });
    },
  });

  const enableTwoFactorMutation = useMutation({
    mutationFn: (code: string) => 
      apiRequest('POST', '/api/auth/2fa/enable', { code }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      toast({ title: "2FA enabled successfully" });
      setShowQRDialog(false);
      setTwoFactorCode("");
    },
    onError: (error: any) => {
      toast({ title: error.message || "Invalid code", variant: "destructive" });
    },
  });

  const disableTwoFactorMutation = useMutation({
    mutationFn: (password: string) => 
      apiRequest('POST', '/api/auth/2fa/disable', { password }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      toast({ title: "2FA disabled successfully" });
      setShowDisableDialog(false);
      setDisablePassword("");
    },
    onError: (error: any) => {
      toast({ title: error.message || "Failed to disable 2FA", variant: "destructive" });
    },
  });

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    setLocation('/login');
  };

  const handleUpdateProfile = () => {
    if (!name.trim()) {
      toast({ title: "Name is required", variant: "destructive" });
      return;
    }
    updateProfileMutation.mutate({ name });
  };

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword) {
      toast({ title: "All fields are required", variant: "destructive" });
      return;
    }
    if (newPassword.length < 8) {
      toast({ title: "New password must be at least 8 characters", variant: "destructive" });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast({ title: "Passwords do not match", variant: "destructive" });
      return;
    }
    changePasswordMutation.mutate({ currentPassword, newPassword });
  };

  const handleSetupTwoFactor = () => {
    setupTwoFactorMutation.mutate();
  };

  const handleEnableTwoFactor = () => {
    if (!twoFactorCode) {
      toast({ title: "Code is required", variant: "destructive" });
      return;
    }
    enableTwoFactorMutation.mutate(twoFactorCode);
  };

  const handleDisableTwoFactor = () => {
    if (!disablePassword) {
      toast({ title: "Password is required", variant: "destructive" });
      return;
    }
    disableTwoFactorMutation.mutate(disablePassword);
  };

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!userLoading && !user?.user) {
      setLocation('/login');
    }
  }, [userLoading, user, setLocation]);

  // Initialize name from user data
  useEffect(() => {
    if (user?.user?.name && !name) {
      setName(user.user.name);
    }
  }, [user?.user?.name, name]);

  // Wait for auth query to settle before rendering
  if (userLoading) {
    return null;
  }

  if (!user?.user) {
    return null;
  }

  // Feature flag for 2FA (default: false)
  const show2FA = import.meta.env.VITE_SHOW_2FA === 'true';

  return (
    <AppShell user={user.user} onLogout={handleLogout}>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Account Profile</h1>
          <p className="text-muted-foreground">Manage your account settings and security</p>
        </div>

        {/* Personal Information */}
        <Card className="card-brand" data-testid="card-personal-info">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Personal Information
            </CardTitle>
            <CardDescription>Update your personal details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={user.user.email}
                disabled
                data-testid="input-email"
              />
              <p className="text-xs text-muted-foreground">Email cannot be changed</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                data-testid="input-name"
              />
            </div>
            <Button
              onClick={handleUpdateProfile}
              disabled={updateProfileMutation.isPending}
              data-testid="button-update-profile"
            >
              {updateProfileMutation.isPending ? "Updating..." : "Update Profile"}
            </Button>
          </CardContent>
        </Card>

        {/* Change Password */}
        <Card className="card-brand" data-testid="card-change-password">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Key className="h-5 w-5" />
              Change Password
            </CardTitle>
            <CardDescription>Update your account password</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="current-password">Current Password</Label>
              <Input
                id="current-password"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                data-testid="input-current-password"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">New Password</Label>
              <Input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                data-testid="input-new-password"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm New Password</Label>
              <Input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                data-testid="input-confirm-password"
              />
            </div>
            <Button
              onClick={handleChangePassword}
              disabled={changePasswordMutation.isPending}
              data-testid="button-change-password"
            >
              {changePasswordMutation.isPending ? "Changing..." : "Change Password"}
            </Button>
          </CardContent>
        </Card>

        {/* Two-Factor Authentication */}
        {show2FA && (
          <Card className="card-brand" data-testid="card-2fa">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Two-Factor Authentication
              </CardTitle>
              <CardDescription>
                Add an extra layer of security to your account
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {user.user.twoFactorEnabled ? (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="font-medium">2FA is enabled</p>
                      <p className="text-sm text-muted-foreground">
                        Your account is protected with two-factor authentication
                      </p>
                    </div>
                    <div className="h-3 w-3 rounded-full bg-green-500"></div>
                  </div>
                  <Button
                    variant="destructive"
                    onClick={() => setShowDisableDialog(true)}
                    data-testid="button-disable-2fa"
                  >
                    Disable 2FA
                  </Button>
                </div>
              ) : (
                <div>
                  <p className="text-sm text-muted-foreground mb-4">
                    Two-factor authentication is not enabled. Enable it to add an extra layer of security.
                  </p>
                  <Button
                    onClick={handleSetupTwoFactor}
                    disabled={setupTwoFactorMutation.isPending}
                    data-testid="button-setup-2fa"
                  >
                    {setupTwoFactorMutation.isPending ? "Setting up..." : "Enable 2FA"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* QR Code Dialog */}
        {show2FA && (
          <Dialog open={showQRDialog} onOpenChange={setShowQRDialog}>
          <DialogContent data-testid="dialog-qr-code">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <QrCode className="h-5 w-5" />
                Setup Two-Factor Authentication
              </DialogTitle>
              <DialogDescription>
                Scan the QR code with your authenticator app and enter the code to enable 2FA
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {qrCodeUrl && (
                <div className="flex flex-col items-center gap-4">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrCodeUrl)}`}
                    alt="2FA QR Code"
                    className="border rounded-lg"
                    data-testid="img-qr-code"
                  />
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-2">Or enter this code manually:</p>
                    <code className="px-2 py-1 bg-muted rounded text-sm" data-testid="text-secret">
                      {secret}
                    </code>
                  </div>
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="2fa-code">Enter 6-digit code</Label>
                <Input
                  id="2fa-code"
                  type="text"
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value)}
                  placeholder="000000"
                  maxLength={6}
                  data-testid="input-2fa-code"
                />
              </div>
              <Button
                onClick={handleEnableTwoFactor}
                disabled={enableTwoFactorMutation.isPending}
                className="w-full"
                data-testid="button-verify-2fa"
              >
                {enableTwoFactorMutation.isPending ? "Verifying..." : "Verify and Enable"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
        )}

        {/* Disable 2FA Dialog */}
        {show2FA && (
          <Dialog open={showDisableDialog} onOpenChange={setShowDisableDialog}>
          <DialogContent data-testid="dialog-disable-2fa">
            <DialogHeader>
              <DialogTitle>Disable Two-Factor Authentication</DialogTitle>
              <DialogDescription>
                Enter your password to disable 2FA
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="disable-password">Password</Label>
                <Input
                  id="disable-password"
                  type="password"
                  value={disablePassword}
                  onChange={(e) => setDisablePassword(e.target.value)}
                  data-testid="input-disable-password"
                />
              </div>
              <Button
                onClick={handleDisableTwoFactor}
                disabled={disableTwoFactorMutation.isPending}
                variant="destructive"
                className="w-full"
                data-testid="button-confirm-disable-2fa"
              >
                {disableTwoFactorMutation.isPending ? "Disabling..." : "Disable 2FA"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
        )}
      </div>
    </AppShell>
  );
}
