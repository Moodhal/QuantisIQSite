import {  
  type User, type InsertUser, type ContactSubmission, type InsertContact,
  type PlatformUser, type Programme, type Hazard, type VendorEvaluation, type AuthToken,
  users, contactSubmissions, platformUsers, programmes, hazards, vendorEvaluations, sites, orgs, authTokens
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, lt, isNull } from "drizzle-orm";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createContactSubmission(contact: InsertContact): Promise<ContactSubmission>;
  getAllContactSubmissions(): Promise<ContactSubmission[]>;
  
  // Platform methods
  getPlatformUserByEmail(email: string): Promise<PlatformUser | undefined>;
  getPlatformUserById(id: string): Promise<PlatformUser | undefined>;
  createPlatformUser(user: Omit<PlatformUser, 'id' | 'createdAt' | 'updatedAt' | 'failedLoginAttempts' | 'lockedUntil' | 'emailVerifiedAt'>): Promise<PlatformUser>;
  updatePlatformUser(id: string, updates: Partial<PlatformUser>): Promise<PlatformUser>;
  getAllProgrammes(orgId: string): Promise<Programme[]>;
  getAllHazards(orgId: string): Promise<Hazard[]>;
  getAllVendors(orgId: string): Promise<VendorEvaluation[]>;
  getAllSites(orgId: string): Promise<any[]>;
  getOrgById(id: string): Promise<any>;
  
  // Auth tokens
  createAuthToken(token: { userId: string; type: 'verify' | 'reset'; token: string; expiresAt: Date }): Promise<AuthToken>;
  getAuthToken(token: string): Promise<AuthToken | undefined>;
  consumeAuthToken(tokenId: string): Promise<void>;
  deleteExpiredTokens(): Promise<void>;
}

export class DbStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username));
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async createContactSubmission(insertContact: InsertContact): Promise<ContactSubmission> {
    const result = await db.insert(contactSubmissions).values(insertContact).returning();
    return result[0];
  }

  async getAllContactSubmissions(): Promise<ContactSubmission[]> {
    return await db.select().from(contactSubmissions).orderBy(desc(contactSubmissions.createdAt));
  }

  async getPlatformUserByEmail(email: string): Promise<PlatformUser | undefined> {
    const result = await db.select().from(platformUsers).where(eq(platformUsers.email, email));
    return result[0];
  }

  async getPlatformUserById(id: string): Promise<PlatformUser | undefined> {
    const result = await db.select().from(platformUsers).where(eq(platformUsers.id, id));
    return result[0];
  }

  async getAllProgrammes(orgId: string): Promise<Programme[]> {
    return await db.select().from(programmes).where(eq(programmes.orgId, orgId));
  }

  async getAllHazards(orgId: string): Promise<Hazard[]> {
    // Filter hazards by organization through sites
    const orgSites = await this.getAllSites(orgId);
    const siteIds = orgSites.map(s => s.id);
    
    if (siteIds.length === 0) {
      return [];
    }
    
    const result = await db.select().from(hazards);
    return result.filter(h => h.siteId && siteIds.includes(h.siteId));
  }

  async getAllVendors(orgId: string): Promise<VendorEvaluation[]> {
    return await db.select().from(vendorEvaluations).where(eq(vendorEvaluations.orgId, orgId));
  }

  async getAllSites(orgId: string): Promise<any[]> {
    return await db.select().from(sites).where(eq(sites.orgId, orgId));
  }

  async getOrgById(id: string): Promise<any> {
    const result = await db.select().from(orgs).where(eq(orgs.id, id));
    return result[0];
  }

  async createPlatformUser(user: Omit<PlatformUser, 'id' | 'createdAt' | 'updatedAt' | 'failedLoginAttempts' | 'lockedUntil' | 'emailVerifiedAt'>): Promise<PlatformUser> {
    const result = await db.insert(platformUsers).values({
      ...user,
      failedLoginAttempts: 0,
    }).returning();
    return result[0];
  }

  async updatePlatformUser(id: string, updates: Partial<PlatformUser>): Promise<PlatformUser> {
    const result = await db.update(platformUsers)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(platformUsers.id, id))
      .returning();
    return result[0];
  }

  async createAuthToken(token: { userId: string; type: 'verify' | 'reset'; token: string; expiresAt: Date }): Promise<AuthToken> {
    const result = await db.insert(authTokens).values(token).returning();
    return result[0];
  }

  async getAuthToken(token: string): Promise<AuthToken | undefined> {
    const result = await db.select().from(authTokens)
      .where(and(
        eq(authTokens.token, token),
        isNull(authTokens.consumedAt)
      ));
    return result[0];
  }

  async consumeAuthToken(tokenId: string): Promise<void> {
    await db.update(authTokens)
      .set({ consumedAt: new Date() })
      .where(eq(authTokens.id, tokenId));
  }

  async deleteExpiredTokens(): Promise<void> {
    await db.delete(authTokens)
      .where(lt(authTokens.expiresAt, new Date()));
  }
}

export const storage = new DbStorage();
