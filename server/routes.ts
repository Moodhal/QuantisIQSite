import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertContactSchema, registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";

const JWT_SECRET = process.env.JWT_SECRET || "quantisiq-dev-secret-key-change-in-production";
const IS_DEV = process.env.APP_ENV !== "prod" && process.env.NODE_ENV !== "production";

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
      const { passwordHash: _, ...userWithoutPassword } = user;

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
    try {
      const sites = await storage.getAllSites(req.user.orgId);
      res.json({ success: true, data: sites });
    } catch (error) {
      console.error("Error fetching sites:", error);
      res.status(500).json({ success: false, message: "Failed to fetch sites" });
    }
  });

  app.post("/api/sites", authMiddleware, async (req: any, res) => {
    try {
      const { odsCode } = req.body;
      
      // Validate required fields
      if (!odsCode || typeof odsCode !== 'string' || odsCode.trim() === '') {
        return res.status(400).json({ 
          success: false, 
          message: "ODS code is required and must be a non-empty string" 
        });
      }
      
      // Import ODS lookup dynamically
      const { lookupODS } = await import("./lib/ods-lookup");
      const odsData = await lookupODS(odsCode.trim());
      
      if (!odsData) {
        return res.status(404).json({ 
          success: false, 
          message: "ODS code not found" 
        });
      }
      
      const site = await storage.createSite({
        orgId: req.user.orgId,
        odsCode: odsData.odsCode,
        name: odsData.name,
        address: odsData.address,
        postcode: odsData.postcode,
        icbCode: odsData.icbCode,
        pcnCode: odsData.pcnCode,
        listSize: odsData.listSize,
        imdDecile: odsData.imdDecile,
      });
      
      res.json({ success: true, data: site });
    } catch (error) {
      console.error("Error creating site:", error);
      res.status(500).json({ success: false, message: "Failed to create site" });
    }
  });

  app.post("/api/sites/bulk", authMiddleware, async (req: any, res) => {
    try {
      const { odsCodes } = req.body;
      
      // Validate required fields
      if (!Array.isArray(odsCodes) || odsCodes.length === 0) {
        return res.status(400).json({ 
          success: false, 
          message: "odsCodes must be a non-empty array" 
        });
      }
      
      // Validate all codes are strings
      if (!odsCodes.every(code => typeof code === 'string' && code.trim() !== '')) {
        return res.status(400).json({ 
          success: false, 
          message: "All ODS codes must be non-empty strings" 
        });
      }
      
      const { lookupODS } = await import("./lib/ods-lookup");
      
      const sites = [];
      for (const odsCode of odsCodes) {
        const odsData = await lookupODS(odsCode.trim());
        if (odsData) {
          const site = await storage.createSite({
            orgId: req.user.orgId,
            odsCode: odsData.odsCode,
            name: odsData.name,
            address: odsData.address,
            postcode: odsData.postcode,
            icbCode: odsData.icbCode,
            pcnCode: odsData.pcnCode,
            listSize: odsData.listSize,
            imdDecile: odsData.imdDecile,
          });
          sites.push(site);
        }
      }
      
      res.json({ success: true, data: { sites, count: sites.length } });
    } catch (error) {
      console.error("Error creating bulk sites:", error);
      res.status(500).json({ success: false, message: "Failed to create sites" });
    }
  });

  app.post("/api/sites/:id/refresh", authMiddleware, async (req: any, res) => {
    try {
      const site = await storage.getSiteById(req.params.id);
      if (!site || site.orgId !== req.user.orgId) {
        return res.status(404).json({ 
          success: false, 
          message: "Site not found" 
        });
      }
      
      const { lookupODS } = await import("./lib/ods-lookup");
      const odsData = await lookupODS(site.odsCode);
      
      if (!odsData) {
        return res.status(404).json({ 
          success: false, 
          message: "ODS data not found" 
        });
      }
      
      const updated = await storage.updateSite(req.params.id, {
        name: odsData.name,
        address: odsData.address,
        postcode: odsData.postcode,
        icbCode: odsData.icbCode,
        pcnCode: odsData.pcnCode,
        listSize: odsData.listSize,
        imdDecile: odsData.imdDecile,
      });
      
      res.json({ success: true, data: updated });
    } catch (error) {
      console.error("Error refreshing site:", error);
      res.status(500).json({ success: false, message: "Failed to refresh site" });
    }
  });

  app.delete("/api/sites/:id", authMiddleware, async (req: any, res) => {
    try {
      const site = await storage.getSiteById(req.params.id);
      if (!site || site.orgId !== req.user.orgId) {
        return res.status(404).json({ 
          success: false, 
          message: "Site not found" 
        });
      }
      
      await storage.deleteSite(req.params.id);
      res.json({ success: true, message: "Site deleted successfully" });
    } catch (error) {
      console.error("Error deleting site:", error);
      res.status(500).json({ success: false, message: "Failed to delete site" });
    }
  });

  // Connector routes
  app.get("/api/connectors", authMiddleware, async (req: any, res) => {
    try {
      const connectors = await storage.getAllConnectors(req.user.orgId);
      res.json({ success: true, data: connectors });
    } catch (error) {
      console.error("Error fetching connectors:", error);
      res.status(500).json({ success: false, message: "Failed to fetch connectors" });
    }
  });

  app.post("/api/connectors", authMiddleware, async (req: any, res) => {
    try {
      const { siteId, type, mode } = req.body;
      
      // Validate required fields
      if (!siteId || typeof siteId !== 'string') {
        return res.status(400).json({ 
          success: false, 
          message: "siteId is required and must be a string" 
        });
      }
      
      if (!type || typeof type !== 'string') {
        return res.status(400).json({ 
          success: false, 
          message: "type is required and must be a string" 
        });
      }
      
      // Verify site belongs to user's org
      const site = await storage.getSiteById(siteId);
      if (!site || site.orgId !== req.user.orgId) {
        return res.status(404).json({ 
          success: false, 
          message: "Site not found" 
        });
      }
      
      const connector = await storage.createConnector({
        siteId,
        type,
        mode: mode || 'OFF',
        status: 'pending',
      });
      
      res.json({ success: true, data: connector });
    } catch (error) {
      console.error("Error creating connector:", error);
      res.status(500).json({ success: false, message: "Failed to create connector" });
    }
  });

  app.patch("/api/connectors/:id", authMiddleware, async (req: any, res) => {
    try {
      const connector = await storage.getConnectorById(req.params.id);
      if (!connector) {
        return res.status(404).json({ 
          success: false, 
          message: "Connector not found" 
        });
      }
      
      // Verify connector's site belongs to user's org
      const site = await storage.getSiteById(connector.siteId);
      if (!site || site.orgId !== req.user.orgId) {
        return res.status(404).json({ 
          success: false, 
          message: "Connector not found" 
        });
      }
      
      // Validate update fields (only allow mode, notes, data, status)
      const allowedFields = ['mode', 'notes', 'data', 'status'];
      const updates: any = {};
      
      for (const key of Object.keys(req.body)) {
        if (allowedFields.includes(key)) {
          updates[key] = req.body[key];
        }
      }
      
      // Validate mode if provided
      if (updates.mode && !['ON', 'MANUAL', 'OFF'].includes(updates.mode)) {
        return res.status(400).json({ 
          success: false, 
          message: "mode must be one of: ON, MANUAL, OFF" 
        });
      }
      
      const updated = await storage.updateConnector(req.params.id, updates);
      res.json({ success: true, data: updated });
    } catch (error) {
      console.error("Error updating connector:", error);
      res.status(500).json({ success: false, message: "Failed to update connector" });
    }
  });

  app.post("/api/connectors/:id/refresh", authMiddleware, async (req: any, res) => {
    try {
      const connector = await storage.getConnectorById(req.params.id);
      if (!connector) {
        return res.status(404).json({ 
          success: false, 
          message: "Connector not found" 
        });
      }
      
      const site = await storage.getSiteById(connector.siteId);
      if (!site || site.orgId !== req.user.orgId) {
        return res.status(404).json({ 
          success: false, 
          message: "Connector not found" 
        });
      }
      
      // Import connector fetcher dynamically
      const { refreshConnector } = await import("./lib/connector-fetchers");
      const data = await refreshConnector(connector.type, site.odsCode, site.postcode || '');
      
      const updated = await storage.updateConnector(req.params.id, {
        data,
        lastRefreshAt: new Date(),
        status: 'active',
      });
      
      res.json({ success: true, data: updated });
    } catch (error) {
      console.error("Error refreshing connector:", error);
      res.status(500).json({ success: false, message: "Failed to refresh connector" });
    }
  });

  app.post("/api/connectors/:id/upload", authMiddleware, async (req: any, res) => {
    try {
      const connector = await storage.getConnectorById(req.params.id);
      if (!connector) {
        return res.status(404).json({ 
          success: false, 
          message: "Connector not found" 
        });
      }
      
      const site = await storage.getSiteById(connector.siteId);
      if (!site || site.orgId !== req.user.orgId) {
        return res.status(404).json({ 
          success: false, 
          message: "Connector not found" 
        });
      }
      
      // For now, just return a mock response
      // In production, this would parse the CSV and extract the data
      res.json({ 
        success: true, 
        data: {
          preview: "CSV upload will be processed here",
          rows: 0
        }
      });
    } catch (error) {
      console.error("Error uploading CSV:", error);
      res.status(500).json({ success: false, message: "Failed to upload CSV" });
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

  const httpServer = createServer(app);

  return httpServer;
}
