import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, json, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// ============================================================================
// MARKETING SITE TABLES (existing)
// ============================================================================

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const contactSubmissions = pgTable("contact_submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertContactSchema = createInsertSchema(contactSubmissions).omit({
  id: true,
  createdAt: true,
}).extend({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

export type InsertContact = z.infer<typeof insertContactSchema>;
export type ContactSubmission = typeof contactSubmissions.$inferSelect;

// ============================================================================
// PLATFORM ENUMS
// ============================================================================

export const orgTypeEnum = pgEnum("org_type", ["PCN", "Practice", "Trust"]);
export const userRoleEnum = pgEnum("user_role", ["ORG_ADMIN", "CSO", "GOV_LEAD", "SERVICE_MANAGER", "VIEWER", "AUDITOR"]);
export const tokenTypeEnum = pgEnum("token_type", ["verify", "reset"]);
export const connectorTypeEnum = pgEnum("connector_type", ["ODS", "GPAD", "NHS_APP", "GPPS", "FFT", "QOF"]);
export const connectorStatusEnum = pgEnum("connector_status", ["CONNECTED", "MANUAL", "OFF"]);
export const baselineMetricEnum = pgEnum("baseline_metric", ["LIST_SIZE", "GPPS_ACCESS", "FFT", "QOF_SCORE", "IMD_DECILE"]);
export const recommendationEnum = pgEnum("recommendation", ["A", "B", "Undecided"]);
export const vendorStatusEnum = pgEnum("vendor_status", ["Discovery", "Evidence Requested", "Reviewed", "Recommended", "Rejected", "Selected", "Contracted"]);
export const programmeCategoryEnum = pgEnum("programme_category", ["Screening", "Immunisation", "LTC", "Access", "Population"]);
export const channelEnum = pgEnum("channel", ["SMS", "NHS_APP", "EMAIL", "LETTER"]);
export const templateStatusEnum = pgEnum("template_status", ["Draft", "Approved"]);
export const campaignStatusEnum = pgEnum("campaign_status", ["Planned", "Running", "Paused", "Completed"]);
export const findingSeverityEnum = pgEnum("finding_severity", ["Low", "Med", "High"]);
export const findingStatusEnum = pgEnum("finding_status", ["Open", "In Progress", "Done"]);
export const recommendationStatusEnum = pgEnum("recommendation_status", ["Proposed", "Accepted", "Rejected"]);
export const hazardStatusEnum = pgEnum("hazard_status", ["New", "Assessed", "Mitigating", "Residual Accepted", "Closed"]);
export const csrmStatusEnum = pgEnum("csrm_status", ["Draft", "In Review", "Approved", "Refresh Due"]);
export const safetyCaseStatusEnum = pgEnum("safety_case_status", ["Draft", "Submitted", "Approved", "Reopened"]);
export const dpiaStatusEnum = pgEnum("dpia_status", ["Draft", "In Review", "Approved", "Refresh Due"]);
export const dtacStatusEnum = pgEnum("dtac_status", ["Red", "Amber", "Green"]);
export const incidentSeverityEnum = pgEnum("incident_severity", ["Low", "Med", "High"]);
export const incidentStatusEnum = pgEnum("incident_status", ["Open", "Closed"]);
export const staffRoleGroupEnum = pgEnum("staff_role_group", ["GP", "Nurse", "Direct Patient Care", "Admin/Non-Clinical", "Pharmacist", "HCA", "Paramedic", "PM/Leadership", "Other"]);
export const staffEmploymentTypeEnum = pgEnum("staff_employment_type", ["Permanent", "Fixed Term", "Locum", "Bank"]);
export const skillProficiencyEnum = pgEnum("skill_proficiency", ["None", "Basic", "Competent", "Advanced"]);

// ============================================================================
// TENANCY & USERS
// ============================================================================

export const orgs = pgTable("orgs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  odsCode: text("ods_code"),
  name: text("name").notNull(),
  type: orgTypeEnum("type").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const sites = pgTable("sites", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orgId: varchar("org_id").notNull().references(() => orgs.id),
  odsCode: text("ods_code").notNull(),
  name: text("name").notNull(),
  address: text("address"),
  postcode: text("postcode"),
  pcnCode: text("pcn_code"),
  pcnName: text("pcn_name"),
  icbCode: text("icb_code"),
  icbName: text("icb_name"),
  listSize: integer("list_size"),
  imdDecile: integer("imd_decile"),
  isManual: boolean("is_manual").default(false).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  inDeploymentScope: boolean("in_deployment_scope").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const deploymentContexts = pgTable("deployment_contexts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orgId: varchar("org_id").notNull().unique().references(() => orgs.id),
  selectedSiteIds: text("selected_site_ids").array().notNull().default(sql`ARRAY[]::text[]`),
  activeSiteId: varchar("active_site_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const platformUsers = pgTable("platform_users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  name: text("name"),
  passwordHash: text("password_hash").notNull(),
  role: userRoleEnum("role").notNull().default('ORG_ADMIN'),
  orgId: varchar("org_id").references(() => orgs.id),
  emailVerifiedAt: timestamp("email_verified_at"),
  failedLoginAttempts: integer("failed_login_attempts").default(0).notNull(),
  lockedUntil: timestamp("locked_until"),
  twoFactorSecret: text("two_factor_secret"),
  twoFactorEnabled: boolean("two_factor_enabled").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const authTokens = pgTable("auth_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => platformUsers.id),
  type: tokenTypeEnum("type").notNull(),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  consumedAt: timestamp("consumed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const memberships = pgTable("memberships", {
  userId: varchar("user_id").notNull().references(() => platformUsers.id),
  siteId: varchar("site_id").notNull().references(() => sites.id),
});

export const auditLogs = pgTable("audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  actorUserId: varchar("actor_user_id").references(() => platformUsers.id),
  entity: text("entity").notNull(),
  entityId: text("entity_id").notNull(),
  action: text("action").notNull(),
  beforeJson: json("before_json"),
  afterJson: json("after_json"),
  at: timestamp("at").defaultNow().notNull(),
});

// ============================================================================
// CONNECTORS & BASELINES
// ============================================================================

export const connectors = pgTable("connectors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  siteId: varchar("site_id").notNull().references(() => sites.id),
  type: connectorTypeEnum("type").notNull(),
  status: connectorStatusEnum("status").notNull(),
  lastRefreshAt: timestamp("last_refresh_at"),
  nextRefreshAt: timestamp("next_refresh_at"),
  metadata: json("metadata"),
});

export const dataPoints = pgTable("data_points", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  siteId: varchar("site_id").notNull().references(() => sites.id),
  connectorType: connectorTypeEnum("connector_type").notNull(),
  weekStart: timestamp("week_start").notNull(),
  metrics: json("metrics").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const baselines = pgTable("baselines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  siteId: varchar("site_id").notNull().references(() => sites.id),
  metric: baselineMetricEnum("metric").notNull(),
  period: text("period").notNull(),
  value: integer("value").notNull(),
});

// ============================================================================
// DEEP DIVE & DECISIONS
// ============================================================================

export const vendorEvaluations = pgTable("vendor_evaluations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  siteId: varchar("site_id").references(() => sites.id),
  orgId: varchar("org_id").notNull().references(() => orgs.id),
  vendorName: text("vendor_name").notNull(),
  productType: text("product_type").notNull(),
  useCase: text("use_case").notNull(),
  risksText: text("risks_text"),
  evidenceScore: integer("evidence_score"),
  securityScore: integer("security_score"),
  accessibilityScore: integer("accessibility_score"),
  integrationsText: text("integrations_text"),
  priceText: text("price_text"),
  contractStatus: text("contract_status"),
  quantisiqScore: integer("quantisiq_score"),
  initialImpressions: text("initial_impressions"),
  recommendation: recommendationEnum("recommendation"),
  status: vendorStatusEnum("status").notNull(),
  coolOffUntil: timestamp("cool_off_until"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const vendorMeetings = pgTable("vendor_meetings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  evaluationId: varchar("evaluation_id").notNull().references(() => vendorEvaluations.id),
  date: timestamp("date").notNull(),
  attendees: text("attendees"),
  minutes: text("minutes"),
});

export const attachments = pgTable("attachments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  entity: text("entity").notNull(),
  entityId: text("entity_id").notNull(),
  filename: text("filename").notNull(),
  url: text("url").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const decisions = pgTable("decisions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  entity: text("entity").notNull(),
  entityId: text("entity_id").notNull(),
  selectedOption: text("selected_option").notNull(),
  rationale: text("rationale").notNull(),
  approverUserId: varchar("approver_user_id").references(() => platformUsers.id),
  decidedAt: timestamp("decided_at").defaultNow().notNull(),
  pdfUrl: text("pdf_url"),
});

// ============================================================================
// PROGRAMMES FRAMEWORK
// ============================================================================

export const programmes = pgTable("programmes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orgId: varchar("org_id").notNull().references(() => orgs.id),
  siteId: varchar("site_id").references(() => sites.id),
  name: text("name").notNull(),
  category: programmeCategoryEnum("category").notNull(),
  enabled: boolean("enabled").notNull().default(false),
  ownerUserId: varchar("owner_user_id").references(() => platformUsers.id),
  reviewCadenceDays: integer("review_cadence_days"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const cohortDefs = pgTable("cohort_defs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  programmeId: varchar("programme_id").notNull().references(() => programmes.id),
  version: integer("version").notNull(),
  rules: json("rules").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const templates = pgTable("templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  programmeId: varchar("programme_id").references(() => programmes.id),
  channel: channelEnum("channel").notNull(),
  languageCode: text("language_code").notNull(),
  readabilityGrade: integer("readability_grade"),
  version: integer("version").notNull(),
  content: text("content").notNull(),
  status: templateStatusEnum("status").notNull(),
  approvedAt: timestamp("approved_at"),
});

export const campaigns = pgTable("campaigns", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  programmeId: varchar("programme_id").notNull().references(() => programmes.id),
  name: text("name").notNull(),
  channel: channelEnum("channel").notNull(),
  schedule: text("schedule"),
  status: campaignStatusEnum("status").notNull(),
});

export const campaignMetrics = pgTable("campaign_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  campaignId: varchar("campaign_id").notNull().references(() => campaigns.id),
  weekStart: timestamp("week_start").notNull(),
  invited: integer("invited").notNull(),
  responded: integer("responded").notNull(),
  completed: integer("completed").notNull(),
});

export const findings = pgTable("findings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  programmeId: varchar("programme_id").notNull().references(() => programmes.id),
  severity: findingSeverityEnum("severity").notNull(),
  description: text("description").notNull(),
  ownerUserId: varchar("owner_user_id").references(() => platformUsers.id),
  dueDate: timestamp("due_date"),
  status: findingStatusEnum("status").notNull(),
});

export const recommendations = pgTable("recommendations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  programmeId: varchar("programme_id").notNull().references(() => programmes.id),
  optionLabel: text("option_label").notNull(),
  rationale: text("rationale").notNull(),
  risk: text("risk"),
  status: recommendationStatusEnum("status").notNull(),
  coolOffUntil: timestamp("cool_off_until"),
});

export const programmeDecisions = pgTable("programme_decisions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  programmeId: varchar("programme_id").notNull().references(() => programmes.id),
  selectedOption: text("selected_option").notNull(),
  approverUserId: varchar("approver_user_id").references(() => platformUsers.id),
  decidedAt: timestamp("decided_at").defaultNow().notNull(),
  pdfUrl: text("pdf_url"),
});

// ============================================================================
// GOVERNANCE CORE
// ============================================================================

export const hazards = pgTable("hazards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  siteId: varchar("site_id").references(() => sites.id),
  productName: text("product_name").notNull(),
  description: text("description").notNull(),
  severity: integer("severity").notNull(),
  likelihood: integer("likelihood").notNull(),
  riskRating: integer("risk_rating").notNull(),
  status: hazardStatusEnum("status").notNull(),
  ownerUserId: varchar("owner_user_id").references(() => platformUsers.id),
  nextReviewDate: timestamp("next_review_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const csrms = pgTable("csrms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  hazardId: varchar("hazard_id").references(() => hazards.id),
  programmeId: varchar("programme_id").references(() => programmes.id),
  mitigations: text("mitigations").notNull(),
  residualRisk: integer("residual_risk"),
  status: csrmStatusEnum("status").notNull(),
  approvedAt: timestamp("approved_at"),
});

export const safetyFiles = pgTable("safety_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orgId: varchar("org_id").notNull().references(() => orgs.id),
  siteId: varchar("site_id").references(() => sites.id),
  version: integer("version").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const safetyCases = pgTable("safety_cases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  siteId: varchar("site_id").references(() => sites.id),
  programmeId: varchar("programme_id").references(() => programmes.id),
  sections: json("sections").notNull(),
  status: safetyCaseStatusEnum("status").notNull(),
  approvedByUserId: varchar("approved_by_user_id").references(() => platformUsers.id),
  approvedAt: timestamp("approved_at"),
});

export const dpias = pgTable("dpias", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  siteId: varchar("site_id").references(() => sites.id),
  programmeId: varchar("programme_id").references(() => programmes.id),
  content: json("content").notNull(),
  status: dpiaStatusEnum("status").notNull(),
});

export const dtacEvidence = pgTable("dtac_evidence", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  siteId: varchar("site_id").references(() => sites.id),
  domain: text("domain").notNull(),
  status: dtacStatusEnum("status").notNull(),
  linkUrl: text("link_url"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const incidents = pgTable("incidents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  siteId: varchar("site_id").references(() => sites.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  severity: incidentSeverityEnum("severity").notNull(),
  occurredAt: timestamp("occurred_at").notNull(),
  linkedHazardId: varchar("linked_hazard_id").references(() => hazards.id),
  actions: text("actions"),
  status: incidentStatusEnum("status").notNull(),
});

// ============================================================================
// INSERT SCHEMAS & TYPES
// ============================================================================

export const insertOrgSchema = createInsertSchema(orgs).omit({ id: true, createdAt: true });
export const insertSiteSchema = createInsertSchema(sites).omit({ id: true, createdAt: true });
export const insertDeploymentContextSchema = createInsertSchema(deploymentContexts).omit({ id: true, createdAt: true, updatedAt: true });
export const insertPlatformUserSchema = createInsertSchema(platformUsers).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  failedLoginAttempts: true,
  lockedUntil: true,
  emailVerifiedAt: true,
});
export const insertAuthTokenSchema = createInsertSchema(authTokens).omit({ id: true, createdAt: true });
export const insertProgrammeSchema = createInsertSchema(programmes).omit({ id: true, createdAt: true });
export const insertHazardSchema = createInsertSchema(hazards).omit({ id: true, createdAt: true });
export const insertVendorEvaluationSchema = createInsertSchema(vendorEvaluations).omit({ id: true, createdAt: true });
export const insertCampaignSchema = createInsertSchema(campaigns).omit({ id: true });
export const insertTemplateSchema = createInsertSchema(templates).omit({ id: true });
export const insertSafetyCaseSchema = createInsertSchema(safetyCases).omit({ id: true });
export const insertConnectorSchema = createInsertSchema(connectors).omit({ id: true });
export const insertDataPointSchema = createInsertSchema(dataPoints).omit({ id: true, createdAt: true });

