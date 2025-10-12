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

  // Platform Authentication
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ success: false, message: "Email and password required" });
      }

      const user = await storage.getPlatformUserByEmail(email);
      
      if (!user) {
        return res.status(401).json({ success: false, message: "Invalid credentials" });
      }

      const validPassword = await bcrypt.compare(password, user.passwordHash);
      
      if (!validPassword) {
        return res.status(401).json({ success: false, message: "Invalid credentials" });
      }

      const token = jwt.sign(
        { userId: user.id, email: user.email, role: user.role, orgId: user.orgId },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      // Don't send password hash to client
      const { passwordHash: _, ...userWithoutPassword } = user;

      res.json({
        success: true,
        user: userWithoutPassword,
        token,
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ success: false, message: "Login failed" });
    }
  });

  app.get("/api/auth/me", async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader?.startsWith("Bearer ")) {
        return res.status(401).json({ success: false, message: "Not authenticated" });
      }

      const token = authHeader.substring(7);
      const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; orgId: string };
      
      const user = await storage.getPlatformUserById(decoded.userId);
      if (!user) {
        return res.status(401).json({ success: false, message: "User not found" });
      }

      const org = user.orgId ? await storage.getOrgById(user.orgId) : null;
      const { passwordHash: _, ...userWithoutPassword } = user;
      
      res.json({ success: true, user: { ...userWithoutPassword, org } });
    } catch (error) {
      res.status(401).json({ success: false, message: "Invalid token" });
    }
  });

  // Platform API routes (require auth)
  const authMiddleware = (req: any, res: any, next: any) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader?.startsWith("Bearer ")) {
        return res.status(401).json({ success: false, message: "Not authenticated" });
      }
      const token = authHeader.substring(7);
      req.user = jwt.verify(token, JWT_SECRET);
      next();
    } catch (error) {
      res.status(401).json({ success: false, message: "Invalid token" });
    }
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
    const sites = await storage.getAllSites(req.user.orgId);
    res.json({ success: true, data: sites });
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
