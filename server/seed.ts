import { db } from "./db";
import * as schema from "../shared/schema";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export async function seedPlatformData() {
  console.log("🌱 Seeding platform data...");

  // Create organization
  const [org] = await db.insert(schema.orgs).values({
    name: "NW London PCN",
    type: "PCN",
  }).returning();

  console.log("✓ Created org:", org.name);

  // Create sites
  const sites = await db.insert(schema.sites).values([
    {
      orgId: org.id,
      odsCode: "Y12345",
      name: "Harrow Medical Centre",
      postcode: "HA1 2AB",
      icbCode: "QRV",
      pcnCode: "NWL01",
      listSize: 8500,
    },
    {
      orgId: org.id,
      odsCode: "Y12346",
      name: "Brent Health Partners",
      postcode: "NW10 3CD",
      icbCode: "QRV",
      pcnCode: "NWL01",
      listSize: 12000,
    },
    {
      orgId: org.id,
      odsCode: "Y12347",
      name: "Ealing Family Practice",
      postcode: "W5 4EF",
      icbCode: "QRV",
      pcnCode: "NWL01",
      listSize: 6800,
    },
    {
      orgId: org.id,
      odsCode: "Y12348",
      name: "Hillingdon GP Surgery",
      postcode: "UB10 5GH",
      icbCode: "QRV",
      pcnCode: "NWL01",
      listSize: 9200,
    },
    {
      orgId: org.id,
      odsCode: "Y12349",
      name: "Westminster Primary Care",
      postcode: "W2 6IJ",
      icbCode: "QRV",
      pcnCode: "NWL01",
      listSize: 7500,
    },
  ]).returning();

  console.log("✓ Created 5 sites");

  // Create demo users with different roles (bcrypt cost 12)
  const hashedPassword = await bcrypt.hash("password123", 12);
  
  const users = await db.insert(schema.platformUsers).values([
    {
      email: "admin@nwlondonpcn.nhs.uk",
      name: "Sarah Chen",
      passwordHash: hashedPassword,
      role: "ORG_ADMIN",
      orgId: org.id,
      emailVerifiedAt: new Date(), // Pre-verified for dev testing
    },
    {
      email: "cso@nwlondonpcn.nhs.uk",
      name: "Dr. James Mitchell",
      passwordHash: hashedPassword,
      role: "CSO",
      orgId: org.id,
      emailVerifiedAt: new Date(),
    },
    {
      email: "gov@nwlondonpcn.nhs.uk",
      name: "Priya Sharma",
      passwordHash: hashedPassword,
      role: "GOV_LEAD",
      orgId: org.id,
      emailVerifiedAt: new Date(),
    },
    {
      email: "manager@nwlondonpcn.nhs.uk",
      name: "David Thompson",
      passwordHash: hashedPassword,
      role: "SERVICE_MANAGER",
      orgId: org.id,
      emailVerifiedAt: new Date(),
    },
    {
      email: "auditor@nwlondonpcn.nhs.uk",
      name: "Emma Wilson",
      passwordHash: hashedPassword,
      role: "AUDITOR",
      orgId: org.id,
      emailVerifiedAt: new Date(),
    },
  ]).returning();

  console.log("✓ Created 5 demo users (password: password123)");

  // Create founder admin user (dev only)
  const IS_DEV = process.env.APP_ENV !== "prod" && process.env.NODE_ENV !== "production";
  if (IS_DEV) {
    const founderPassword = crypto.randomBytes(16).toString('hex');
    const founderHash = await bcrypt.hash(founderPassword, 12);
    
    await db.insert(schema.platformUsers).values({
      email: "founder@quantisiq.dev",
      name: "Founder Admin",
      passwordHash: founderHash,
      role: "ORG_ADMIN",
      orgId: null,
      emailVerifiedAt: new Date(),
    });
    
    console.log(`✓ Created founder admin: founder@quantisiq.dev`);
    console.log(`  Password: ${founderPassword}`);
  }

  // Create programmes
  const programmes = await db.insert(schema.programmes).values([
    {
      orgId: org.id,
      name: "Cervical Screening",
      category: "Screening",
      enabled: true,
      ownerUserId: users[1].id, // CSO
      reviewCadenceDays: 90,
    },
    {
      orgId: org.id,
      name: "Childhood Immunisations",
      category: "Immunisation",
      enabled: true,
      ownerUserId: users[2].id, // GOV_LEAD
      reviewCadenceDays: 30,
    },
    {
      orgId: org.id,
      name: "Carers Review",
      category: "Population",
      enabled: true,
      ownerUserId: users[3].id, // SERVICE_MANAGER
      reviewCadenceDays: 180,
    },
    {
      orgId: org.id,
      name: "Diabetes Annual Review",
      category: "LTC",
      enabled: false,
      reviewCadenceDays: 365,
    },
    {
      orgId: org.id,
      name: "Online Consultation Access",
      category: "Access",
      enabled: false,
      reviewCadenceDays: 30,
    },
  ]).returning();

  console.log("✓ Created 5 programmes (3 enabled)");

  // Create cohort definitions
  await db.insert(schema.cohortDefs).values([
    {
      programmeId: programmes[0].id,
      version: 1,
      rules: {
        age: { min: 25, max: 64 },
        gender: "F",
        exclusions: ["hysterectomy", "opt_out"],
      },
      notes: "Cervical screening eligibility per NHS guidelines",
    },
    {
      programmeId: programmes[1].id,
      version: 1,
      rules: {
        age: { min: 0, max: 5 },
        vaccinations: ["MMR", "DTP", "Polio"],
      },
      notes: "Childhood immunisation schedule 0-5 years",
    },
  ]);

  // Create templates
  await db.insert(schema.templates).values([
    {
      programmeId: programmes[0].id,
      channel: "SMS",
      languageCode: "EN",
      readabilityGrade: 6,
      version: 1,
      content: "Hi {NAME}, you're due for your cervical screening. Book online at {LINK} or call us on {PHONE}. NHS Cervical Screening Programme.",
      status: "Approved",
      approvedAt: new Date(),
    },
    {
      programmeId: programmes[0].id,
      channel: "SMS",
      languageCode: "UR",
      readabilityGrade: 6,
      version: 1,
      content: "{NAME}، آپ کا سروائیکل سکریننگ ٹیسٹ مقرر ہے۔ {LINK} پر آن لائن بک کریں یا {PHONE} پر کال کریں۔",
      status: "Approved",
      approvedAt: new Date(),
    },
    {
      programmeId: programmes[1].id,
      channel: "NHS_APP",
      languageCode: "EN",
      readabilityGrade: 7,
      version: 1,
      content: "Your child {CHILD_NAME} is due for their {VACCINE_NAME} vaccination. Please book an appointment at your earliest convenience.",
      status: "Draft",
    },
  ]);

  console.log("✓ Created templates with EN/Urdu variants");

  // Create campaigns with metrics
  const campaigns = await db.insert(schema.campaigns).values([
    {
      programmeId: programmes[0].id,
      name: "Cervical Screening Recall Q4 2024",
      channel: "SMS",
      schedule: "Weekly batch on Mondays",
      status: "Running",
    },
    {
      programmeId: programmes[1].id,
      name: "MMR Booster Reminder",
      channel: "NHS_APP",
      schedule: "Real-time on due date",
      status: "Running",
    },
  ]).returning();

  // Create campaign metrics for last 8 weeks
  const now = new Date();
  const metrics = [];
  for (let i = 0; i < 8; i++) {
    const weekStart = new Date(now);
    weekStart.setDate(weekStart.getDate() - (i * 7));
    
    metrics.push({
      campaignId: campaigns[0].id,
      weekStart,
      invited: 120 + Math.floor(Math.random() * 40),
      responded: 45 + Math.floor(Math.random() * 20),
      completed: 38 + Math.floor(Math.random() * 15),
    });
    
    metrics.push({
      campaignId: campaigns[1].id,
      weekStart,
      invited: 85 + Math.floor(Math.random() * 30),
      responded: 62 + Math.floor(Math.random() * 15),
      completed: 58 + Math.floor(Math.random() * 12),
    });
  }

  await db.insert(schema.campaignMetrics).values(metrics);
  console.log("✓ Created campaigns with 8 weeks of metrics");

  // Create hazards
  const hazards = await db.insert(schema.hazards).values([
    {
      siteId: sites[0].id,
      productName: "Anima Patient Portal",
      description: "Potential for incorrect patient identification during online appointment booking",
      severity: 4,
      likelihood: 3,
      riskRating: 12,
      status: "Mitigating",
      ownerUserId: users[1].id, // CSO
      nextReviewDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
    },
    {
      siteId: sites[1].id,
      productName: "Accurx Messaging",
      description: "Risk of delayed clinical response to urgent patient messages",
      severity: 5,
      likelihood: 2,
      riskRating: 10,
      status: "Assessed",
      ownerUserId: users[1].id,
      nextReviewDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days
    },
    {
      siteId: sites[2].id,
      productName: "Digital Triage System",
      description: "Incomplete symptom capture may miss red flags",
      severity: 5,
      likelihood: 3,
      riskRating: 15,
      status: "New",
      ownerUserId: users[2].id, // GOV_LEAD
      nextReviewDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days
    },
  ]).returning();

  console.log("✓ Created 3 hazards");

  // Create CSRMs
  await db.insert(schema.csrms).values([
    {
      hazardId: hazards[0].id,
      mitigations: "Two-factor patient verification; mandatory NHS number check; staff training on ID verification",
      residualRisk: 4,
      status: "Approved",
      approvedAt: new Date(),
    },
    {
      hazardId: hazards[1].id,
      mitigations: "Clinical triage SOP; maximum response time SLAs; escalation pathways for urgent messages",
      residualRisk: 3,
      status: "In Review",
    },
  ]);

  console.log("✓ Created CSRMs");

  // Create safety files
  await db.insert(schema.safetyFiles).values([
    {
      orgId: org.id,
      version: 2,
    },
    {
      orgId: org.id,
      siteId: sites[0].id,
      version: 1,
    },
  ]);

  // Create safety case
  await db.insert(schema.safetyCases).values({
    siteId: sites[0].id,
    sections: {
      introduction: "Digital services safety case for Harrow Medical Centre",
      scope: "Online booking, digital triage, patient messaging",
      hazards: "See hazard log HAZ-001 to HAZ-003",
      mitigations: "Multi-layer controls per CSRM register",
      residualRisks: "Acceptable per DCB0160 framework",
    },
    status: "Draft",
  });

  // Create DPIA
  await db.insert(schema.dpias).values({
    siteId: sites[0].id,
    programmeId: programmes[0].id,
    content: {
      purpose: "Cervical screening recall via SMS",
      legalBasis: "Public health task under UK GDPR Article 6(1)(e)",
      dataMinimisation: "Only NHS number, name, contact details processed",
      retention: "90 days post-campaign completion",
      securityMeasures: "Encrypted storage, NHS Mail transfer only",
    },
    status: "Approved",
  });

  console.log("✓ Created safety case and DPIA");

  // Create DTAC evidence
  await db.insert(schema.dtacEvidence).values([
    {
      siteId: sites[0].id,
      domain: "Clinical Safety",
      status: "Green",
      linkUrl: "https://drive.example.com/dtac-clinical-safety",
    },
    {
      siteId: sites[0].id,
      domain: "Data Protection",
      status: "Green",
      linkUrl: "https://drive.example.com/dtac-dpia",
    },
    {
      siteId: sites[0].id,
      domain: "Accessibility",
      status: "Amber",
      linkUrl: "https://drive.example.com/dtac-wcag-audit",
    },
    {
      siteId: sites[0].id,
      domain: "User Experience",
      status: "Green",
    },
    {
      siteId: sites[1].id,
      domain: "Clinical Safety",
      status: "Amber",
    },
  ]);

  // Create incidents
  await db.insert(schema.incidents).values([
    {
      siteId: sites[0].id,
      title: "Incorrect appointment time displayed",
      description: "Patient booked 2pm appointment but portal showed 3pm",
      severity: "Med",
      occurredAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
      linkedHazardId: hazards[0].id,
      actions: "Portal display bug fixed; patient contacted and rebooked",
      status: "Closed",
    },
    {
      siteId: sites[1].id,
      title: "Delayed response to urgent message",
      description: "Clinical message flagged urgent not triaged for 4 hours",
      severity: "High",
      occurredAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      linkedHazardId: hazards[1].id,
      actions: "Review of triage SOP underway; staff reminded of escalation protocol",
      status: "Open",
    },
  ]);

  console.log("✓ Created DTAC evidence and incidents");

  // Create vendor evaluations
  const vendors = await db.insert(schema.vendorEvaluations).values([
    {
      orgId: org.id,
      siteId: sites[0].id,
      vendorName: "Anima",
      productType: "Patient Portal",
      useCase: "Online appointment booking, test results viewing, repeat prescriptions",
      risksText: "Patient ID errors, data breach via portal, accessibility gaps",
      evidenceScore: 8,
      securityScore: 9,
      accessibilityScore: 6,
      integrationsText: "EMIS, SystmOne, Vision via API",
      priceText: "£2.50 per registered patient/year",
      contractStatus: "In negotiation",
      quantisiqScore: 78,
      initialImpressions: "Strong security posture and NHS integration. Some accessibility concerns around screen reader compatibility and color contrast ratios.",
      recommendation: "A",
      status: "Reviewed",
      coolOffUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      notes: "Recommended pending accessibility improvements",
    },
    {
      orgId: org.id,
      vendorName: "Accurx",
      productType: "Messaging Platform",
      useCase: "Patient-clinician messaging, appointment reminders, health campaigns",
      risksText: "Delayed clinical response, message content safety, patient confidentiality",
      evidenceScore: 9,
      securityScore: 10,
      accessibilityScore: 8,
      integrationsText: "Native EMIS/SystmOne integration",
      priceText: "£0.80 per patient per year",
      contractStatus: "Active",
      quantisiqScore: 88,
      initialImpressions: "Excellent security and established NHS user base. Strong clinical governance features including message categorization and SLA tracking.",
      recommendation: "A",
      status: "Contracted",
      notes: "Already deployed at 3 sites; expand to remaining 2",
    },
  ]).returning();

  console.log("✓ Created 2 vendor evaluations (Anima, Accurx)");

  // Create vendor meetings
  await db.insert(schema.vendorMeetings).values([
    {
      evaluationId: vendors[0].id,
      date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), // 14 days ago
      attendees: "Sarah Chen (PCN), Anima team (3), Dr. Mitchell (CSO)",
      minutes: "Product demo focused on DCB0160 compliance. Accessibility roadmap discussed. DPIA template provided.",
    },
    {
      evaluationId: vendors[1].id,
      date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
      attendees: "PCN Board, Accurx Clinical Lead",
      minutes: "Contract renewal discussion. New AI triage features presented. Security audit results shared.",
    },
  ]);

  // Create decision for Accurx
  await db.insert(schema.decisions).values({
    entity: "vendor_evaluation",
    entityId: vendors[1].id,
    selectedOption: "Option A: Proceed with contract renewal and phased rollout",
    rationale: "Strong safety record, proven integration, cost-effective. Clinical team confidence high.",
    approverUserId: users[0].id, // ORG_ADMIN
    decidedAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
    pdfUrl: "/decisions/accurx-decision-2024-09.pdf",
  });

  console.log("✓ Created vendor meetings and decision");

  // Create recommendations for programmes
  await db.insert(schema.recommendations).values([
    {
      programmeId: programmes[0].id,
      optionLabel: "Option A: Increase SMS frequency to fortnightly",
      rationale: "Higher touchpoint may improve uptake among hard-to-reach cohorts",
      risk: "Potential for message fatigue; cost increase of £800/month",
      status: "Proposed",
      coolOffUntil: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    },
    {
      programmeId: programmes[0].id,
      optionLabel: "Option B: Maintain monthly cadence with improved targeting",
      rationale: "Focus on non-responders with personalized messaging and callback offer",
      risk: "Lower incremental reach but better cost-efficiency",
      status: "Proposed",
      coolOffUntil: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    },
  ]);

  // Create findings
  await db.insert(schema.findings).values([
    {
      programmeId: programmes[0].id,
      severity: "High",
      description: "Uptake among 25-30 age group is 23% below PCN average",
      ownerUserId: users[2].id, // GOV_LEAD
      dueDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days
      status: "Open",
    },
    {
      programmeId: programmes[1].id,
      severity: "Med",
      description: "MMR booster completion rate dropped 8% in last quarter",
      ownerUserId: users[3].id, // SERVICE_MANAGER
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      status: "In Progress",
    },
  ]);

  console.log("✓ Created recommendations and findings");

  // Create connectors
  await db.insert(schema.connectors).values([
    {
      siteId: sites[0].id,
      type: "ODS",
      status: "CONNECTED",
      lastRefreshAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      nextRefreshAt: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
    },
    {
      siteId: sites[0].id,
      type: "GPPS",
      status: "CONNECTED",
      lastRefreshAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      nextRefreshAt: new Date(Date.now() + 83 * 24 * 60 * 60 * 1000), // Quarterly
    },
    {
      siteId: sites[0].id,
      type: "GPAD",
      status: "MANUAL",
      lastRefreshAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    },
    {
      siteId: sites[0].id,
      type: "NHS_APP",
      status: "MANUAL",
    },
    {
      siteId: sites[1].id,
      type: "ODS",
      status: "CONNECTED",
      lastRefreshAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      nextRefreshAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    },
  ]);

  // Create baselines
  await db.insert(schema.baselines).values([
    { siteId: sites[0].id, metric: "LIST_SIZE", period: "2024-Q4", value: 8500 },
    { siteId: sites[0].id, metric: "GPPS_ACCESS", period: "2024-Q3", value: 68 },
    { siteId: sites[0].id, metric: "FFT", period: "2024-Q4", value: 82 },
    { siteId: sites[0].id, metric: "QOF_SCORE", period: "2023-24", value: 94 },
    { siteId: sites[1].id, metric: "LIST_SIZE", period: "2024-Q4", value: 12000 },
    { siteId: sites[1].id, metric: "GPPS_ACCESS", period: "2024-Q3", value: 72 },
    { siteId: sites[2].id, metric: "LIST_SIZE", period: "2024-Q4", value: 6800 },
    { siteId: sites[2].id, metric: "GPPS_ACCESS", period: "2024-Q3", value: 65 },
  ]);

  console.log("✓ Created connectors and baselines");

  console.log("\n✅ Platform seed data complete!");
  console.log("\n📧 Demo users (all password: password123):");
  console.log("   admin@nwlondonpcn.nhs.uk (ORG_ADMIN)");
  console.log("   cso@nwlondonpcn.nhs.uk (CSO)");
  console.log("   gov@nwlondonpcn.nhs.uk (GOV_LEAD)");
  console.log("   manager@nwlondonpcn.nhs.uk (SERVICE_MANAGER)");
  console.log("   auditor@nwlondonpcn.nhs.uk (AUDITOR)");
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedPlatformData()
    .then(() => {
      console.log("Seed completed successfully");
      process.exit(0);
    })
    .catch((error) => {
      console.error("Seed failed:", error);
      process.exit(1);
    });
}
