import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { type Site, type DeploymentContext, insertContactSchema, registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema, cohortHousebound, cohortCarers, cohortVeterans, cohortAis, cohortRadf, cohortHomelessness, cohortAsylumRefugee, cohortLdAhc, cohortCareHomeQa, opsAppointments, opsTelephony, opsNhsApp, cohortFacts } from "@shared/schema";
import { scanAndImport } from "./lib/ingest";
import { getWorkforceDetailed, getWorkforceHigh, getWorkforceIndividual } from "./lib/workforce";
import { getOdsPractice, searchOdsPractices, getActivePractices } from "./lib/ods";
import { detectMonthFromText, detectMonthFromFilename, parseArdensSections, mapToFacts, extractDenominator, pickPositiveCount } from "./lib/ardens";
import { fromZodError } from "zod-validation-error";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import fetch from "node-fetch";
import { db } from "./db";
import { eq, and, desc, sql as sqlDrizzle } from "drizzle-orm";
import { promises as fs } from "fs";
import * as fsSync from "fs";
import path from "path";
import multer from "multer";
import { parse as parseCsv } from "csv-parse/sync";

const JWT_SECRET = process.env.JWT_SECRET || "quantisiq-dev-secret-key-change-in-production";
const IS_DEV = process.env.APP_ENV !== "prod" && process.env.NODE_ENV !== "production";

