import {  
  type User, type InsertUser, type ContactSubmission, type InsertContact,
  type PlatformUser, type Programme, type Hazard, type VendorEvaluation,
  users, contactSubmissions, platformUsers, programmes, hazards, vendorEvaluations, sites, orgs
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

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
  getAllProgrammes(orgId: string): Promise<Programme[]>;
  getAllHazards(orgId: string): Promise<Hazard[]>;
  getAllVendors(orgId: string): Promise<VendorEvaluation[]>;
  getAllSites(orgId: string): Promise<any[]>;
  getOrgById(id: string): Promise<any>;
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
    // Join through programmes to filter hazards by organization
    const result = await db
      .select({
        id: hazards.id,
        orgId: hazards.orgId,
        programmeId: hazards.programmeId,
        hazardId: hazards.hazardId,
        productName: hazards.productName,
        productVersion: hazards.productVersion,
        hazardDescription: hazards.hazardDescription,
        hazardType: hazards.hazardType,
        riskRating: hazards.riskRating,
        status: hazards.status,
        identifiedDate: hazards.identifiedDate,
        owner: hazards.owner,
        mitigationPlan: hazards.mitigationPlan,
        targetResolutionDate: hazards.targetResolutionDate,
        createdAt: hazards.createdAt,
        updatedAt: hazards.updatedAt,
      })
      .from(hazards)
      .where(eq(hazards.orgId, orgId));
    
    return result as Hazard[];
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
}

export const storage = new DbStorage();
