import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertContactSchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "quantisiq-dev-secret-key-change-in-production";

export async function registerRoutes(app: Express): Promise<Server> {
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
