import {  
  type User, type InsertUser, type ContactSubmission, type InsertContact,
  type PlatformUser, type Programme, type Hazard, type VendorEvaluation, type AuthToken,
  type Site, type InsertSite, type Connector, type InsertConnector, type DataPoint, type InsertDataPoint,
  type StaffMember, type InsertStaffMember, type StaffSkill, type InsertStaffSkill,
  type StaffResponsibility, type InsertStaffResponsibility, type StaffSkillsCatalog, type StaffResponsibilitiesCatalog,
  users, contactSubmissions, platformUsers, programmes, hazards, vendorEvaluations, sites, orgs, authTokens,
  connectors, dataPoints, baselines, dpias, dtacEvidence, safetyCases, incidents,
  staffMembers, staffSkills, staffResponsibilities, staffSkillsCatalog, staffResponsibilitiesCatalog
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
  getAllSites(orgId: string): Promise<Site[]>;
  getOrgById(id: string): Promise<any>;
  
  // Auth tokens
  createAuthToken(token: { userId: string; type: 'verify' | 'reset'; token: string; expiresAt: Date }): Promise<AuthToken>;
  getAuthToken(token: string): Promise<AuthToken | undefined>;
  consumeAuthToken(tokenId: string): Promise<void>;
  deleteExpiredTokens(): Promise<void>;
  
  // Sites
  getSiteById(id: string): Promise<Site | undefined>;
  getSiteByOdsCode(odsCode: string, orgId: string): Promise<Site | undefined>;
  createSite(site: InsertSite): Promise<Site>;
  updateSite(id: string, updates: Partial<Site>): Promise<Site>;
  deleteSiteRelatedData(siteId: string): Promise<void>;
  deleteSite(id: string): Promise<void>;
  
  // Connectors
  getConnectorsBySite(siteId: string): Promise<Connector[]>;
  getConnector(siteId: string, type: string): Promise<Connector | undefined>;
  createConnector(connector: InsertConnector): Promise<Connector>;
  updateConnector(id: string, updates: Partial<Connector>): Promise<Connector>;
  
  // Data Points
  getDataPoints(siteId: string, connectorType: string, limit?: number): Promise<DataPoint[]>;
  createDataPoint(dataPoint: InsertDataPoint): Promise<DataPoint>;
  bulkCreateDataPoints(dataPoints: InsertDataPoint[]): Promise<DataPoint[]>;
  
  // Staff Management
  getAllStaffMembers(orgId: string, siteOds?: string): Promise<StaffMember[]>;
  getStaffMemberById(id: string): Promise<StaffMember | undefined>;
  createStaffMember(member: InsertStaffMember): Promise<StaffMember>;
  updateStaffMember(id: string, updates: Partial<StaffMember>): Promise<StaffMember>;
  deleteStaffMember(id: string): Promise<void>;
  
  // Staff Skills Catalog
  getAllSkills(): Promise<StaffSkillsCatalog[]>;
  getAllResponsibilities(): Promise<StaffResponsibilitiesCatalog[]>;
  
  // Staff Skills
  getStaffSkills(memberId: string): Promise<StaffSkill[]>;
  upsertStaffSkills(memberId: string, skills: Omit<InsertStaffSkill, 'memberId'>[]): Promise<StaffSkill[]>;
  deleteStaffSkill(memberId: string, skillKey: string): Promise<void>;
  
  // Staff Responsibilities
  getStaffResponsibilities(memberId: string): Promise<StaffResponsibility[]>;
  upsertStaffResponsibilities(memberId: string, responsibilities: Omit<InsertStaffResponsibility, 'memberId'>[]): Promise<StaffResponsibility[]>;
  deleteStaffResponsibility(memberId: string, responsibilityKey: string): Promise<void>;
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

  async getAllSites(orgId: string): Promise<Site[]> {
    return await db.select().from(sites).where(eq(sites.orgId, orgId));
  }

  async getSiteById(id: string): Promise<Site | undefined> {
    const result = await db.select().from(sites).where(eq(sites.id, id));
    return result[0];
  }

  async getSiteByOdsCode(odsCode: string, orgId: string): Promise<Site | undefined> {
    const result = await db.select().from(sites)
      .where(and(
        eq(sites.odsCode, odsCode),
        eq(sites.orgId, orgId)
      ));
    return result[0];
  }

  async createSite(site: InsertSite): Promise<Site> {
    const result = await db.insert(sites).values(site).returning();
    return result[0];
  }

  async updateSite(id: string, updates: Partial<Site>): Promise<Site> {
    const result = await db.update(sites)
      .set(updates)
      .where(eq(sites.id, id))
      .returning();
    return result[0];
  }

  async deleteSiteRelatedData(siteId: string): Promise<void> {
    // Delete all related data that references this site (in correct order to avoid FK violations)
    await db.delete(dataPoints).where(eq(dataPoints.siteId, siteId));
    await db.delete(connectors).where(eq(connectors.siteId, siteId));
    await db.delete(baselines).where(eq(baselines.siteId, siteId));
    await db.delete(dpias).where(eq(dpias.siteId, siteId));
    await db.delete(dtacEvidence).where(eq(dtacEvidence.siteId, siteId));
    await db.delete(safetyCases).where(eq(safetyCases.siteId, siteId));
    await db.delete(incidents).where(eq(incidents.siteId, siteId));
    await db.delete(hazards).where(eq(hazards.siteId, siteId));
    await db.delete(vendorEvaluations).where(eq(vendorEvaluations.siteId, siteId));
    await db.delete(programmes).where(eq(programmes.siteId, siteId));
  }

  async deleteSite(id: string): Promise<void> {
    await db.delete(sites).where(eq(sites.id, id));
  }

  async getConnectorsBySite(siteId: string): Promise<Connector[]> {
    return await db.select().from(connectors).where(eq(connectors.siteId, siteId));
  }

  async getConnector(siteId: string, type: string): Promise<Connector | undefined> {
    const result = await db.select().from(connectors)
      .where(and(
        eq(connectors.siteId, siteId),
        eq(connectors.type, type as any)
      ));
    return result[0];
  }

  async createConnector(connector: InsertConnector): Promise<Connector> {
    const result = await db.insert(connectors).values(connector).returning();
    return result[0];
  }

  async updateConnector(id: string, updates: Partial<Connector>): Promise<Connector> {
    const result = await db.update(connectors)
      .set(updates)
      .where(eq(connectors.id, id))
      .returning();
    return result[0];
  }

  async getDataPoints(siteId: string, connectorType: string, limit: number = 100): Promise<DataPoint[]> {
    return await db.select().from(dataPoints)
      .where(and(
        eq(dataPoints.siteId, siteId),
        eq(dataPoints.connectorType, connectorType as any)
      ))
      .orderBy(desc(dataPoints.weekStart))
      .limit(limit);
  }

  async createDataPoint(dataPoint: InsertDataPoint): Promise<DataPoint> {
    const result = await db.insert(dataPoints).values(dataPoint).returning();
    return result[0];
  }

  async bulkCreateDataPoints(points: InsertDataPoint[]): Promise<DataPoint[]> {
    if (points.length === 0) return [];
    const result = await db.insert(dataPoints).values(points).returning();
    return result;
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

  // Staff Management methods
  async getAllStaffMembers(orgId: string, siteOds?: string): Promise<StaffMember[]> {
    const conditions = siteOds 
      ? and(eq(staffMembers.orgId, orgId), eq(staffMembers.siteOds, siteOds))
      : eq(staffMembers.orgId, orgId);
    
    return await db.select().from(staffMembers)
      .where(conditions)
      .orderBy(staffMembers.fullName);
  }

  async getStaffMemberById(id: string): Promise<StaffMember | undefined> {
    const result = await db.select().from(staffMembers).where(eq(staffMembers.id, id));
    return result[0];
  }

  async createStaffMember(member: InsertStaffMember): Promise<StaffMember> {
    const result = await db.insert(staffMembers).values(member).returning();
    return result[0];
  }

  async updateStaffMember(id: string, updates: Partial<StaffMember>): Promise<StaffMember> {
    const result = await db.update(staffMembers)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(staffMembers.id, id))
      .returning();
    return result[0];
  }

  async deleteStaffMember(id: string): Promise<void> {
    await db.delete(staffMembers).where(eq(staffMembers.id, id));
  }

  // Staff Skills Catalog
  async getAllSkills(): Promise<StaffSkillsCatalog[]> {
    return await db.select().from(staffSkillsCatalog).orderBy(staffSkillsCatalog.name);
  }

  async getAllResponsibilities(): Promise<StaffResponsibilitiesCatalog[]> {
    return await db.select().from(staffResponsibilitiesCatalog).orderBy(staffResponsibilitiesCatalog.name);
  }

  // Staff Skills
  async getStaffSkills(memberId: string): Promise<StaffSkill[]> {
    return await db.select().from(staffSkills).where(eq(staffSkills.memberId, memberId));
  }

  async upsertStaffSkills(memberId: string, skills: Omit<InsertStaffSkill, 'memberId'>[]): Promise<StaffSkill[]> {
    const results: StaffSkill[] = [];
    
    for (const skill of skills) {
      // Delete existing skill first
      await db.delete(staffSkills)
        .where(and(
          eq(staffSkills.memberId, memberId),
          eq(staffSkills.skillKey, skill.skillKey)
        ));
      
      // Insert new skill
      const result = await db.insert(staffSkills)
        .values({ ...skill, memberId })
        .returning();
      results.push(result[0]);
    }
    
    return results;
  }

  async deleteStaffSkill(memberId: string, skillKey: string): Promise<void> {
    await db.delete(staffSkills)
      .where(and(
        eq(staffSkills.memberId, memberId),
        eq(staffSkills.skillKey, skillKey)
      ));
  }

  // Staff Responsibilities
  async getStaffResponsibilities(memberId: string): Promise<StaffResponsibility[]> {
    return await db.select().from(staffResponsibilities).where(eq(staffResponsibilities.memberId, memberId));
  }

  async upsertStaffResponsibilities(memberId: string, responsibilities: Omit<InsertStaffResponsibility, 'memberId'>[]): Promise<StaffResponsibility[]> {
    const results: StaffResponsibility[] = [];
    
    for (const resp of responsibilities) {
      // Delete existing responsibility first
      await db.delete(staffResponsibilities)
        .where(and(
          eq(staffResponsibilities.memberId, memberId),
          eq(staffResponsibilities.responsibilityKey, resp.responsibilityKey)
        ));
      
      // Insert new responsibility
      const result = await db.insert(staffResponsibilities)
        .values({ ...resp, memberId })
        .returning();
      results.push(result[0]);
    }
    
    return results;
  }

  async deleteStaffResponsibility(memberId: string, responsibilityKey: string): Promise<void> {
    await db.delete(staffResponsibilities)
      .where(and(
        eq(staffResponsibilities.memberId, memberId),
        eq(staffResponsibilities.responsibilityKey, responsibilityKey)
      ));
  }
}

export const storage = new DbStorage();