// Multer upload middleware for file uploads
const upload = multer({ 
  storage: multer.memoryStorage(), 
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Helper function to generate secure token
  const generateToken = () => crypto.randomBytes(32).toString('hex');

  // Simple rate limiter (5 attempts per minute per IP)
  const loginAttempts = new Map<string, { count: number; resetAt: number }>();
  
  const checkRateLimit = (ip: string): boolean => {
    const now = Date.now();
    const attempt = loginAttempts.get(ip);
    
    if (!attempt || now > attempt.resetAt) {
      loginAttempts.set(ip, { count: 1, resetAt: now + 60000 }); // 1 minute
      return true;
    }
    
    if (attempt.count >= 5) {
      return false;
    }
    
    attempt.count++;
    return true;
  };

  // Registration
  app.post("/api/auth/register", async (req, res) => {
    try {
      // Validate input
      const validation = registerSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          ok: false, 
          message: fromZodError(validation.error).toString() 
        });
      }

      const { email, password, name } = validation.data;

      // Check if email already exists
      const existing = await storage.getPlatformUserByEmail(email);
      if (existing) {
        return res.status(400).json({ 
          ok: false, 
          message: "Email already registered" 
        });
      }

      // Hash password with bcrypt cost 12
      const passwordHash = await bcrypt.hash(password, 12);

      // Create user
      const user = await storage.createPlatformUser({
        email,
        name: name || null,
        passwordHash,
        role: 'ORG_ADMIN',
        orgId: null, // Will be set later when user creates/joins org
      });

      // Generate verification token (expires in 7 days)
      const token = generateToken();
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);

      await storage.createAuthToken({
        userId: user.id,
        type: 'verify',
        token,
        expiresAt,
      });

      // In dev mode, return verifyUrl for easy testing
      const verifyUrl = `/verify?token=${token}`;
      
      res.json({
        ok: true,
        message: "Registration successful. Please verify your email.",
        ...(IS_DEV && { verifyUrl })
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ ok: false, message: "Registration failed" });
    }
  });

  // Login with sessions, rate limiting, and account lockout
  app.post("/api/auth/login", async (req, res) => {
    try {
      // Rate limiting: 5 attempts per minute per IP
      const ip = req.ip || req.socket.remoteAddress || 'unknown';
      if (!checkRateLimit(ip)) {
        return res.status(429).json({ 
          ok: false, 
          message: "Too many login attempts. Please try again in a minute." 
        });
      }

      // Validate input
      const validation = loginSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          ok: false, 
          message: fromZodError(validation.error).toString() 
        });
      }

      const { email, password } = validation.data;
      const user = await storage.getPlatformUserByEmail(email);
      
      if (!user) {
        return res.status(401).json({ ok: false, message: "Invalid credentials" });
      }

      // Check if account is locked
      if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
        const minutesLeft = Math.ceil((new Date(user.lockedUntil).getTime() - Date.now()) / 60000);
        return res.status(403).json({ 
          ok: false, 
          message: `Account locked. Try again in ${minutesLeft} minute${minutesLeft !== 1 ? 's' : ''}.` 
        });
      }

      // Verify password (constant-time comparison via bcrypt)
      const validPassword = await bcrypt.compare(password, user.passwordHash);
      
      if (!validPassword) {
        // Increment failed login attempts
        const failedAttempts = (user.failedLoginAttempts || 0) + 1;
        const updates: Partial<typeof user> = { failedLoginAttempts: failedAttempts };
        
        // Lock account after 10 failed attempts (15 minutes)
        if (failedAttempts >= 10) {
          const lockUntil = new Date();
          lockUntil.setMinutes(lockUntil.getMinutes() + 15);
          updates.lockedUntil = lockUntil;
        }
        
        await storage.updatePlatformUser(user.id, updates);
        
        return res.status(401).json({ ok: false, message: "Invalid credentials" });
      }

      // Check if 2FA is enabled
      if (user.twoFactorEnabled && user.twoFactorSecret) {
        const { totpCode } = req.body;

        if (!totpCode) {
          // 2FA required but code not provided
          return res.status(200).json({ 
            ok: false, 
            require2FA: true,
            message: "2FA code required" 
          });
        }

        // Verify TOTP code
        const { TOTP } = await import('otpauth');
        const totp = new TOTP({
          issuer: 'QuantisIQ',
          label: user.email,
          algorithm: 'SHA1',
          digits: 6,
          period: 30,
          secret: user.twoFactorSecret
        });

        const delta = totp.validate({ token: totpCode, window: 1 });

        if (delta === null) {
          return res.status(401).json({ 
            ok: false, 
            require2FA: true,
            message: "Invalid 2FA code" 
          });
        }
      }

      // Reset failed attempts on successful login
      if (user.failedLoginAttempts > 0 || user.lockedUntil) {
        await storage.updatePlatformUser(user.id, { 
          failedLoginAttempts: 0, 
          lockedUntil: null 
        });
      }

      // Create session
      req.session.userId = user.id;
      req.session.role = user.role;
      req.session.orgId = user.orgId;

      // Don't send password hash to client
      const { passwordHash: _, twoFactorSecret: __, ...userWithoutPassword } = user;

      res.json({
        ok: true,
        user: userWithoutPassword,
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ ok: false, message: "Login failed" });
    }
  });

  // Logout
  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ ok: false, message: "Logout failed" });
      }
      res.clearCookie('qiq_session');
      res.json({ ok: true, message: "Logged out successfully" });
    });
  });

  // Forgot password
  app.post("/api/auth/forgot-password", async (req, res) => {
    try {
      const validation = forgotPasswordSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          ok: false, 
          message: fromZodError(validation.error).toString() 
        });
      }

      const { email } = validation.data;
      const user = await storage.getPlatformUserByEmail(email);

      // Always return success (don't leak user existence)
      if (!user) {
        return res.json({ 
          ok: true, 
          message: "If that email exists, a reset link has been sent." 
        });
      }

      // Generate reset token (expires in 1 hour)
      const token = generateToken();
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 1);

      await storage.createAuthToken({
        userId: user.id,
        type: 'reset',
        token,
        expiresAt,
      });

      // In dev mode, return resetUrl for easy testing
      const resetUrl = `/reset-password?token=${token}`;
      
      res.json({
        ok: true,
        message: "If that email exists, a reset link has been sent.",
        ...(IS_DEV && { resetUrl })
      });
    } catch (error) {
      console.error("Forgot password error:", error);
      res.status(500).json({ ok: false, message: "Password reset request failed" });
    }
  });

  // Reset password
  app.post("/api/auth/reset-password", async (req, res) => {
    try {
      const validation = resetPasswordSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          ok: false, 
          message: fromZodError(validation.error).toString() 
        });
      }

      const { token, newPassword } = validation.data;
      
      // Get and validate token
      const authToken = await storage.getAuthToken(token);
      
      if (!authToken || authToken.type !== 'reset') {
        return res.status(400).json({ ok: false, message: "Invalid or expired reset token" });
      }

      if (new Date(authToken.expiresAt) < new Date()) {
        return res.status(400).json({ ok: false, message: "Reset token has expired" });
      }

      // Hash new password with bcrypt cost 12
      const passwordHash = await bcrypt.hash(newPassword, 12);

      // Update user password
      await storage.updatePlatformUser(authToken.userId, { passwordHash });

      // Consume the token
      await storage.consumeAuthToken(authToken.id);

      res.json({
        ok: true,
        message: "Password reset successful. You can now log in with your new password."
      });
    } catch (error) {
      console.error("Reset password error:", error);
      res.status(500).json({ ok: false, message: "Password reset failed" });
    }
  });

  // Email verification
  app.get("/verify", async (req, res) => {
    try {
      const token = req.query.token as string;
      
      if (!token) {
        return res.redirect('/login?error=invalid_token');
      }

      // Get and validate token
      const authToken = await storage.getAuthToken(token);
      
      if (!authToken || authToken.type !== 'verify') {
        return res.redirect('/login?error=invalid_token');
      }

      if (new Date(authToken.expiresAt) < new Date()) {
        return res.redirect('/login?error=token_expired');
      }

      // Mark email as verified
      await storage.updatePlatformUser(authToken.userId, { 
        emailVerifiedAt: new Date() 
      });

      // Consume the token
      await storage.consumeAuthToken(authToken.id);

      // Redirect to login with verified flag
      res.redirect('/login?verified=1');
    } catch (error) {
      console.error("Verification error:", error);
      res.redirect('/login?error=verification_failed');
    }
  });

  // Get current user (session-based)
  app.get("/api/auth/me", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ ok: false, message: "Not authenticated" });
      }

      const user = await storage.getPlatformUserById(req.session.userId);
      if (!user) {
        return res.status(401).json({ ok: false, message: "User not found" });
      }

      const org = user.orgId ? await storage.getOrgById(user.orgId) : null;
      const { passwordHash: _, ...userWithoutPassword } = user;
      
      res.json({ 
        ok: true, 
        user: { 
          ...userWithoutPassword, 
          org,
          email_verified: !!user.emailVerifiedAt 
        } 
      });
    } catch (error) {
      res.status(401).json({ ok: false, message: "Session invalid" });
    }
  });

  // Platform API routes (require auth via session)
  const authMiddleware = (req: any, res: any, next: any) => {
    if (!req.session.userId) {
      return res.status(401).json({ ok: false, message: "Not authenticated" });
    }
    req.user = { 
      userId: req.session.userId, 
      role: req.session.role,
      orgId: req.session.orgId 
    };
    next();
  };

  // Update profile (name)
  app.put("/api/auth/profile", authMiddleware, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { name } = req.body;

      if (!name || name.trim().length < 2) {
        return res.status(400).json({ ok: false, message: "Name must be at least 2 characters" });
      }

      await storage.updatePlatformUser(userId, { name: name.trim() });

      res.json({
        ok: true,
        message: "Profile updated successfully"
      });
    } catch (error) {
      console.error("Profile update error:", error);
      res.status(500).json({ ok: false, message: "Profile update failed" });
    }
  });

  // Change password
  app.post("/api/auth/change-password", authMiddleware, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { currentPassword, newPassword } = req.body;

      if (!currentPassword || !newPassword) {
        return res.status(400).json({ ok: false, message: "Current and new passwords are required" });
      }

      if (newPassword.length < 8) {
        return res.status(400).json({ ok: false, message: "New password must be at least 8 characters" });
      }

      const user = await storage.getPlatformUserById(userId);
      
      if (!user) {
        return res.status(404).json({ ok: false, message: "User not found" });
      }

      // Verify current password
      const passwordValid = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!passwordValid) {
        return res.status(401).json({ ok: false, message: "Current password is incorrect" });
      }

      // Hash new password with bcrypt cost 12
      const passwordHash = await bcrypt.hash(newPassword, 12);

      // Update password
      await storage.updatePlatformUser(userId, { passwordHash });

      res.json({
        ok: true,
        message: "Password changed successfully"
      });
    } catch (error) {
      console.error("Password change error:", error);
      res.status(500).json({ ok: false, message: "Password change failed" });
    }
  });

  // 2FA: Setup (generate secret and QR code)
  app.post("/api/auth/2fa/setup", authMiddleware, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const user = await storage.getPlatformUserById(userId);
      
      if (!user) {
        return res.status(404).json({ ok: false, message: "User not found" });
      }

      // Import OTPAuth
      const { TOTP } = await import('otpauth');

      // Generate new secret
      const secret = new TOTP({
        issuer: 'QuantisIQ',
        label: user.email,
        algorithm: 'SHA1',
        digits: 6,
        period: 30
      });

      // Store secret temporarily (not enabled yet)
      await storage.updatePlatformUser(userId, {
        twoFactorSecret: secret.secret.base32
      });

      // Generate QR code URL
      const otpauthUrl = secret.toString();

      res.json({
        ok: true,
        secret: secret.secret.base32,
        qrCodeUrl: otpauthUrl
      });
    } catch (error) {
      console.error("2FA setup error:", error);
      res.status(500).json({ ok: false, message: "2FA setup failed" });
    }
  });

  // 2FA: Enable (verify code and enable)
  app.post("/api/auth/2fa/enable", authMiddleware, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { code } = req.body;

      if (!code) {
        return res.status(400).json({ ok: false, message: "Code is required" });
      }

      const user = await storage.getPlatformUserById(userId);
      
      if (!user || !user.twoFactorSecret) {
        return res.status(400).json({ ok: false, message: "2FA not set up" });
      }

      // Import OTPAuth
      const { TOTP } = await import('otpauth');

      // Verify the code
      const totp = new TOTP({
        issuer: 'QuantisIQ',
        label: user.email,
        algorithm: 'SHA1',
        digits: 6,
        period: 30,
        secret: user.twoFactorSecret
      });

      const delta = totp.validate({ token: code, window: 1 });

      if (delta === null) {
        return res.status(400).json({ ok: false, message: "Invalid code" });
      }

      // Enable 2FA
      await storage.updatePlatformUser(userId, {
        twoFactorEnabled: true
      });

      res.json({
        ok: true,
        message: "2FA enabled successfully"
      });
    } catch (error) {
      console.error("2FA enable error:", error);
      res.status(500).json({ ok: false, message: "2FA enable failed" });
    }
  });

  // 2FA: Disable
  app.post("/api/auth/2fa/disable", authMiddleware, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { password } = req.body;

      if (!password) {
        return res.status(400).json({ ok: false, message: "Password is required" });
      }

      const user = await storage.getPlatformUserById(userId);
      
      if (!user) {
        return res.status(404).json({ ok: false, message: "User not found" });
      }

      // Verify password
      const passwordValid = await bcrypt.compare(password, user.passwordHash);
      if (!passwordValid) {
        return res.status(401).json({ ok: false, message: "Invalid password" });
      }

      // Disable 2FA and remove secret
      await storage.updatePlatformUser(userId, {
        twoFactorEnabled: false,
        twoFactorSecret: null
      });

      res.json({
        ok: true,
        message: "2FA disabled successfully"
      });
    } catch (error) {
      console.error("2FA disable error:", error);
      res.status(500).json({ ok: false, message: "2FA disable failed" });
    }
  });

  app.get("/api/programmes", authMiddleware, async (req: any, res) => {
    const programmes = await storage.getAllProgrammes(req.user.orgId);
    res.json({ success: true, data: programmes });
  });

  app.get("/api/hazards", authMiddleware, async (req: any, res) => {
    const hazards = await storage.getAllHazards(req.user.orgId);
    res.json({ success: true, data: hazards });
  });

  app.get("/api/vendors", authMiddleware, async (req: any, res) => {
    const vendors = await storage.getAllVendors(req.user.orgId);
    res.json({ success: true, data: vendors });
  });

  app.get("/api/sites", authMiddleware, async (req: any, res) => {
    const sites = await storage.getAllSites(req.user.orgId);
    res.json({ success: true, data: sites });
  });

  // ODS lookup - fetches from NHS Digital ODS API
  app.get("/api/ods-lookup/:odsCode", authMiddleware, async (req: any, res) => {
    const { odsCode } = req.params;
    
    try {
      const nhsApiUrl = `https://directory.spineservices.nhs.uk/ORD/2-0-0/organisations/${odsCode.toUpperCase()}`;
      console.log(`Fetching ODS data from: ${nhsApiUrl}`);
      
      const response = await fetch(nhsApiUrl);
      console.log(`NHS API response status: ${response.status}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          console.log(`ODS code ${odsCode} not found in NHS database`);
          return res.status(404).json({ 
            success: false, 
            message: 'ODS code not found' 
          });
        }
        throw new Error(`NHS API returned status ${response.status}`);
      }
      
      const nhsData: any = await response.json();
      console.log('NHS API response data:', JSON.stringify(nhsData, null, 2));
      
      // Extract address components
      const location = nhsData.Organisation?.GeoLoc?.Location;
      const addressParts = [
        location?.AddrLn1,
        location?.AddrLn2,
        location?.Town,
        location?.County
      ].filter(Boolean);
      
      const data = {
        odsCode: nhsData.Organisation?.OrgId?.extension || odsCode.toUpperCase(),
        name: nhsData.Organisation?.Name || '',
        address: addressParts.join(', '),
        postcode: location?.PostCode || ''
      };
      
      console.log('Returning ODS data:', data);
      res.json({ success: true, data });
    } catch (error) {
      console.error('ODS lookup error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Error fetching ODS data' 
      });
    }
  });

  // Create site
  app.post("/api/sites", authMiddleware, async (req: any, res) => {
    try {
      const site = await storage.createSite({
        ...req.body,
        orgId: req.user.orgId
      });
      res.json({ success: true, data: site });
    } catch (error) {
      console.error('Error creating site:', error);
      res.status(500).json({ success: false, message: 'Failed to create site' });
    }
  });

  // Update site by ODS code
  app.put("/api/sites/:id", authMiddleware, async (req: any, res) => {
    try {
      const odsCode = req.params.id;
      
      // Find site by ODS code (verify it belongs to user's org)
      const site = await storage.getSiteByOdsCode(odsCode, req.user.orgId);
      
      if (!site) {
        return res.status(404).json({ success: false, message: 'Site not found' });
      }

      const updated = await storage.updateSite(site.id, req.body);
      res.json({ success: true, data: updated });
    } catch (error) {
      console.error('Error updating site:', error);
      res.status(500).json({ success: false, message: 'Failed to update site' });
    }
  });

  // Delete site by ODS code
  app.delete("/api/sites/:id", authMiddleware, async (req: any, res) => {
    try {
      const odsCode = req.params.id;
      
      // Find site by ODS code (verify it belongs to user's org)
      const site = await storage.getSiteByOdsCode(odsCode, req.user.orgId);
      
      if (!site) {
        return res.status(404).json({ success: false, message: 'Site not found' });
      }

      // Delete related records first to avoid foreign key constraint violations
      await storage.deleteSiteRelatedData(site.id);
      await storage.deleteSite(site.id);
      
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting site:', error);
      res.status(500).json({ success: false, message: 'Failed to delete site' });
    }
  });

  // ============================================================================
  // DEPLOYMENT CONTEXT & SITES MANAGEMENT
  // ============================================================================

  // Get sites for an organization
  app.get("/api/org/:orgId/sites", authMiddleware, async (req: any, res) => {
    try {
      // Verify user has access to this org
      if (req.user.orgId !== req.params.orgId) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }

      const sites = await storage.getAllSites(req.params.orgId);
      res.json({ success: true, data: sites });
    } catch (error) {
      console.error('Error fetching sites:', error);
      res.status(500).json({ success: false, message: 'Failed to fetch sites' });
    }
  });

  // Create site for an organization
  app.post("/api/org/:orgId/sites", authMiddleware, async (req: any, res) => {
    try {
      // Verify user has access to this org
      if (req.user.orgId !== req.params.orgId) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }

      const site = await storage.createSite({
        orgId: req.params.orgId,
        odsCode: req.body.siteOdsCode || req.body.odsCode,
        name: req.body.name,
        address: req.body.address,
        postcode: req.body.postcode,
        isActive: req.body.isActive ?? true,
        inDeploymentScope: req.body.inDeploymentScope ?? false
      });
      
      res.json({ success: true, data: site });
    } catch (error) {
      console.error('Error creating site:', error);
      res.status(500).json({ success: false, message: 'Failed to create site' });
    }
  });

  // Update site by ID
  app.patch("/api/site/:siteId", authMiddleware, async (req: any, res) => {
    try {
      // Verify site belongs to user's org
      const site = await storage.getSiteById(req.params.siteId);
      if (!site || site.orgId !== req.user.orgId) {
        return res.status(404).json({ success: false, message: 'Site not found' });
      }

      // Update only provided fields
      const updates: Partial<Site> = {};
      if (req.body.name !== undefined) updates.name = req.body.name;
      if (req.body.address !== undefined) updates.address = req.body.address;
      if (req.body.postcode !== undefined) updates.postcode = req.body.postcode;
      if (req.body.isActive !== undefined) updates.isActive = req.body.isActive;
      if (req.body.inDeploymentScope !== undefined) updates.inDeploymentScope = req.body.inDeploymentScope;

      const updated = await storage.updateSite(req.params.siteId, updates);

      // Sync deployment context selectedSiteIds when scope changes
      if (req.body.inDeploymentScope !== undefined) {
        let context = await storage.getDeploymentContext(site.orgId);
        if (!context) {
          context = await storage.createDeploymentContext(site.orgId);
        }

        const currentSelectedIds = context.selectedSiteIds || [];
        let newSelectedIds: string[];

        if (req.body.inDeploymentScope) {
          // Add site to scope if not already there
          if (!currentSelectedIds.includes(req.params.siteId)) {
            newSelectedIds = [...currentSelectedIds, req.params.siteId];
          } else {
            newSelectedIds = currentSelectedIds;
          }
        } else {
          // Remove site from scope
          newSelectedIds = currentSelectedIds.filter(id => id !== req.params.siteId);
        }

        await storage.updateDeploymentContext(site.orgId, { selectedSiteIds: newSelectedIds });
      }

      res.json({ success: true, data: updated });
    } catch (error) {
      console.error('Error updating site:', error);
      res.status(500).json({ success: false, message: 'Failed to update site' });
    }
  });

  // Get deployment context for an organization
  app.get("/api/deployment/:orgId", authMiddleware, async (req: any, res) => {
    try {
      // Verify user has access to this org
      if (req.user.orgId !== req.params.orgId) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }

      let context = await storage.getDeploymentContext(req.params.orgId);
      
      // Create default context if it doesn't exist
      if (!context) {
        context = await storage.createDeploymentContext(req.params.orgId);
      }

      res.json({ success: true, data: context });
    } catch (error) {
      console.error('Error fetching deployment context:', error);
      res.status(500).json({ success: false, message: 'Failed to fetch deployment context' });
    }
  });

  // Update deployment context for an organization
  app.patch("/api/deployment/:orgId", authMiddleware, async (req: any, res) => {
    try {
      // Verify user has access to this org
      if (req.user.orgId !== req.params.orgId) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }

      // Ensure context exists
      let context = await storage.getDeploymentContext(req.params.orgId);
      if (!context) {
        context = await storage.createDeploymentContext(req.params.orgId);
      }

      // Update only provided fields
      const updates: Partial<Pick<DeploymentContext, 'selectedSiteIds' | 'activeSiteId'>> = {};
      if (req.body.selectedSiteIds !== undefined) updates.selectedSiteIds = req.body.selectedSiteIds;
      if (req.body.activeSiteId !== undefined) updates.activeSiteId = req.body.activeSiteId;

      const updated = await storage.updateDeploymentContext(req.params.orgId, updates);
      res.json({ success: true, data: updated });
    } catch (error) {
      console.error('Error updating deployment context:', error);
      res.status(500).json({ success: false, message: 'Failed to update deployment context' });
    }
  });

  // Get connectors for a site
  app.get("/api/sites/:siteId/connectors", authMiddleware, async (req: any, res) => {
    try {
      // Verify site belongs to user's org
      const site = await storage.getSiteById(req.params.siteId);
      if (!site || site.orgId !== req.user.orgId) {
        return res.status(404).json({ success: false, message: 'Site not found' });
      }

      const connectors = await storage.getConnectorsBySite(req.params.siteId);
      res.json({ success: true, data: connectors });
    } catch (error) {
      console.error('Error fetching connectors:', error);
      res.status(500).json({ success: false, message: 'Failed to fetch connectors' });
    }
  });

  // Create or update connector
  app.post("/api/sites/:siteId/connectors", authMiddleware, async (req: any, res) => {
    try {
      // Verify site belongs to user's org
      const site = await storage.getSiteById(req.params.siteId);
      if (!site || site.orgId !== req.user.orgId) {
        return res.status(404).json({ success: false, message: 'Site not found' });
      }

      // Check if connector already exists
      const existing = await storage.getConnector(req.params.siteId, req.body.type);
      
      if (existing) {
        // Update existing
        const updated = await storage.updateConnector(existing.id, {
          status: req.body.status,
          metadata: req.body.metadata,
          lastRefreshAt: req.body.status === 'MANUAL' ? new Date() : existing.lastRefreshAt
        });
        res.json({ success: true, data: updated });
      } else {
        // Create new
        const connector = await storage.createConnector({
          siteId: req.params.siteId,
          type: req.body.type,
          status: req.body.status,
          metadata: req.body.metadata,
          lastRefreshAt: req.body.status === 'MANUAL' ? new Date() : null,
          nextRefreshAt: null
        });
        res.json({ success: true, data: connector });
      }
    } catch (error) {
      console.error('Error creating connector:', error);
      res.status(500).json({ success: false, message: 'Failed to create connector' });
    }
  });

  // Upload data to connector
  app.post("/api/connectors/:id/upload", authMiddleware, async (req: any, res) => {
    try {
      // Get connector and verify access
      const connector = await storage.getConnector(req.body.siteId, req.body.connectorType);
      if (!connector || connector.id !== req.params.id) {
        return res.status(404).json({ success: false, message: 'Connector not found' });
      }

      // Verify site belongs to user's org
      const site = await storage.getSiteById(connector.siteId);
      if (!site || site.orgId !== req.user.orgId) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }

      // Parse CSV data and create data points
      const dataPoints = req.body.dataPoints.map((point: any) => ({
        siteId: connector.siteId,
        connectorType: connector.type,
        weekStart: new Date(point.week_start || point.weekStart),
        metrics: {
          ...point,
          week_start: undefined,
          weekStart: undefined,
          site_ods: undefined
        }
      }));

      await storage.bulkCreateDataPoints(dataPoints);

      // Update connector last refresh
      await storage.updateConnector(connector.id, {
        lastRefreshAt: new Date()
      });

      res.json({ success: true, count: dataPoints.length });
    } catch (error) {
      console.error('Error uploading data:', error);
      res.status(500).json({ success: false, message: 'Failed to upload data' });
    }
  });

  // Get data points for a connector
  app.get("/api/sites/:siteId/data/:connectorType", authMiddleware, async (req: any, res) => {
    try {
      // Verify site belongs to user's org
      const site = await storage.getSiteById(req.params.siteId);
      if (!site || site.orgId !== req.user.orgId) {
        return res.status(404).json({ success: false, message: 'Site not found' });
      }

      const limit = parseInt(req.query.limit as string) || 100;
      const dataPoints = await storage.getDataPoints(req.params.siteId, req.params.connectorType, limit);
      
      res.json({ success: true, data: dataPoints });
    } catch (error) {
      console.error('Error fetching data points:', error);
      res.status(500).json({ success: false, message: 'Failed to fetch data' });
    }
  });

  // Get GPAR data by ODS code
  app.get("/api/gpar-link/:odsCode", authMiddleware, async (req: any, res) => {
    try {
      const { odsCode } = req.params;
      const fs = await import('fs');
      const path = await import('path');
      const csvPath = path.resolve(import.meta.dirname, '..', 'data', 'gpar-aug-2025.csv');

      // Read CSV file
      const csvContent = await fs.readFile(csvPath, 'utf-8');
      const lines = csvContent.split('\n');
      const headers = lines[0].split(',');

      // Find the GP_CODE column index
      const gpCodeIndex = headers.findIndex(h => h.trim() === 'GP_CODE');
      if (gpCodeIndex === -1) {
        return res.status(500).json({ success: false, message: 'Invalid CSV format' });
      }

      // Search for matching rows
      let totalAppointments = 0;
      let dnaCount = 0;

      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        const columns = line.split(',');
        if (columns[gpCodeIndex] === odsCode) {
          const countIndex = headers.findIndex(h => h.trim() === 'COUNT_OF_APPOINTMENTS');
          const statusIndex = headers.findIndex(h => h.trim() === 'APPT_STATUS');
          
          if (countIndex !== -1 && statusIndex !== -1) {
            const count = parseInt(columns[countIndex]) || 0;
            totalAppointments += count;
            
            if (columns[statusIndex].trim() === 'DNA') {
              dnaCount += count;
            }
          }
        }
      }

      if (totalAppointments === 0) {
        return res.status(404).json({ success: false, message: 'Site not found' });
      }

      const dnaRate = totalAppointments > 0 ? (dnaCount / totalAppointments) : 0;
      const apptsPerThousand = totalAppointments; // This would need patient list size to calculate accurately

      res.json({
        success: true,
        data: {
          appointmentsPerThousandPatients: apptsPerThousand,
          dnaRate: parseFloat((dnaRate * 100).toFixed(2)), // As percentage
          totalAppointments: totalAppointments
        }
      });
    } catch (error) {
      console.error('Error fetching GPAR data:', error);
      res.status(500).json({ success: false, message: 'Failed to fetch GPAR data' });
    }
  });

  // Contact form submission endpoint
  app.post("/api/contact", async (req, res) => {
    try {
      const validatedData = insertContactSchema.parse(req.body);
      const contactSubmission = await storage.createContactSubmission(validatedData);
      
      res.status(201).json({
        success: true,
        message: "Thank you for your message. We'll get back to you soon!",
        data: contactSubmission,
      });
    } catch (error: any) {
      if (error.name === "ZodError") {
        const validationError = fromZodError(error);
        return res.status(400).json({
          success: false,
          message: "Validation error",
          error: validationError.message,
        });
      }
      
      console.error("Contact form error:", error);
      res.status(500).json({
        success: false,
        message: "An error occurred while submitting your message. Please try again.",
      });
    }
  });

  // Get all contact submissions (for admin purposes)
  app.get("/api/contact", async (req, res) => {
    try {
      const submissions = await storage.getAllContactSubmissions();
      res.json({
        success: true,
        data: submissions,
      });
    } catch (error) {
      console.error("Error fetching contact submissions:", error);
      res.status(500).json({
        success: false,
        message: "An error occurred while fetching submissions.",
      });
    }
  });

  // ============================================================================
  // CSV UPLOAD ENDPOINTS FOR POPULATION & COHORT DATA
  // ============================================================================

  // Column schemas for validation
  const columnSchemas: Record<string, string[]> = {
    housebound: ['HashedID', 'ODS', 'CohortFlags', 'Age', 'Sex', 'PostcodePrefix', 'IMDDecile', 'DateFirstFlagged'],
    carers: ['HashedID', 'ODS', 'IsCarer', 'CarerType', 'CarerHealthCheckDate', 'FluVaccineDate'],
    veterans: ['HashedID', 'ODS', 'IsVeteran', 'FamilyOfForces', 'MHProblemCodePresent'],
    ais: ['HashedID', 'ODS', 'AISRecorded', 'PreferredLanguage', 'InterpreterRequired', 'FormatNeeds', 'OnlineAccessActive', 'UsesNHSApp', 'LastReviewedDate'],
    radf: ['HashedID', 'ODS', 'RAScreened', 'RAFlagEnabled', 'KeyAdjustments', 'Impairments', 'LastReviewedDate'],
    homelessness: ['HashedID', 'ODS', 'IsHomeless', 'Setting', 'LastContactDate'],
    asylumrefugee: ['HashedID', 'ODS', 'IsAsylumOrRefugee', 'PreferredLanguage', 'InterpreterRequired', 'VaccinationCatchUpNeeded', 'LastAssessmentDate'],
    appointments: ['AppointmentDate', 'BookedDate', 'HashedID', 'ODS', 'HCPType', 'Mode', 'Status', 'DurationMinutes', 'SlotType'],
    telephony: ['Date', 'OrganisationODS', 'CallsOffered', 'CallsAnswered', 'AvgAnswerTimeSeconds', 'AbandonRatePct', 'BusyHourCalls'],
    nhsapp: ['Month', 'OrganisationODS', 'UniqueUsers', 'Logins', 'RepeatPrescriptionsOrdered', 'MessagesOpened'],
  };

  // PII detection patterns (reject if ALLOW_PII not enabled)
  const piiPatterns = [
    /\b(name|firstname|lastname|surname|fullname)\b/i,
    /\b(dob|dateofbirth|birthdate)\b/i,
    /\b(nhs\s*number|nhsnumber)\b/i,
  ];

  const validateCsvColumns = (headers: string[], requiredColumns: string[]): string[] => {
    const missing: string[] = [];
    for (const col of requiredColumns) {
      if (!headers.includes(col)) {
        missing.push(col);
      }
    }
    return missing;
  };

  const checkForPii = (headers: string[]): boolean => {
    const allowPii = process.env.ALLOW_PII === 'true';
    if (allowPii) return false;
    
    for (const header of headers) {
      for (const pattern of piiPatterns) {
        if (pattern.test(header)) {
          return true;
        }
      }
    }
    return false;
  };

  // Generic CSV upload handler
  const handleCsvUpload = async (
    file: Express.Multer.File,
    cohortType: string,
    tableName: string,
    columnMapping: (row: any) => any
  ) => {
    const csvContent = file.buffer.toString('utf-8');
    const records = parseCsv(csvContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    if (records.length === 0) {
      throw new Error('CSV file is empty');
    }

    // Validate columns
    const headers = Object.keys(records[0]);
    const requiredColumns = columnSchemas[cohortType];
    const missing = validateCsvColumns(headers, requiredColumns);
    
    if (missing.length > 0) {
      return { error: 'missing_columns', missing };
    }

    // Check for PII
    if (checkForPii(headers)) {
      return { error: 'pii_detected', message: 'CSV contains PII columns. Set ALLOW_PII=true to upload.' };
    }

    // Extract month from first row's ODS or use current month
    const uploadMonth = new Date().toISOString().slice(0, 7); // YYYY-MM format

    // Insert records
    const mappedRecords = records.map((row: any) => columnMapping({ ...row, uploadMonth }));
    
    return { success: true, inserted: mappedRecords.length, uploadMonth };
  };

  // Ardens Cohort Uploads
  app.post("/api/uploads/ardens/housebound", authMiddleware, upload.single('file'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const result = await handleCsvUpload(req.file, 'housebound', 'cohort_housebound', (row) => ({
        hashedId: row.HashedID,
        odsCode: row.ODS,
        cohortFlags: row.CohortFlags,
        age: row.Age ? parseInt(row.Age) : null,
        sex: row.Sex,
        postcodePrefix: row.PostcodePrefix,
        imdDecile: row.IMDDecile ? parseInt(row.IMDDecile) : null,
        dateFirstFlagged: row.DateFirstFlagged,
        uploadMonth: row.uploadMonth,
      }));

      if (result.error) {
        return res.status(400).json(result);
      }

      // Store in database
      const csvContent = req.file.buffer.toString('utf-8');
      const records = parseCsv(csvContent, { columns: true, skip_empty_lines: true, trim: true });
      
      for (const row of records) {
        await db.insert(cohortHousebound).values({
          hashedId: row.HashedID,
          odsCode: row.ODS,
          cohortFlags: row.CohortFlags,
          age: row.Age ? parseInt(row.Age) : null,
          sex: row.Sex,
          postcodePrefix: row.PostcodePrefix,
          imdDecile: row.IMDDecile ? parseInt(row.IMDDecile) : null,
          dateFirstFlagged: row.DateFirstFlagged,
          uploadMonth: result.uploadMonth,
        });
      }

      res.json(result);
    } catch (error) {
      console.error('Housebound upload error:', error);
      res.status(500).json({ error: 'Upload failed', message: String(error) });
    }
  });

  app.post("/api/uploads/ardens/carers", authMiddleware, upload.single('file'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const result = await handleCsvUpload(req.file, 'carers', 'cohort_carers', (row) => ({
        hashedId: row.HashedID,
        odsCode: row.ODS,
        isCarer: row.IsCarer,
        carerType: row.CarerType,
        carerHealthCheckDate: row.CarerHealthCheckDate,
        fluVaccineDate: row.FluVaccineDate,
        uploadMonth: row.uploadMonth,
      }));

      if (result.error) {
        return res.status(400).json(result);
      }

      const csvContent = req.file.buffer.toString('utf-8');
      const records = parseCsv(csvContent, { columns: true, skip_empty_lines: true, trim: true });
      
      for (const row of records) {
        await db.insert(cohortCarers).values({
          hashedId: row.HashedID,
          odsCode: row.ODS,
          isCarer: row.IsCarer,
          carerType: row.CarerType,
          carerHealthCheckDate: row.CarerHealthCheckDate,
          fluVaccineDate: row.FluVaccineDate,
          uploadMonth: result.uploadMonth,
        });
      }

      res.json(result);
    } catch (error) {
      console.error('Carers upload error:', error);
      res.status(500).json({ error: 'Upload failed', message: String(error) });
    }
  });

  app.post("/api/uploads/ardens/veterans", authMiddleware, upload.single('file'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const result = await handleCsvUpload(req.file, 'veterans', 'cohort_veterans', (row) => ({
        hashedId: row.HashedID,
        odsCode: row.ODS,
        isVeteran: row.IsVeteran,
        familyOfForces: row.FamilyOfForces,
        mhProblemCodePresent: row.MHProblemCodePresent,
        uploadMonth: row.uploadMonth,
      }));

      if (result.error) {
        return res.status(400).json(result);
      }

      const csvContent = req.file.buffer.toString('utf-8');
      const records = parseCsv(csvContent, { columns: true, skip_empty_lines: true, trim: true });
      
      for (const row of records) {
        await db.insert(cohortVeterans).values({
          hashedId: row.HashedID,
          odsCode: row.ODS,
          isVeteran: row.IsVeteran,
          familyOfForces: row.FamilyOfForces,
          mhProblemCodePresent: row.MHProblemCodePresent,
          uploadMonth: result.uploadMonth,
        });
      }

      res.json(result);
    } catch (error) {
      console.error('Veterans upload error:', error);
      res.status(500).json({ error: 'Upload failed', message: String(error) });
    }
  });

  app.post("/api/uploads/ardens/ais", authMiddleware, upload.single('file'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const result = await handleCsvUpload(req.file, 'ais', 'cohort_ais', (row) => ({
        hashedId: row.HashedID,
        odsCode: row.ODS,
        aisRecorded: row.AISRecorded,
        preferredLanguage: row.PreferredLanguage,
        interpreterRequired: row.InterpreterRequired,
        formatNeeds: row.FormatNeeds,
        onlineAccessActive: row.OnlineAccessActive,
        usesNhsApp: row.UsesNHSApp,
        lastReviewedDate: row.LastReviewedDate,
        uploadMonth: row.uploadMonth,
      }));

      if (result.error) {
        return res.status(400).json(result);
      }

      const csvContent = req.file.buffer.toString('utf-8');
      const records = parseCsv(csvContent, { columns: true, skip_empty_lines: true, trim: true });
      
      for (const row of records) {
        await db.insert(cohortAis).values({
          hashedId: row.HashedID,
          odsCode: row.ODS,
          aisRecorded: row.AISRecorded,
          preferredLanguage: row.PreferredLanguage,
          interpreterRequired: row.InterpreterRequired,
          formatNeeds: row.FormatNeeds,
          onlineAccessActive: row.OnlineAccessActive,
          usesNhsApp: row.UsesNHSApp,
          lastReviewedDate: row.LastReviewedDate,
          uploadMonth: result.uploadMonth,
        });
      }

      res.json(result);
    } catch (error) {
      console.error('AIS upload error:', error);
      res.status(500).json({ error: 'Upload failed', message: String(error) });
    }
  });

  app.post("/api/uploads/ardens/radf", authMiddleware, upload.single('file'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const result = await handleCsvUpload(req.file, 'radf', 'cohort_radf', (row) => ({
        hashedId: row.HashedID,
        odsCode: row.ODS,
        raScreened: row.RAScreened,
        raFlagEnabled: row.RAFlagEnabled,
        keyAdjustments: row.KeyAdjustments,
        impairments: row.Impairments,
        lastReviewedDate: row.LastReviewedDate,
        uploadMonth: row.uploadMonth,
      }));

      if (result.error) {
        return res.status(400).json(result);
      }

      const csvContent = req.file.buffer.toString('utf-8');
      const records = parseCsv(csvContent, { columns: true, skip_empty_lines: true, trim: true });
      
      for (const row of records) {
        await db.insert(cohortRadf).values({
          hashedId: row.HashedID,
          odsCode: row.ODS,
          raScreened: row.RAScreened,
          raFlagEnabled: row.RAFlagEnabled,
          keyAdjustments: row.KeyAdjustments,
          impairments: row.Impairments,
          lastReviewedDate: row.LastReviewedDate,
          uploadMonth: result.uploadMonth,
        });
      }

      res.json(result);
    } catch (error) {
      console.error('RADF upload error:', error);
      res.status(500).json({ error: 'Upload failed', message: String(error) });
    }
  });

  app.post("/api/uploads/ardens/homelessness", authMiddleware, upload.single('file'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const result = await handleCsvUpload(req.file, 'homelessness', 'cohort_homelessness', (row) => ({
        hashedId: row.HashedID,
        odsCode: row.ODS,
        isHomeless: row.IsHomeless,
        setting: row.Setting,
        lastContactDate: row.LastContactDate,
        uploadMonth: row.uploadMonth,
      }));

      if (result.error) {
        return res.status(400).json(result);
      }

      const csvContent = req.file.buffer.toString('utf-8');
      const records = parseCsv(csvContent, { columns: true, skip_empty_lines: true, trim: true });
      
      for (const row of records) {
        await db.insert(cohortHomelessness).values({
          hashedId: row.HashedID,
          odsCode: row.ODS,
          isHomeless: row.IsHomeless,
          setting: row.Setting,
          lastContactDate: row.LastContactDate,
          uploadMonth: result.uploadMonth,
        });
      }

      res.json(result);
    } catch (error) {
      console.error('Homelessness upload error:', error);
      res.status(500).json({ error: 'Upload failed', message: String(error) });
    }
  });

  app.post("/api/uploads/ardens/asylumrefugee", authMiddleware, upload.single('file'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const result = await handleCsvUpload(req.file, 'asylumrefugee', 'cohort_asylum_refugee', (row) => ({
        hashedId: row.HashedID,
        odsCode: row.ODS,
        isAsylumOrRefugee: row.IsAsylumOrRefugee,
        preferredLanguage: row.PreferredLanguage,
        interpreterRequired: row.InterpreterRequired,
        vaccinationCatchUpNeeded: row.VaccinationCatchUpNeeded,
        lastAssessmentDate: row.LastAssessmentDate,
        uploadMonth: row.uploadMonth,
      }));

      if (result.error) {
        return res.status(400).json(result);
      }

      const csvContent = req.file.buffer.toString('utf-8');
      const records = parseCsv(csvContent, { columns: true, skip_empty_lines: true, trim: true });
      
      for (const row of records) {
        await db.insert(cohortAsylumRefugee).values({
          hashedId: row.HashedID,
          odsCode: row.ODS,
          isAsylumOrRefugee: row.IsAsylumOrRefugee,
          preferredLanguage: row.PreferredLanguage,
          interpreterRequired: row.InterpreterRequired,
          vaccinationCatchUpNeeded: row.VaccinationCatchUpNeeded,
          lastAssessmentDate: row.LastAssessmentDate,
          uploadMonth: result.uploadMonth,
        });
      }

      res.json(result);
    } catch (error) {
      console.error('Asylum/Refugee upload error:', error);
      res.status(500).json({ error: 'Upload failed', message: String(error) });
    }
  });

  app.post("/api/uploads/ardens/ldahc", authMiddleware, upload.single('file'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const result = await handleCsvUpload(req.file, 'ldahc', 'cohort_ld_ahc', (row) => ({
        hashedId: row.HashedID,
        odsCode: row.ODS,
        onLdRegister: row.OnLDRegister,
        lastAhcDate: row.LastAHCDate,
        nextAhcDueDate: row.NextAHCDueDate,
        raFlagEnabled: row.RAFlagEnabled,
        completedWithin12m: row.CompletedWithin12m,
        uploadMonth: row.uploadMonth,
      }));

      if (result.error) {
        return res.status(400).json(result);
      }

      const csvContent = req.file.buffer.toString('utf-8');
      const records = parseCsv(csvContent, { columns: true, skip_empty_lines: true, trim: true });
      
      for (const row of records) {
        await db.insert(cohortLdAhc).values({
          hashedId: row.HashedID,
          odsCode: row.ODS,
          onLdRegister: row.OnLDRegister,
          lastAhcDate: row.LastAHCDate,
          nextAhcDueDate: row.NextAHCDueDate,
          raFlagEnabled: row.RAFlagEnabled,
          completedWithin12m: row.CompletedWithin12m,
          uploadMonth: result.uploadMonth,
        });
      }

      res.json(result);
    } catch (error) {
      console.error('LD AHC upload error:', error);
      res.status(500).json({ error: 'Upload failed', message: String(error) });
    }
  });

  app.post("/api/uploads/ardens/carehomeqa", authMiddleware, upload.single('file'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const result = await handleCsvUpload(req.file, 'carehomeqa', 'cohort_care_home_qa', (row) => ({
        hashedId: row.HashedID,
        odsCode: row.ODS,
        careHomeName: row.CareHomeName,
        frailtyLevel: row.FrailtyLevel,
        hasAcpCoded: row.HasACPCoded,
        lastMedicationReviewDate: row.LastMedicationReviewDate,
        hasDnar: row.HasDNAR,
        lastEolReviewDate: row.LastEoLReviewDate,
        uploadMonth: row.uploadMonth,
      }));

      if (result.error) {
        return res.status(400).json(result);
      }

      const csvContent = req.file.buffer.toString('utf-8');
      const records = parseCsv(csvContent, { columns: true, skip_empty_lines: true, trim: true });
      
      for (const row of records) {
        await db.insert(cohortCareHomeQa).values({
          hashedId: row.HashedID,
          odsCode: row.ODS,
          careHomeName: row.CareHomeName,
          frailtyLevel: row.FrailtyLevel,
          hasAcpCoded: row.HasACPCoded,
          lastMedicationReviewDate: row.LastMedicationReviewDate,
          hasDnar: row.HasDNAR,
          lastEolReviewDate: row.LastEoLReviewDate,
          uploadMonth: result.uploadMonth,
        });
      }

      res.json(result);
    } catch (error) {
      console.error('Care Home QA upload error:', error);
      res.status(500).json({ error: 'Upload failed', message: String(error) });
    }
  });

  // GET endpoint to retrieve ingest manifest
  app.get("/api/admin/ingest/manifest", authMiddleware, (req, res) => {
    try {
      const manifestPath = path.join(process.cwd(), 'server', 'logs', 'ingest-manifest.json');
      if (!fsSync.existsSync(manifestPath)) {
        return res.json({ files: [], lastScan: null });
      }
      
      const manifestData = JSON.parse(fsSync.readFileSync(manifestPath, 'utf-8'));
      res.json(manifestData);
    } catch (error) {
      console.error('Manifest read error:', error);
      res.status(500).json({ error: 'Failed to read manifest', message: String(error) });
    }
  });

  // POST endpoint to manually re-scan and import NHSE datasets
  app.post("/api/admin/ingest/rescan", authMiddleware, async (req, res) => {
    try {
      console.log('\n🔍 Manual rescan triggered by user');
      const result = scanAndImport();
      res.json({
        success: true,
        imported: result.imported,
        failed: result.failed,
        manifest: result.manifest
      });
    } catch (error) {
      console.error('Rescan error:', error);
      res.status(500).json({ error: 'Rescan failed', message: String(error) });
    }
  });

  // Workforce endpoints - read from auto-ingested CSV files
  app.get("/api/workforce/:ods/detailed", authMiddleware, (req, res) => {
    try {
      const { ods } = req.params;
      const { month } = req.query;
      
      const data = getWorkforceDetailed(ods, month as string | undefined);
      
      if (!data) {
        return res.status(404).json({ 
          error: 'No workforce detailed data found',
          ods,
          month: month || 'latest'
        });
      }
      
      res.json(data);
    } catch (error) {
      console.error('Workforce detailed error:', error);
      res.status(500).json({ error: 'Failed to fetch workforce detailed data', message: String(error) });
    }
  });

  app.get("/api/workforce/:ods/high", authMiddleware, (req, res) => {
    try {
      const { ods } = req.params;
      const { month } = req.query;
      
      const data = getWorkforceHigh(ods, month as string | undefined);
      
      if (!data) {
        return res.status(404).json({ 
          error: 'No workforce high-level data found',
          ods,
          month: month || 'latest'
        });
      }
      
      res.json(data);
    } catch (error) {
      console.error('Workforce high error:', error);
      res.status(500).json({ error: 'Failed to fetch workforce high-level data', message: String(error) });
    }
  });

  app.get("/api/workforce/:ods/individual", authMiddleware, (req, res) => {
    try {
      const { ods } = req.params;
      const { month } = req.query;
      
      const data = getWorkforceIndividual(ods, month as string | undefined);
      
      if (!data) {
        return res.status(404).json({ 
          error: 'No workforce individual data found',
          ods,
          month: month || 'latest'
        });
      }
      
      res.json(data);
    } catch (error) {
      console.error('Workforce individual error:', error);
      res.status(500).json({ error: 'Failed to fetch workforce individual data', message: String(error) });
    }
  });

  // ODS endpoints - read from epraccur.csv
  app.get("/api/ods/:ods", authMiddleware, (req, res) => {
    try {
      const { ods } = req.params;
      
      const practice = getOdsPractice(ods);
      
      if (!practice) {
        return res.status(404).json({ 
          error: 'Practice not found in epraccur',
          ods
        });
      }
      
      res.json(practice);
    } catch (error) {
      console.error('ODS lookup error:', error);
      res.status(500).json({ error: 'Failed to fetch ODS practice data', message: String(error) });
    }
  });

  app.get("/api/ods/search/:query", authMiddleware, (req, res) => {
    try {
      const { query } = req.params;
      const { limit } = req.query;
      
      const practices = searchOdsPractices(query, limit ? parseInt(limit as string) : 50);
      
      res.json({
        query,
        count: practices.length,
        practices
      });
    } catch (error) {
      console.error('ODS search error:', error);
      res.status(500).json({ error: 'Failed to search ODS practices', message: String(error) });
    }
  });

  app.get("/api/ods/active/list", authMiddleware, (req, res) => {
    try {
      const { limit } = req.query;
      
      const practices = getActivePractices(limit ? parseInt(limit as string) : 1000);
      
      res.json({
        count: practices.length,
        practices
      });
    } catch (error) {
      console.error('Active practices error:', error);
      res.status(500).json({ error: 'Failed to fetch active practices', message: String(error) });
    }
  });

  // GET endpoint for aggregated cohort prevalence data + demographics
  app.get("/api/population-needs/:odsCode", authMiddleware, async (req, res) => {
    try {
      const { odsCode } = req.params;
      const { uploadMonth } = req.query;

      // Build where conditions using Drizzle SQL functions
      const buildWhere = (table: any) => {
        if (uploadMonth) {
          return and(
            eq(table.odsCode, odsCode),
            eq(table.uploadMonth, uploadMonth as string)
          );
        }
        return eq(table.odsCode, odsCode);
      };

      // Fetch workforce detailed data for demographics (age/gender structure)
      const workforceData = getWorkforceDetailed(odsCode);

      // Fetch cohort counts in parallel
      const [
        houseboundData,
        carersData,
        veteransData,
        aisData,
        radfData,
        homelessnessData,
        asylumRefugeeData,
        ldAhcData,
        careHomeQaData,
      ] = await Promise.all([
        db.select().from(cohortHousebound).where(buildWhere(cohortHousebound)),
        db.select().from(cohortCarers).where(buildWhere(cohortCarers)),
        db.select().from(cohortVeterans).where(buildWhere(cohortVeterans)),
        db.select().from(cohortAis).where(buildWhere(cohortAis)),
        db.select().from(cohortRadf).where(buildWhere(cohortRadf)),
        db.select().from(cohortHomelessness).where(buildWhere(cohortHomelessness)),
        db.select().from(cohortAsylumRefugee).where(buildWhere(cohortAsylumRefugee)),
        db.select().from(cohortLdAhc).where(buildWhere(cohortLdAhc)),
        db.select().from(cohortCareHomeQa).where(buildWhere(cohortCareHomeQa)),
      ]);

      // Get list size from workforce data if available, otherwise calculate from unique hashedIds
      let listSize = 10000; // Default
      
      if (workforceData) {
        listSize = workforceData.listSize;
      } else {
        const allHashedIds = new Set([
          ...houseboundData.map(r => r.hashedId),
          ...carersData.map(r => r.hashedId),
          ...veteransData.map(r => r.hashedId),
          ...aisData.map(r => r.hashedId),
          ...radfData.map(r => r.hashedId),
          ...homelessnessData.map(r => r.hashedId),
          ...asylumRefugeeData.map(r => r.hashedId),
          ...ldAhcData.map(r => r.hashedId),
          ...careHomeQaData.map(r => r.hashedId),
        ]);
        
        if (allHashedIds.size > 0) {
          listSize = allHashedIds.size;
        }
      }

      // Calculate prevalence and per-1k rates
      const cohorts = {
        housebound: {
          count: houseboundData.length,
          per1k: (houseboundData.length / listSize) * 1000,
        },
        carers: {
          count: carersData.length,
          per1k: (carersData.length / listSize) * 1000,
        },
        veterans: {
          count: veteransData.length,
          per1k: (veteransData.length / listSize) * 1000,
        },
        ais: {
          count: aisData.length,
          per1k: (aisData.length / listSize) * 1000,
        },
        radf: {
          count: radfData.length,
          per1k: (radfData.length / listSize) * 1000,
        },
        homelessness: {
          count: homelessnessData.length,
          per1k: (homelessnessData.length / listSize) * 1000,
        },
        asylumRefugee: {
          count: asylumRefugeeData.length,
          per1k: (asylumRefugeeData.length / listSize) * 1000,
        },
        ldAhc: {
          count: ldAhcData.length,
          per1k: (ldAhcData.length / listSize) * 1000,
        },
        careHomeQa: {
          count: careHomeQaData.length,
          per1k: (careHomeQaData.length / listSize) * 1000,
        },
      };

      // Build demographics response
      const demographics = workforceData ? {
        month: workforceData.month,
        listSize,
        ageBands: {
          male: workforceData.ageBands.male,
          female: workforceData.ageBands.female,
          unknownGender: workforceData.ageBands.unknownGender
        },
        totals: {
          male: workforceData.ageBands.male.total,
          female: workforceData.ageBands.female.total,
          malePercent: ((workforceData.ageBands.male.total / listSize) * 100).toFixed(1),
          femalePercent: ((workforceData.ageBands.female.total / listSize) * 100).toFixed(1)
        }
      } : null;

      res.json({
        odsCode,
        uploadMonth: uploadMonth || 'latest',
        listSize,
        cohorts,
        demographics,
      });
    } catch (error) {
      console.error('Population needs data fetch error:', error);
      res.status(500).json({ error: 'Failed to fetch population data', message: String(error) });
    }
  });

  // ============================================================================
  // UNIFIED COHORT FACTS API (Population & Needs)
  // ============================================================================

  // POST /api/cohorts/upload?cohort=<name>&ods=<code>
  // Upload CSV file, parse with Ardens parser, persist raw file, and insert facts
  // Accepts optional 'month' in request body (YYYY-MM format)
  app.post("/api/cohorts/upload", authMiddleware, upload.single('file'), async (req: any, res) => {
    try {
      const { cohort, ods } = req.query;
      // Month can come from body or query
      let month = req.body.month || req.query.month;

      // Validate required parameters
      if (!cohort || !ods) {
        return res.status(400).json({ 
          error: 'Missing required parameters', 
          message: 'Both cohort and ods query parameters are required' 
        });
      }

      // Check org admin permission
      const user = await storage.getPlatformUserById(req.session.userId);
      if (!user || user.role !== 'ORG_ADMIN') {
        return res.status(403).json({ 
          error: 'Permission denied', 
          message: 'Only org admins can upload cohort data' 
        });
      }

      if (!req.file) {
        return res.status(400).json({ 
          error: 'No file uploaded', 
          message: 'Please provide a CSV file to upload' 
        });
      }

      const orgId = user.orgId;
      if (!orgId) {
        return res.status(403).json({ 
          error: 'No organization', 
          message: 'User must be assigned to an organization' 
        });
      }

      // Read file text
      const fileText = req.file.buffer.toString('utf-8');
      const filename = req.file.originalname;

      // Track inferred month for response
      let inferredMonth: string | null = null;

      // Infer month from file if not provided by client
      if (!month) {
        // Try detecting from file content first
        inferredMonth = detectMonthFromText(fileText);
        
        // If not found in content, try filename
        if (!inferredMonth) {
          inferredMonth = detectMonthFromFilename(filename);
        }
        
        // If still null, return 422 with MONTH_REQUIRED error
        if (!inferredMonth) {
          return res.status(422).json({ 
            code: 'MONTH_REQUIRED',
            error: 'Month required', 
            message: 'Please select a month (YYYY-MM).',
            suggestions: ['Pick a month in the uploader.'],
            inferredMonth: null
          });
        }
        
        month = inferredMonth;
      }

      // Validate month format
      if (!/^\d{4}-\d{2}$/.test(month)) {
        return res.status(400).json({ 
          error: 'Invalid month format', 
          message: 'Month must be in YYYY-MM format (e.g., 2025-01)' 
        });
      }

      // Extract denominator (Population Count) for per-1000 calculations
      const denominator = extractDenominator(fileText);

      // Parse CSV sections
      const sections = parseArdensSections(fileText);
      if (sections.length === 0) {
        return res.status(400).json({ 
          error: 'No data sections found', 
          message: 'CSV file does not contain recognizable data sections. Please check file format.' 
        });
      }

      // Map to facts (denominator is stored with each fact for per-1000 calculations)
      const facts = mapToFacts({
        cohort: cohort as string,
        ods: ods as string,
        month,
        orgId,
        sections,
        filename: req.file.originalname,
        denominator,
      });

      if (facts.length === 0) {
        return res.status(400).json({ 
          error: 'No facts generated', 
          message: 'Could not extract any valid data from CSV file' 
        });
      }

      // Persist raw file to /data/cohorts/<ODS>/<cohort>/<YYYY-MM>/
      const uploadDir = path.join(process.cwd(), 'data', 'cohorts', ods as string, cohort as string, month);
      await fs.mkdir(uploadDir, { recursive: true });
      const filePath = path.join(uploadDir, req.file.originalname);
      await fs.writeFile(filePath, req.file.buffer);

      // Delete existing facts for this cohort/ods/month to allow reimport
      await db.delete(cohortFacts)
        .where(
          and(
            eq(cohortFacts.orgId, orgId),
            eq(cohortFacts.ods, ods as string),
            eq(cohortFacts.month, month),
            eq(cohortFacts.cohort, cohort as string)
          )
        );

      // Insert new facts
      const inserted = await db.insert(cohortFacts).values(facts);

      res.json({ 
        success: true, 
        inserted: facts.length,
        month,
        cohort,
        ods,
        inferredMonth: inferredMonth || month,
        warnings: [],
        errors: []
      });
    } catch (error: any) {
      console.error('Cohort upload error:', error);
      res.status(500).json({ 
        error: 'Upload failed', 
        message: error.message || 'An error occurred while processing the upload' 
      });
    }
  });

  // GET /api/cohorts/infer-month
  // Lightweight endpoint to infer month from uploaded file without inserting facts
  // Helps UI auto-fill the month selector
  app.post("/api/cohorts/infer-month", authMiddleware, upload.single('file'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ 
          error: 'No file uploaded', 
          message: 'Please provide a CSV file' 
        });
      }

      // Read file text
      const fileText = req.file.buffer.toString('utf-8');
      const filename = req.file.originalname;

      // Try detecting from file content first
      let inferredMonth = detectMonthFromText(fileText);
      
      // If not found in content, try filename
      if (!inferredMonth) {
        inferredMonth = detectMonthFromFilename(filename);
      }

      // Return inferred month and suggestions
      const suggestions = [];
      if (!inferredMonth) {
        suggestions.push('Could not detect month from file content or filename.');
        suggestions.push('Please select the month manually (YYYY-MM format).');
      }

      res.json({ 
        inferredMonth,
        suggestions
      });
    } catch (error: any) {
      console.error('Month inference error:', error);
      res.status(500).json({ 
        error: 'Inference failed', 
        message: error.message || 'An error occurred while inferring month'
      });
    }
  });

  // GET /api/cohorts/summary?ods=<code>&month=<yyyy-mm>
  // Get summary of all cohorts with count and per-1000 for tiles
  // Auto-selects latest month if not provided
  // Excludes __meta__ and population count facts from aggregation
  app.get("/api/cohorts/summary", authMiddleware, async (req: any, res) => {
    try {
      const { ods } = req.query;
      let { month } = req.query;

      if (!ods) {
        return res.status(400).json({ error: 'Missing ods parameter' });
      }

      const user = await storage.getPlatformUserById(req.session.userId);
      if (!user || !user.orgId) {
        return res.status(403).json({ error: 'No organization assigned' });
      }

      // Auto-select latest month for this ODS if not provided
      if (!month) {
        const latestResult = await db.select({ month: cohortFacts.month })
          .from(cohortFacts)
          .where(
            and(
              eq(cohortFacts.orgId, user.orgId),
              eq(cohortFacts.ods, ods as string)
            )
          )
          .orderBy(desc(cohortFacts.month))
          .limit(1);
        
        if (latestResult.length > 0) {
          month = latestResult[0].month;
        }
      }

      // Define cohorts to query
      const cohortNames = [
        'carers', 'housebound', 'eol', 'care_home', 'ld', 'veterans', 
        'ais', 'language_not_english', 'wheelchair', 'homeless', 'asylum_refugee'
      ];

      const cohortSummaries: Record<string, any> = {};

      for (const cohortName of cohortNames) {
        if (month) {
          // Fetch all facts for this cohort/month (excluding meta/population)
          const allFacts = await db.select({
            dimension: cohortFacts.dimension,
            category: cohortFacts.category,
            count: cohortFacts.count,
            denominator: cohortFacts.denominator,
            importedAt: cohortFacts.importedAt,
          })
          .from(cohortFacts)
          .where(
            and(
              eq(cohortFacts.orgId, user.orgId),
              eq(cohortFacts.ods, ods as string),
              eq(cohortFacts.cohort, cohortName),
              eq(cohortFacts.month, month as string),
              sqlDrizzle`${cohortFacts.dimension} != '__meta__'`,
              sqlDrizzle`LOWER(${cohortFacts.category}) NOT IN ('population count', 'parent population', 'list size')`
            )
          );

          if (allFacts.length > 0) {
            // Use pickPositiveCount to get correct total (excludes negative rows)
            const count = pickPositiveCount(cohortName, allFacts);
            
            // Get denominator and lastUpdated from facts
            const denom = allFacts.find(f => f.denominator)?.denominator || null;
            const lastUpdated = allFacts.reduce((latest, f) => 
              !latest || f.importedAt > latest ? f.importedAt : latest, 
              null as Date | null
            );
            
            const per1000 = denom ? Math.round((count / denom) * 1000) : null;
            
            cohortSummaries[cohortName] = {
              count,
              per1000,
              lastUpdated,
              month,
              hasData: count > 0,
            };
          } else {
            // No data for this cohort
            cohortSummaries[cohortName] = {
              count: 0,
              per1000: null,
              lastUpdated: null,
              month,
              hasData: false,
            };
          }
        } else {
          // No month available at all
          cohortSummaries[cohortName] = {
            count: 0,
            per1000: null,
            lastUpdated: null,
            month: null,
            hasData: false,
          };
        }
      }

      res.json({ cohorts: cohortSummaries, month });
    } catch (error) {
      console.error('Cohort summary error:', error);
      res.status(500).json({ error: 'Failed to fetch cohort summary' });
    }
  });

  // GET /api/cohorts/:cohort/breakdown?ods=<code>&month=<yyyy-mm>
  // Get dimension/category breakdown for a specific cohort
  app.get("/api/cohorts/:cohort/breakdown", authMiddleware, async (req: any, res) => {
    try {
      const { cohort } = req.params;
      const { ods, month } = req.query;

      if (!ods) {
        return res.status(400).json({ error: 'Missing ods parameter' });
      }

      const user = await storage.getPlatformUserById(req.session.userId);
      if (!user || !user.orgId) {
        return res.status(403).json({ error: 'No organization assigned' });
      }

      // Get latest month if not specified
      let queryMonth = month as string | undefined;
      if (!queryMonth) {
        const latestResult = await db.select({ month: cohortFacts.month })
          .from(cohortFacts)
          .where(
            and(
              eq(cohortFacts.orgId, user.orgId),
              eq(cohortFacts.ods, ods as string),
              eq(cohortFacts.cohort, cohort)
            )
          )
          .orderBy(desc(cohortFacts.month))
          .limit(1);
        
        if (latestResult.length > 0) {
          queryMonth = latestResult[0].month;
        } else {
          return res.json({ facts: [], lastUpdated: null, notes: 'No data available' });
        }
      }

      // Get facts for this cohort/month (exclude meta/population)
      const facts = await db.select()
        .from(cohortFacts)
        .where(
          and(
            eq(cohortFacts.orgId, user.orgId),
            eq(cohortFacts.ods, ods as string),
            eq(cohortFacts.cohort, cohort),
            eq(cohortFacts.month, queryMonth),
            sqlDrizzle`${cohortFacts.dimension} != '__meta__'`,
            sqlDrizzle`LOWER(${cohortFacts.category}) NOT IN ('population count', 'parent population', 'list size')`
          )
        );

      // Get unique dimensions
      const dimensions = [...new Set(facts.map(f => f.dimension))];

      // Get last updated timestamp
      const lastUpdated = facts.length > 0 ? facts[0].importedAt : null;

      // Process facts: for age_bands cohort with age_band dimension and '|' separator, split sex/ageBand
      const processedFacts = facts.map(f => {
        // Only split '|' for age_band dimension in age_bands cohort
        if (cohort === 'age_bands' && f.dimension === 'age_band' && f.category.includes('|')) {
          const [sex, ageBand] = f.category.split('|');
          return {
            dimension: f.dimension,
            category: f.category,
            count: f.count,
            sex, // Add sex field for pyramid chart
            ageBand // Add ageBand field for pyramid chart
          };
        }
        
        return {
          dimension: f.dimension,
          category: f.category,
          count: f.count,
        };
      });

      // For age_bands, also provide breakdown by dimension
      const breakdown: Record<string, any[]> = {};
      dimensions.forEach(dim => {
        breakdown[dim] = processedFacts.filter(f => f.dimension === dim);
      });

      res.json({ 
        facts: processedFacts,
        dimensions,
        breakdown,
        lastUpdated,
        month: queryMonth,
        notes: facts.length > 0 ? null : 'No data available for this period'
      });
    } catch (error) {
      console.error('Cohort breakdown error:', error);
      res.status(500).json({ error: 'Failed to fetch cohort breakdown' });
    }
  });

  // GET /api/cohorts/:cohort/trend?ods=<code>&months=<n>
  // Get monthly trend data for last N months
  app.get("/api/cohorts/:cohort/trend", authMiddleware, async (req: any, res) => {
    try {
      const { cohort } = req.params;
      const { ods, months = '6' } = req.query;

      if (!ods) {
        return res.status(400).json({ error: 'Missing ods parameter' });
      }

      const user = await storage.getPlatformUserById(req.session.userId);
      if (!user || !user.orgId) {
        return res.status(403).json({ error: 'No organization assigned' });
      }

      const monthsCount = parseInt(months as string, 10);

      // Get monthly totals (exclude meta/population)
      const trends = await db.select({
        month: cohortFacts.month,
        total: sqlDrizzle<number>`SUM(${cohortFacts.count})::int`,
      })
      .from(cohortFacts)
      .where(
        and(
          eq(cohortFacts.orgId, user.orgId),
          eq(cohortFacts.ods, ods as string),
          eq(cohortFacts.cohort, cohort),
          sqlDrizzle`${cohortFacts.dimension} != '__meta__'`,
          sqlDrizzle`LOWER(${cohortFacts.category}) NOT IN ('population count', 'parent population', 'list size')`
        )
      )
      .groupBy(cohortFacts.month)
      .orderBy(desc(cohortFacts.month))
      .limit(monthsCount);

      res.json({ trend: trends.reverse() }); // Reverse to show oldest to newest
    } catch (error) {
      console.error('Cohort trend error:', error);
      res.status(500).json({ error: 'Failed to fetch cohort trend' });
    }
  });

  // GET /api/cohorts/raw-files?cohort=<name>&ods=<code>
  // List uploaded files with download links
  app.get("/api/cohorts/raw-files", authMiddleware, async (req: any, res) => {
    try {
      const { cohort, ods } = req.query;

      if (!cohort || !ods) {
        return res.status(400).json({ error: 'Missing cohort or ods parameter' });
      }

      const user = await storage.getPlatformUserById(req.session.userId);
      if (!user || !user.orgId) {
        return res.status(403).json({ error: 'No organization assigned' });
      }

      const cohortDir = path.join(process.cwd(), 'data', 'cohorts', ods as string, cohort as string);
      
      // Check if directory exists
      if (!fsSync.existsSync(cohortDir)) {
        return res.json({ files: [] });
      }

      // Read all month directories
      const months = await fs.readdir(cohortDir);
      const files: any[] = [];

      for (const month of months) {
        const monthDir = path.join(cohortDir, month);
        const stat = await fs.stat(monthDir);
        
        if (stat.isDirectory()) {
          const monthFiles = await fs.readdir(monthDir);
          
          for (const filename of monthFiles) {
            const filePath = path.join(monthDir, filename);
            const fileStat = await fs.stat(filePath);
            
            files.push({
              month,
              filename,
              size: fileStat.size,
              uploadedAt: fileStat.mtime,
              downloadUrl: `/api/cohorts/download/${ods}/${cohort}/${month}/${filename}`
            });
          }
        }
      }

      res.json({ files: files.sort((a, b) => b.uploadedAt - a.uploadedAt) });
    } catch (error) {
      console.error('List files error:', error);
      res.status(500).json({ error: 'Failed to list files' });
    }
  });

  // DELETE /api/cohorts/facts?cohort=<name>&ods=<code>&month=<yyyy-mm>
  // Admin-only: Delete facts for a specific month (to allow reimport)
  // Also deletes raw CSV files and returns updated history
  app.delete("/api/cohorts/facts", authMiddleware, async (req: any, res) => {
    try {
      const { cohort, ods, month } = req.query;

      if (!cohort || !ods || !month) {
        return res.status(400).json({ error: 'Missing required parameters' });
      }

      // Check org admin permission
      const user = await storage.getPlatformUserById(req.session.userId);
      if (!user || user.role !== 'ORG_ADMIN' || !user.orgId) {
        return res.status(403).json({ error: 'Only org admins can delete cohort data' });
      }

      // Delete facts from database
      await db.delete(cohortFacts)
        .where(
          and(
            eq(cohortFacts.orgId, user.orgId),
            eq(cohortFacts.ods, ods as string),
            eq(cohortFacts.month, month as string),
            eq(cohortFacts.cohort, cohort as string)
          )
        );

      // Delete raw CSV files for this month
      const monthDir = path.join('data', 'cohorts', ods as string, cohort as string, month as string);
      try {
        await fs.rm(monthDir, { recursive: true, force: true });
      } catch (fsError: any) {
        // force:true means ENOENT (not found) is treated as success
        // Only log if it's a different error
        if (fsError.code !== 'ENOENT') {
          console.error('Error removing raw files directory:', fsError);
        }
      }

      // Fetch updated file history
      const baseDir = path.join('data', 'cohorts', ods as string, cohort as string);
      const files: any[] = [];
      
      try {
        const months = await fs.readdir(baseDir);
        
        for (const monthEntry of months) {
          const monthDirPath = path.join(baseDir, monthEntry);
          const stat = await fs.stat(monthDirPath);
          
          if (stat.isDirectory()) {
            const monthFiles = await fs.readdir(monthDirPath);
            
            for (const filename of monthFiles) {
              const filePath = path.join(monthDirPath, filename);
              const fileStat = await fs.stat(filePath);
              
              files.push({
                month: monthEntry,
                filename,
                size: fileStat.size,
                uploadedAt: fileStat.mtime,
                downloadUrl: `/api/cohorts/download/${ods}/${cohort}/${monthEntry}/${filename}`
              });
            }
          }
        }
      } catch (readError) {
        // Directory might not exist after deletion - that's OK
      }

      res.json({ 
        ok: true, 
        message: 'Cohort data and files deleted successfully',
        history: files.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())
      });
    } catch (error) {
      console.error('Delete cohort data error:', error);
      res.status(500).json({ error: 'Failed to delete cohort data' });
    }
  });

  // ============================================================================
  // STAFF MATRIX API ROUTES
  // ============================================================================

  // Get skills and responsibilities catalog with skill packs
  app.get("/api/staff/catalog", async (req, res) => {
    try {
      const [skills, responsibilities] = await Promise.all([
        storage.getAllSkills(),
        storage.getAllResponsibilities(),
      ]);

      // Build skill packs based on recommendedRoles
      const packsByRole: Record<string, string[]> = {};
      skills.forEach(skill => {
        if (skill.recommendedRoles) {
          const roles = skill.recommendedRoles.split('|');
          roles.forEach(role => {
            if (!packsByRole[role]) {
              packsByRole[role] = [];
            }
            packsByRole[role].push(skill.key);
          });
        }
      });

      res.json({ skills, responsibilities, packs: { byRoleGroup: packsByRole } });
    } catch (error) {
      console.error('Catalog fetch error:', error);
      res.status(500).json({ error: 'Failed to fetch catalog' });
    }
  });

  // Get all staff members (filtered by org and optionally by site)
  app.get("/api/staff/members", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await storage.getPlatformUserById(req.session.userId);
      if (!user?.orgId) {
        return res.status(403).json({ error: 'No organization assigned' });
      }

      const siteOds = req.query.ods as string | undefined;
      const members = await storage.getAllStaffMembers(user.orgId, siteOds);

      res.json(members);
    } catch (error) {
      console.error('Staff members fetch error:', error);
      res.status(500).json({ error: 'Failed to fetch staff members' });
    }
  });

  // Create new staff member
  app.post("/api/staff/members", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await storage.getPlatformUserById(req.session.userId);
      if (!user?.orgId || user.role !== 'ORG_ADMIN') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      const member = await storage.createStaffMember({
        ...req.body,
        orgId: user.orgId,
      });

      res.json(member);
    } catch (error) {
      console.error('Staff member creation error:', error);
      res.status(500).json({ error: 'Failed to create staff member' });
    }
  });

  // Update staff member
  app.put("/api/staff/members/:id", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await storage.getPlatformUserById(req.session.userId);
      if (user?.role !== 'ORG_ADMIN') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      const member = await storage.updateStaffMember(req.params.id, req.body);
      res.json(member);
    } catch (error) {
      console.error('Staff member update error:', error);
      res.status(500).json({ error: 'Failed to update staff member' });
    }
  });

  // Delete staff member
  app.delete("/api/staff/members/:id", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await storage.getPlatformUserById(req.session.userId);
      if (user?.role !== 'ORG_ADMIN') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      await storage.deleteStaffMember(req.params.id);
      res.json({ ok: true });
    } catch (error) {
      console.error('Staff member deletion error:', error);
      res.status(500).json({ error: 'Failed to delete staff member' });
    }
  });

  // Get staff member skills
  app.get("/api/staff/members/:id/skills", async (req, res) => {
    try {
      const skills = await storage.getStaffSkills(req.params.id);
      res.json(skills);
    } catch (error) {
      console.error('Staff skills fetch error:', error);
      res.status(500).json({ error: 'Failed to fetch skills' });
    }
  });

  // Upsert staff member skills
  app.post("/api/staff/members/:id/skills", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const skills = await storage.upsertStaffSkills(req.params.id, req.body);
      res.json(skills);
    } catch (error) {
      console.error('Staff skills upsert error:', error);
      res.status(500).json({ error: 'Failed to update skills' });
    }
  });

  // Delete staff skill
  app.delete("/api/staff/members/:id/skills/:skillKey", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      await storage.deleteStaffSkill(req.params.id, req.params.skillKey);
      res.json({ ok: true });
    } catch (error) {
      console.error('Staff skill deletion error:', error);
      res.status(500).json({ error: 'Failed to delete skill' });
    }
  });

  // Get staff member responsibilities
  app.get("/api/staff/members/:id/responsibilities", async (req, res) => {
    try {
      const responsibilities = await storage.getStaffResponsibilities(req.params.id);
      res.json(responsibilities);
    } catch (error) {
      console.error('Staff responsibilities fetch error:', error);
      res.status(500).json({ error: 'Failed to fetch responsibilities' });
    }
  });

  // Upsert staff member responsibilities
  app.post("/api/staff/members/:id/responsibilities", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const responsibilities = await storage.upsertStaffResponsibilities(req.params.id, req.body);
      res.json(responsibilities);
    } catch (error) {
      console.error('Staff responsibilities upsert error:', error);
      res.status(500).json({ error: 'Failed to update responsibilities' });
    }
  });

  // Delete staff responsibility
  app.delete("/api/staff/members/:id/responsibilities/:responsibilityKey", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      await storage.deleteStaffResponsibility(req.params.id, req.params.responsibilityKey);
      res.json({ ok: true });
    } catch (error) {
      console.error('Staff responsibility deletion error:', error);
      res.status(500).json({ error: 'Failed to delete responsibility' });
    }
  });

  // Get staff matrix aggregation
  app.get("/api/staff/matrix", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await storage.getPlatformUserById(req.session.userId);
      if (!user?.orgId) {
        return res.status(403).json({ error: 'No organization assigned' });
      }

      const siteOds = req.query.ods as string | undefined;
      const [members, allSkills, allResponsibilities] = await Promise.all([
        storage.getAllStaffMembers(user.orgId, siteOds),
        storage.getAllSkills(),
        storage.getAllResponsibilities(),
      ]);

      // Fetch skills and responsibilities for each member
      const rows = await Promise.all(members.map(async (member) => {
        const [skills, responsibilities] = await Promise.all([
          storage.getStaffSkills(member.id),
          storage.getStaffResponsibilities(member.id),
        ]);

        const skillsMap: Record<string, { has: boolean; prof: number; need: boolean }> = {};
        skills.forEach(s => {
          skillsMap[s.skillKey] = { has: true, prof: s.proficiency, need: s.trainingNeed };
        });

        const responsibilitiesMap: Record<string, { owner: boolean }> = {};
        responsibilities.forEach(r => {
          responsibilitiesMap[r.responsibilityKey] = { owner: r.isOwner };
        });

        return {
          member: {
            id: member.id,
            fullName: member.fullName,
            jobTitle: member.jobTitle,
            roleGroup: member.roleGroup,
            fte: parseFloat(member.fte || '0'),
          },
          skills: skillsMap,
          responsibilities: responsibilitiesMap,
        };
      }));

      // Calculate coverage
      const coverage: Record<string, { count: number; fteSum: number }> = {};
      allSkills.forEach(skill => {
        const staffWithSkill = rows.filter(r => r.skills[skill.key]?.has && r.skills[skill.key].prof >= 2);
        coverage[skill.key] = {
          count: staffWithSkill.length,
          fteSum: staffWithSkill.reduce((sum, r) => sum + r.member.fte, 0),
        };
      });

      const responsibilityCoverage: Record<string, { owners: string[] }> = {};
      allResponsibilities.forEach(resp => {
        const owners = rows.filter(r => r.responsibilities[resp.key]?.owner).map(r => r.member.fullName);
        responsibilityCoverage[resp.key] = { owners };
      });

      // Detect gaps
      const skillsMissing = allSkills
        .filter(skill => coverage[skill.key].count === 0)
        .map(s => s.key);

      const responsibilitiesUnowned = allResponsibilities
        .filter(resp => responsibilityCoverage[resp.key].owners.length === 0)
        .map(r => r.key);

      res.json({
        columns: {
          skills: allSkills.map(s => s.key),
          responsibilities: allResponsibilities.map(r => r.key),
        },
        rows,
        coverage: {
          ...coverage,
          ...responsibilityCoverage,
        },
        gaps: {
          skillsMissing,
          responsibilitiesUnowned,
        },
      });
    } catch (error) {
      console.error('Staff matrix fetch error:', error);
      res.status(500).json({ error: 'Failed to fetch staff matrix' });
    }
  });

  // Import staff from CSV
  app.post("/api/staff/import", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await storage.getPlatformUserById(req.session.userId);
      if (!user?.orgId || user.role !== 'ORG_ADMIN') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      const { csvData } = req.body;
      const rows = csvData.split('\n').slice(1); // Skip header
      
      let created = 0;
      let updated = 0;
      const errors: string[] = [];

      for (const row of rows) {
        if (!row.trim()) continue;
        
        try {
          const [staffId, fullName, email, phone, jobTitle, roleGroup, employmentType, fte, startDate, siteOds, notes] = row.split(',');
          
          if (!fullName || !roleGroup) {
            errors.push(`Row skipped: missing required fields (fullName, roleGroup)`);
            continue;
          }

          const memberData = {
            orgId: user.orgId,
            siteOds: siteOds?.trim() || null,
            fullName: fullName.trim(),
            email: email?.trim() || null,
            phone: phone?.trim() || null,
            jobTitle: jobTitle?.trim() || null,
            roleGroup: roleGroup.trim() as any,
            employmentType: employmentType?.trim() as any || null,
            fte: fte?.trim() || null,
            startDate: startDate?.trim() || null,
            notes: notes?.trim() || null,
          };

          // Create new member
          await storage.createStaffMember(memberData);
          created++;
        } catch (error) {
          errors.push(`Row error: ${String(error)}`);
        }
      }

      res.json({ created, updated, errors });
    } catch (error) {
      console.error('Staff import error:', error);
      res.status(500).json({ error: 'Failed to import staff' });
    }
  });

  // Export staff to CSV
  app.get("/api/staff/export", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await storage.getPlatformUserById(req.session.userId);
      if (!user?.orgId) {
        return res.status(403).json({ error: 'No organization assigned' });
      }

      const members = await storage.getAllStaffMembers(user.orgId);
      
      // Build CSV (long format with skills and responsibilities)
      let csv = 'StaffID,FullName,Email,Phone,JobTitle,RoleGroup,EmploymentType,FTE,StartDate,SiteODS,Notes\n';
      
      for (const member of members) {
        csv += `${member.id},${member.fullName},${member.email || ''},${member.phone || ''},${member.jobTitle || ''},${member.roleGroup},${member.employmentType || ''},${member.fte || ''},${member.startDate || ''},${member.siteOds || ''},${member.notes || ''}\n`;
      }

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=staff-export.csv');
      res.send(csv);
    } catch (error) {
      console.error('Staff export error:', error);
      res.status(500).json({ error: 'Failed to export staff' });
    }
  });

  // ============================================================================
  // CAPABILITIES & DISPOSITIONS CATALOG API
  // ============================================================================

  // GET /api/catalog/capabilities - Return all capabilities
  app.get("/api/catalog/capabilities", async (req, res) => {
    try {
      const caps = await storage.getAllCapabilities();
      res.json(caps);
    } catch (error) {
      console.error('Get capabilities error:', error);
      res.status(500).json({ error: 'Failed to fetch capabilities' });
    }
  });

  // GET /api/catalog/dispositions - Return dispositions with their required capabilities
  app.get("/api/catalog/dispositions", async (req, res) => {
    try {
      const disps = await storage.getAllDispositionsWithRequirements();
      res.json(disps);
    } catch (error) {
      console.error('Get dispositions error:', error);
      res.status(500).json({ error: 'Failed to fetch dispositions' });
    }
  });

  // GET /api/coverage/dispositions - Return disposition coverage analysis
  app.get("/api/coverage/dispositions", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await storage.getPlatformUserById(req.session.userId);
      if (!user?.orgId) {
        return res.status(403).json({ error: 'No organization assigned' });
      }

      const { siteId, team, role } = req.query;

      const coverage = await storage.getDispositionCoverage(
        user.orgId,
        siteId as string | undefined,
        team as string | undefined,
        role as string | undefined
      );

      res.json(coverage);
    } catch (error) {
      console.error('Get coverage error:', error);
      res.status(500).json({ error: 'Failed to fetch coverage' });
    }
  });

  // POST /api/staff - Create a new staff member
  app.post("/api/staff", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await storage.getPlatformUserById(req.session.userId);
      if (!user?.orgId) {
        return res.status(403).json({ error: 'No organization assigned' });
      }

      // Explicitly pick allowed fields to prevent orgId override
      const { fullName, roleCode, siteId, tags, active } = req.body;
      
      const staffData = {
        orgId: user.orgId, // Always use authenticated user's orgId
        fullName,
        roleCode,
        siteId,
        tags: tags || [],
        active: active !== undefined ? active : true,
      };

      const newStaff = await storage.createStaff(staffData);
      res.status(201).json(newStaff);
    } catch (error) {
      console.error('Create staff error:', error);
      res.status(500).json({ error: 'Failed to create staff member' });
    }
  });

  // POST /api/staff/:id/capabilities - Set capabilities for a staff member
  app.post("/api/staff/:id/capabilities", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await storage.getPlatformUserById(req.session.userId);
      if (!user?.orgId) {
        return res.status(403).json({ error: 'No organization assigned' });
      }

      const staffId = parseInt(req.params.id);
      const { capabilityId, level, authorised, notes } = req.body;

      const capability = await storage.setStaffCapability({
        staffId,
        capabilityId,
        level,
        authorised,
        notes,
      });

      res.json(capability);
    } catch (error) {
      console.error('Set staff capability error:', error);
      res.status(500).json({ error: 'Failed to set capability' });
    }
  });

  // GET /api/staff - Get all staff for organization
  app.get("/api/staff", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await storage.getPlatformUserById(req.session.userId);
      if (!user?.orgId) {
        return res.status(403).json({ error: 'No organization assigned' });
      }

      const staffList = await storage.getAllStaff(user.orgId);
      res.json(staffList);
    } catch (error) {
      console.error('Get staff error:', error);
      res.status(500).json({ error: 'Failed to fetch staff' });
    }
  });

  // ========================================================================
  // PEOPLE & ROLES - REFACTORED API ENDPOINTS
  // ========================================================================

  // GET /api/people - Get all people for the user's organization
  app.get("/api/people", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await storage.getPlatformUserById(req.session.userId);
      if (!user?.orgId) {
        return res.status(403).json({ error: 'No organization assigned' });
      }

      const people = await storage.getAllPeople(user.orgId);
      res.json(people);
    } catch (error) {
      console.error('Get people error:', error);
      res.status(500).json({ error: 'Failed to fetch people' });
    }
  });

  // GET /api/people-details - Get all people with sites and capabilities
  app.get("/api/people-details", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await storage.getPlatformUserById(req.session.userId);
      if (!user?.orgId) {
        return res.status(403).json({ error: 'No organization assigned' });
      }

      const peopleWithDetails = await storage.getPeopleWithDetails(user.orgId);
      res.json(peopleWithDetails);
    } catch (error) {
      console.error('Get people details error:', error);
      res.status(500).json({ error: 'Failed to fetch people details' });
    }
  });

  // POST /api/people - Create a new person
  app.post("/api/people", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await storage.getPlatformUserById(req.session.userId);
      if (!user?.orgId) {
        return res.status(403).json({ error: 'No organization assigned' });
      }

      const { name, email, role, worksRemoteOnly } = req.body;

      if (!name || !role) {
        return res.status(400).json({ error: 'Name and role are required' });
      }

      const person = await storage.createPerson({
        orgId: user.orgId,
        name,
        email: email || null,
        role,
        worksRemoteOnly: worksRemoteOnly || false,
      });

      res.json(person);
    } catch (error) {
      console.error('Create person error:', error);
      res.status(500).json({ error: 'Failed to create person' });
    }
  });

  // PATCH /api/person/:personId - Update a person
  app.patch("/api/person/:personId", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await storage.getPlatformUserById(req.session.userId);
      if (!user?.orgId) {
        return res.status(403).json({ error: 'No organization assigned' });
      }

      const { personId } = req.params;
      
      // Verify person belongs to user's org
      const existingPerson = await storage.getPersonById(personId);
      if (!existingPerson || existingPerson.orgId !== user.orgId) {
        return res.status(404).json({ error: 'Person not found' });
      }

      const { name, email, role, worksRemoteOnly } = req.body;
      
      const updates: Partial<typeof existingPerson> = {};
      if (name !== undefined) updates.name = name;
      if (email !== undefined) updates.email = email;
      if (role !== undefined) updates.role = role;
      if (worksRemoteOnly !== undefined) updates.worksRemoteOnly = worksRemoteOnly;

      const updated = await storage.updatePerson(personId, updates);
      res.json(updated);
    } catch (error) {
      console.error('Update person error:', error);
      res.status(500).json({ error: 'Failed to update person' });
    }
  });

  // DELETE /api/person/:personId - Delete a person
  app.delete("/api/person/:personId", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await storage.getPlatformUserById(req.session.userId);
      if (!user?.orgId) {
        return res.status(403).json({ error: 'No organization assigned' });
      }

      const { personId } = req.params;
      
      // Verify person belongs to user's org
      const person = await storage.getPersonById(personId);
      if (!person || person.orgId !== user.orgId) {
        return res.status(404).json({ error: 'Person not found' });
      }

      await storage.deletePerson(personId);
      res.json({ ok: true });
    } catch (error) {
      console.error('Delete person error:', error);
      res.status(500).json({ error: 'Failed to delete person' });
    }
  });

  // GET /api/person/:personId/sites - Get person's assigned sites
  app.get("/api/person/:personId/sites", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await storage.getPlatformUserById(req.session.userId);
      if (!user?.orgId) {
        return res.status(403).json({ error: 'No organization assigned' });
      }

      const { personId } = req.params;
      
      // Verify person belongs to user's org
      const person = await storage.getPersonById(personId);
      if (!person || person.orgId !== user.orgId) {
        return res.status(404).json({ error: 'Person not found' });
      }

      const sites = await storage.getPersonSites(personId);
      res.json(sites);
    } catch (error) {
      console.error('Get person sites error:', error);
      res.status(500).json({ error: 'Failed to fetch person sites' });
    }
  });

  // POST /api/person/:personId/sites - Set person's assigned sites
  app.post("/api/person/:personId/sites", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await storage.getPlatformUserById(req.session.userId);
      if (!user?.orgId) {
        return res.status(403).json({ error: 'No organization assigned' });
      }

      const { personId } = req.params;
      const { sites } = req.body;
      
      // Verify person belongs to user's org
      const person = await storage.getPersonById(personId);
      if (!person || person.orgId !== user.orgId) {
        return res.status(404).json({ error: 'Person not found' });
      }

      if (!Array.isArray(sites)) {
        return res.status(400).json({ error: 'Sites must be an array' });
      }

      const updatedSites = await storage.setPersonSites(personId, sites);
      res.json(updatedSites);
    } catch (error) {
      console.error('Set person sites error:', error);
      res.status(500).json({ error: 'Failed to set person sites' });
    }
  });

  // GET /api/person/:personId/capabilities - Get person's capabilities
  app.get("/api/person/:personId/capabilities", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await storage.getPlatformUserById(req.session.userId);
      if (!user?.orgId) {
        return res.status(403).json({ error: 'No organization assigned' });
      }

      const { personId } = req.params;
      
      // Verify person belongs to user's org
      const person = await storage.getPersonById(personId);
      if (!person || person.orgId !== user.orgId) {
        return res.status(404).json({ error: 'Person not found' });
      }

      const capabilities = await storage.getPersonCapabilities(personId);
      res.json(capabilities);
    } catch (error) {
      console.error('Get person capabilities error:', error);
      res.status(500).json({ error: 'Failed to fetch person capabilities' });
    }
  });

  // POST /api/person/:personId/capabilities - Create a new capability for a person
  app.post("/api/person/:personId/capabilities", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await storage.getPlatformUserById(req.session.userId);
      if (!user?.orgId) {
        return res.status(403).json({ error: 'No organization assigned' });
      }

      const { personId } = req.params;
      const { hat, level, specialStatus, supervisor, notes } = req.body;
      
      // Verify person belongs to user's org
      const person = await storage.getPersonById(personId);
      if (!person || person.orgId !== user.orgId) {
        return res.status(404).json({ error: 'Person not found' });
      }

      if (!hat || !level) {
        return res.status(400).json({ error: 'Hat and level are required' });
      }

      const capability = await storage.createPersonCapability({
        personId,
        hat,
        level,
        specialStatus: specialStatus || 'None',
        supervisor: supervisor || null,
        notes: notes || null,
      });

      res.json(capability);
    } catch (error) {
      console.error('Create person capability error:', error);
      res.status(500).json({ error: 'Failed to create capability' });
    }
  });

  // PATCH /api/capability/:capId - Update a capability
  app.patch("/api/capability/:capId", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await storage.getPlatformUserById(req.session.userId);
      if (!user?.orgId) {
        return res.status(403).json({ error: 'No organization assigned' });
      }

      const { capId } = req.params;
      const { hat, level, specialStatus, supervisor, notes } = req.body;
      
      // Note: We don't verify org ownership at capability level since cascade delete handles cleanup
      const updates: any = {};
      if (hat !== undefined) updates.hat = hat;
      if (level !== undefined) updates.level = level;
      if (specialStatus !== undefined) updates.specialStatus = specialStatus;
      if (supervisor !== undefined) updates.supervisor = supervisor;
      if (notes !== undefined) updates.notes = notes;

      const updated = await storage.updatePersonCapability(capId, updates);
      res.json(updated);
    } catch (error) {
      console.error('Update capability error:', error);
      res.status(500).json({ error: 'Failed to update capability' });
    }
  });

  // DELETE /api/capability/:capId - Delete a capability
  app.delete("/api/capability/:capId", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const { capId } = req.params;
      
      await storage.deletePersonCapability(capId);
      res.json({ ok: true });
    } catch (error) {
      console.error('Delete capability error:', error);
      res.status(500).json({ error: 'Failed to delete capability' });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