// Auth-specific validation schemas
export const registerSchema = z.object({
  email: z.string().email("Please enter a valid email address").transform(val => val.toLowerCase().trim()),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address").transform(val => val.toLowerCase().trim()),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email address").transform(val => val.toLowerCase().trim()),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Token is required"),
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
});

// ============================================================================
// POPULATION & COHORT DATA
// ============================================================================

export const cohortHousebound = pgTable("cohort_housebound", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  hashedId: text("hashed_id").notNull(),
  odsCode: text("ods_code").notNull(),
  cohortFlags: text("cohort_flags"),
  age: integer("age"),
  sex: text("sex"),
  postcodePrefix: text("postcode_prefix"),
  imdDecile: integer("imd_decile"),
  dateFirstFlagged: text("date_first_flagged"),
  uploadMonth: text("upload_month").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const cohortCarers = pgTable("cohort_carers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  hashedId: text("hashed_id").notNull(),
  odsCode: text("ods_code").notNull(),
  isCarer: text("is_carer"),
  carerType: text("carer_type"),
  carerHealthCheckDate: text("carer_health_check_date"),
  fluVaccineDate: text("flu_vaccine_date"),
  uploadMonth: text("upload_month").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const cohortVeterans = pgTable("cohort_veterans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  hashedId: text("hashed_id").notNull(),
  odsCode: text("ods_code").notNull(),
  isVeteran: text("is_veteran"),
  familyOfForces: text("family_of_forces"),
  mhProblemCodePresent: text("mh_problem_code_present"),
  uploadMonth: text("upload_month").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const cohortAis = pgTable("cohort_ais", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  hashedId: text("hashed_id").notNull(),
  odsCode: text("ods_code").notNull(),
  aisRecorded: text("ais_recorded"),
  preferredLanguage: text("preferred_language"),
  interpreterRequired: text("interpreter_required"),
  formatNeeds: text("format_needs"),
  onlineAccessActive: text("online_access_active"),
  usesNhsApp: text("uses_nhs_app"),
  lastReviewedDate: text("last_reviewed_date"),
  uploadMonth: text("upload_month").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const cohortRadf = pgTable("cohort_radf", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  hashedId: text("hashed_id").notNull(),
  odsCode: text("ods_code").notNull(),
  raScreened: text("ra_screened"),
  raFlagEnabled: text("ra_flag_enabled"),
  keyAdjustments: text("key_adjustments"),
  impairments: text("impairments"),
  lastReviewedDate: text("last_reviewed_date"),
  uploadMonth: text("upload_month").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const cohortHomelessness = pgTable("cohort_homelessness", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  hashedId: text("hashed_id").notNull(),
  odsCode: text("ods_code").notNull(),
  isHomeless: text("is_homeless"),
  setting: text("setting"),
  lastContactDate: text("last_contact_date"),
  uploadMonth: text("upload_month").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const cohortAsylumRefugee = pgTable("cohort_asylum_refugee", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  hashedId: text("hashed_id").notNull(),
  odsCode: text("ods_code").notNull(),
  isAsylumOrRefugee: text("is_asylum_or_refugee"),
  preferredLanguage: text("preferred_language"),
  interpreterRequired: text("interpreter_required"),
  vaccinationCatchUpNeeded: text("vaccination_catch_up_needed"),
  lastAssessmentDate: text("last_assessment_date"),
  uploadMonth: text("upload_month").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const cohortLdAhc = pgTable("cohort_ld_ahc", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  hashedId: text("hashed_id").notNull(),
  odsCode: text("ods_code").notNull(),
  onLdRegister: text("on_ld_register"),
  lastAhcDate: text("last_ahc_date"),
  nextAhcDueDate: text("next_ahc_due_date"),
  raFlagEnabled: text("ra_flag_enabled"),
  completedWithin12m: text("completed_within_12m"),
  uploadMonth: text("upload_month").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const cohortCareHomeQa = pgTable("cohort_care_home_qa", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  hashedId: text("hashed_id").notNull(),
  odsCode: text("ods_code").notNull(),
  careHomeName: text("care_home_name"),
  frailtyLevel: text("frailty_level"),
  hasAcpCoded: text("has_acp_coded"),
  lastMedicationReviewDate: text("last_medication_review_date"),
  hasDnar: text("has_dnar"),
  lastEolReviewDate: text("last_eol_review_date"),
  uploadMonth: text("upload_month").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const opsAppointments = pgTable("ops_appointments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  appointmentDate: text("appointment_date").notNull(),
  bookedDate: text("booked_date"),
  hashedId: text("hashed_id"),
  odsCode: text("ods_code").notNull(),
  hcpType: text("hcp_type"),
  mode: text("mode"),
  status: text("status"),
  durationMinutes: integer("duration_minutes"),
  slotType: text("slot_type"),
  uploadMonth: text("upload_month").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const opsTelephony = pgTable("ops_telephony", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: text("date").notNull(),
  organisationOds: text("organisation_ods").notNull(),
  callsOffered: integer("calls_offered"),
  callsAnswered: integer("calls_answered"),
  avgAnswerTimeSeconds: integer("avg_answer_time_seconds"),
  abandonRatePct: integer("abandon_rate_pct"),
  busyHourCalls: integer("busy_hour_calls"),
  uploadMonth: text("upload_month").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const opsNhsApp = pgTable("ops_nhs_app", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  month: text("month").notNull(),
  organisationOds: text("organisation_ods").notNull(),
  uniqueUsers: integer("unique_users"),
  logins: integer("logins"),
  repeatPrescriptionsOrdered: integer("repeat_prescriptions_ordered"),
  messagesOpened: integer("messages_opened"),
  uploadMonth: text("upload_month").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Unified cohort facts table for Population & Needs
export const cohortFacts = pgTable("cohort_facts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orgId: text("org_id").notNull(),
  ods: text("ods").notNull(),
  month: text("month").notNull(), // YYYY-MM format
  cohort: text("cohort").notNull(), // carers, housebound, eol, care_home, ld, veterans, ais, language_not_english, wheelchair, homeless, asylum_refugee, age_bands
  dimension: text("dimension").notNull(), // e.g., age_band, carer_type, status, need_type
  category: text("category").notNull(), // e.g., 65-74, Young Carer, Interpreter required
  count: integer("count").notNull().default(0),
  denominator: integer("denominator"),
  sourceFile: text("source_file").notNull(),
  importedAt: timestamp("imported_at").defaultNow().notNull(),
}, (table) => ({
  // Composite index for querying by org/site/month/cohort
  orgOdsMonthCohortIdx: sql`CREATE INDEX IF NOT EXISTS cohort_facts_org_ods_month_cohort_idx ON ${table} (org_id, ods, month, cohort)`,
  // Index for dimension/category queries
  cohortDimensionCategoryIdx: sql`CREATE INDEX IF NOT EXISTS cohort_facts_cohort_dimension_category_idx ON ${table} (cohort, dimension, category)`,
}));

// ============================================================================
// STAFF MATRIX TABLES
// ============================================================================

export const staffMembers = pgTable("staff_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orgId: varchar("org_id").notNull().references(() => orgs.id),
  siteOds: text("site_ods"),
  fullName: text("full_name").notNull(),
  email: text("email"),
  phone: text("phone"),
  jobTitle: text("job_title"),
  roleGroup: staffRoleGroupEnum("role_group").notNull(),
  employmentType: staffEmploymentTypeEnum("employment_type"),
  fte: text("fte"),
  startDate: text("start_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const staffSkillsCatalog = pgTable("staff_skills_catalog", {
  key: text("key").primaryKey(),
  name: text("name").notNull(),
  category: text("category"),
  recommendedRoles: text("recommended_roles"),
  description: text("description"),
});

export const staffResponsibilitiesCatalog = pgTable("staff_responsibilities_catalog", {
  key: text("key").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
});

export const staffSkills = pgTable("staff_skills", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  memberId: varchar("member_id").notNull().references(() => staffMembers.id, { onDelete: 'cascade' }),
  skillKey: text("skill_key").notNull().references(() => staffSkillsCatalog.key),
  proficiency: integer("proficiency").default(2).notNull(),
  trainingNeed: boolean("training_need").default(false).notNull(),
  verifiedOn: text("verified_on"),
  verifier: text("verifier"),
  notes: text("notes"),
});

export const staffResponsibilities = pgTable("staff_responsibilities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  memberId: varchar("member_id").notNull().references(() => staffMembers.id, { onDelete: 'cascade' }),
  responsibilityKey: text("responsibility_key").notNull().references(() => staffResponsibilitiesCatalog.key),
  isOwner: boolean("is_owner").default(true).notNull(),
  notes: text("notes"),
});

// ============================================================================
// CAPABILITIES & DISPOSITIONS CATALOG
// ============================================================================

export const staff = pgTable("staff", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  orgId: varchar("org_id").notNull().references(() => orgs.id),
  fullName: text("full_name").notNull(),
  roleCode: text("role_code").notNull(),
  siteId: text("site_id"),
  tags: text("tags").array().notNull().default(sql`ARRAY[]::text[]`),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const capabilities = pgTable("capabilities", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  code: text("code").notNull().unique(),
  label: text("label").notNull(),
  category: text("category").notNull(),
  roleTags: text("role_tags").array().notNull().default(sql`ARRAY[]::text[]`),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const dispositions = pgTable("dispositions", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  code: text("code").notNull().unique(),
  label: text("label").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const dispositionCapabilities = pgTable("disposition_capabilities", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  dispositionId: integer("disposition_id").notNull().references(() => dispositions.id, { onDelete: 'cascade' }),
  capabilityId: integer("capability_id").notNull().references(() => capabilities.id, { onDelete: 'cascade' }),
}, (table) => ({
  uniqueDispositionCapability: sql`CREATE UNIQUE INDEX IF NOT EXISTS unique_disposition_capability ON ${table} (disposition_id, capability_id)`,
}));

export const staffCapabilities = pgTable("staff_capabilities", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  staffId: integer("staff_id").notNull().references(() => staff.id, { onDelete: 'cascade' }),
  capabilityId: integer("capability_id").notNull().references(() => capabilities.id, { onDelete: 'cascade' }),
  level: integer("level").notNull().default(0),
  authorised: boolean("authorised"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  uniqueStaffCapability: sql`CREATE UNIQUE INDEX IF NOT EXISTS unique_staff_capability ON ${table} (staff_id, capability_id)`,
}));

// ============================================================================
// PEOPLE & ROLES - REFACTORED NORMALIZED SCHEMA
// ============================================================================

export const people = pgTable("people", {
  personId: varchar("person_id").primaryKey().default(sql`gen_random_uuid()`),
  orgId: varchar("org_id").notNull().references(() => orgs.id),
  name: text("name").notNull(),
  email: text("email"),
  role: text("role").notNull(), // RoleId from catalogues.ts
  worksRemoteOnly: boolean("works_remote_only").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const personSites = pgTable("person_sites", {
  personId: varchar("person_id").notNull().references(() => people.personId, { onDelete: 'cascade' }),
  siteId: varchar("site_id").notNull().references(() => sites.id, { onDelete: 'cascade' }),
  f2fAllowed: boolean("f2f_allowed"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  pk: sql`ALTER TABLE ${table} ADD PRIMARY KEY (person_id, site_id)`,
}));

export const personCapabilities = pgTable("person_capabilities", {
  capId: varchar("cap_id").primaryKey().default(sql`gen_random_uuid()`),
  personId: varchar("person_id").notNull().references(() => people.personId, { onDelete: 'cascade' }),
  hat: text("hat").notNull(), // HatId from catalogues.ts
  level: text("level").notNull(), // 'L0' | 'L1' | 'L2'
  specialStatus: text("special_status").notNull().default('None'), // SpecialStatusId from catalogues.ts
  supervisor: text("supervisor"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Org = typeof orgs.$inferSelect;
export type Site = typeof sites.$inferSelect;
export type DeploymentContext = typeof deploymentContexts.$inferSelect;
export type PlatformUser = typeof platformUsers.$inferSelect;
export type AuthToken = typeof authTokens.$inferSelect;
export type Programme = typeof programmes.$inferSelect;
export type Hazard = typeof hazards.$inferSelect;
export type VendorEvaluation = typeof vendorEvaluations.$inferSelect;
export type Campaign = typeof campaigns.$inferSelect;
export type Template = typeof templates.$inferSelect;
export type SafetyCase = typeof safetyCases.$inferSelect;
export type Incident = typeof incidents.$inferSelect;
export type CSRM = typeof csrms.$inferSelect;
export type Decision = typeof decisions.$inferSelect;
export type Connector = typeof connectors.$inferSelect;
export type DataPoint = typeof dataPoints.$inferSelect;
export type CohortHousebound = typeof cohortHousebound.$inferSelect;
export type CohortCarers = typeof cohortCarers.$inferSelect;
export type CohortVeterans = typeof cohortVeterans.$inferSelect;
export type CohortAis = typeof cohortAis.$inferSelect;
export type CohortRadf = typeof cohortRadf.$inferSelect;
export type CohortHomelessness = typeof cohortHomelessness.$inferSelect;
export type CohortAsylumRefugee = typeof cohortAsylumRefugee.$inferSelect;
export type CohortLdAhc = typeof cohortLdAhc.$inferSelect;
export type CohortCareHomeQa = typeof cohortCareHomeQa.$inferSelect;
export type OpsAppointments = typeof opsAppointments.$inferSelect;
export type OpsTelephony = typeof opsTelephony.$inferSelect;
export type OpsNhsApp = typeof opsNhsApp.$inferSelect;

// Cohort insert schemas
export const insertCohortHouseboundSchema = createInsertSchema(cohortHousebound).omit({ id: true, createdAt: true });
export const insertCohortCarersSchema = createInsertSchema(cohortCarers).omit({ id: true, createdAt: true });
export const insertCohortVeteransSchema = createInsertSchema(cohortVeterans).omit({ id: true, createdAt: true });
export const insertCohortAisSchema = createInsertSchema(cohortAis).omit({ id: true, createdAt: true });
export const insertCohortRadfSchema = createInsertSchema(cohortRadf).omit({ id: true, createdAt: true });
export const insertCohortHomelessnessSchema = createInsertSchema(cohortHomelessness).omit({ id: true, createdAt: true });
export const insertCohortAsylumRefugeeSchema = createInsertSchema(cohortAsylumRefugee).omit({ id: true, createdAt: true });
export const insertCohortLdAhcSchema = createInsertSchema(cohortLdAhc).omit({ id: true, createdAt: true });
export const insertCohortCareHomeQaSchema = createInsertSchema(cohortCareHomeQa).omit({ id: true, createdAt: true });
export const insertCohortFactSchema = createInsertSchema(cohortFacts).omit({ id: true, importedAt: true });

// Ops insert schemas
export const insertOpsAppointmentsSchema = createInsertSchema(opsAppointments).omit({ id: true, createdAt: true });
export const insertOpsTelephonySchema = createInsertSchema(opsTelephony).omit({ id: true, createdAt: true });
export const insertOpsNhsAppSchema = createInsertSchema(opsNhsApp).omit({ id: true, createdAt: true });

// Cohort and ops insert types
export type InsertCohortHousebound = z.infer<typeof insertCohortHouseboundSchema>;
export type InsertCohortCarers = z.infer<typeof insertCohortCarersSchema>;
export type InsertCohortVeterans = z.infer<typeof insertCohortVeteransSchema>;
export type InsertCohortAis = z.infer<typeof insertCohortAisSchema>;
export type InsertCohortRadf = z.infer<typeof insertCohortRadfSchema>;
export type InsertCohortHomelessness = z.infer<typeof insertCohortHomelessnessSchema>;
export type InsertCohortAsylumRefugee = z.infer<typeof insertCohortAsylumRefugeeSchema>;
export type InsertCohortLdAhc = z.infer<typeof insertCohortLdAhcSchema>;
export type InsertCohortCareHomeQa = z.infer<typeof insertCohortCareHomeQaSchema>;
export type InsertCohortFact = z.infer<typeof insertCohortFactSchema>;
export type CohortFact = typeof cohortFacts.$inferSelect;
export type InsertOpsAppointments = z.infer<typeof insertOpsAppointmentsSchema>;
export type InsertOpsTelephony = z.infer<typeof insertOpsTelephonySchema>;
export type InsertOpsNhsApp = z.infer<typeof insertOpsNhsAppSchema>;

export type InsertSite = z.infer<typeof insertSiteSchema>;
export type InsertConnector = z.infer<typeof insertConnectorSchema>;
export type InsertDataPoint = z.infer<typeof insertDataPointSchema>;

// Staff Matrix types
export type StaffMember = typeof staffMembers.$inferSelect;
export type StaffSkillsCatalog = typeof staffSkillsCatalog.$inferSelect;
export type StaffResponsibilitiesCatalog = typeof staffResponsibilitiesCatalog.$inferSelect;
export type StaffSkill = typeof staffSkills.$inferSelect;
export type StaffResponsibility = typeof staffResponsibilities.$inferSelect;

// Staff Matrix insert schemas
export const insertStaffMemberSchema = createInsertSchema(staffMembers).omit({ id: true, createdAt: true, updatedAt: true });
export const insertStaffSkillSchema = createInsertSchema(staffSkills).omit({ id: true });
export const insertStaffResponsibilitySchema = createInsertSchema(staffResponsibilities).omit({ id: true });

export type InsertStaffMember = z.infer<typeof insertStaffMemberSchema>;
export type InsertStaffSkill = z.infer<typeof insertStaffSkillSchema>;
export type InsertStaffResponsibility = z.infer<typeof insertStaffResponsibilitySchema>;

// Capabilities & Dispositions Catalog types
export type Staff = typeof staff.$inferSelect;
export type Capability = typeof capabilities.$inferSelect;
export type Disposition = typeof dispositions.$inferSelect;
export type DispositionCapability = typeof dispositionCapabilities.$inferSelect;
export type StaffCapability = typeof staffCapabilities.$inferSelect;

// Capabilities & Dispositions Catalog insert schemas
export const insertStaffSchema = createInsertSchema(staff).omit({ id: true, createdAt: true });
export const insertCapabilitySchema = createInsertSchema(capabilities).omit({ id: true, createdAt: true });
export const insertDispositionSchema = createInsertSchema(dispositions).omit({ id: true, createdAt: true });
export const insertDispositionCapabilitySchema = createInsertSchema(dispositionCapabilities).omit({ id: true });
export const insertStaffCapabilitySchema = createInsertSchema(staffCapabilities).omit({ id: true, createdAt: true, updatedAt: true });

export type InsertStaff = z.infer<typeof insertStaffSchema>;
export type InsertCapability = z.infer<typeof insertCapabilitySchema>;
export type InsertDisposition = z.infer<typeof insertDispositionSchema>;
export type InsertDispositionCapability = z.infer<typeof insertDispositionCapabilitySchema>;
export type InsertStaffCapability = z.infer<typeof insertStaffCapabilitySchema>;

// People & Roles - Refactored types
export type Person = typeof people.$inferSelect;
export type PersonSite = typeof personSites.$inferSelect;
export type PersonCapability = typeof personCapabilities.$inferSelect;

// People & Roles - Refactored insert schemas
export const insertPersonSchema = createInsertSchema(people).omit({ personId: true, createdAt: true, updatedAt: true });
export const insertPersonSiteSchema = createInsertSchema(personSites).omit({ createdAt: true });
export const insertPersonCapabilitySchema = createInsertSchema(personCapabilities).omit({ capId: true, createdAt: true, updatedAt: true });

export type InsertPerson = z.infer<typeof insertPersonSchema>;
export type InsertPersonSite = z.infer<typeof insertPersonSiteSchema>;
export type InsertPersonCapability = z.infer<typeof insertPersonCapabilitySchema>;
