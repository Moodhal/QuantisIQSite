# QuantisIQ - Digital Health Transformation Platform

## Overview
QuantisIQ is a comprehensive digital health transformation solution. It features a premium marketing website, designed with an Apple-inspired aesthetic, to showcase QuantisIQ's consultancy services. Concurrently, it offers a secure governance platform, with an MVP providing digital health governance tools for NHS Primary Care Networks (PCNs) accessible via authenticated login. The project aims to empower healthcare organizations with robust digital health strategies and governance.

## User Preferences
- Premium, minimal, Apple-like design aesthetic
- Calm gradients and balanced spacing
- Small, elegant logo usage (header and footer only)
- Professional healthcare-focused content
- Interactive elements with subtle animations

## System Architecture

### Frontend (React + TypeScript)
- **Framework**: React with Vite, TypeScript
- **Styling**: Tailwind CSS + Shadcn UI components
- **Animations**: Framer Motion for smooth transitions and scroll effects
- **Routing**: Wouter for client-side routing
- **Forms**: React Hook Form with Zod validation
- **Design System**:
    - **Colors**: Primary Indigo (`#3E4DE5`), Secondary Cyan (`#00C6C6`), Background (`#F9FAFB`), Text Charcoal (`#222222`)
    - **Typography**: Inter font family
    - **Border Radius**: 12px for cards and buttons
    - **Max Width**: 1100px for centered content sections
- **UI/UX Decisions**:
    - Sticky navigation with dual-logo system and gradient hover effects.
    - Full-screen mobile menu with slide-over animation, focus trap, and ARIA labels.
    - Floating Mobile CTA (pill button) for booking consultations, visible on small viewports.
    - Responsive design for all components, including a vertical stepper layout for GovernanceFlow on mobile.
    - Interactive elements (service cards, FAQ accordions) with keyboard accessibility.
    - SEO optimized with meta tags, Open Graph, and JSON-LD structured data for FAQs.
    - Accessible color contrast (WCAG AA).
    - Performance-optimized animations using CSS transforms/opacity.

### Backend (Express + TypeScript)
- **API**: Express.js with TypeScript for backend services.
- **Contact Form API**: `/api/contact` endpoint for consultation requests.
- **Platform API (MVP)**:
    - **Authentication Endpoints**: 
        - `POST /api/auth/register` - User registration with email verification
        - `POST /api/auth/login` - Login with rate limiting and account lockout
        - `POST /api/auth/logout` - Session destruction
        - `GET /api/auth/me` - Current user from session
        - `POST /api/auth/forgot-password` - Password reset request
        - `POST /api/auth/reset-password` - Password reset with token
        - `GET /api/auth/verify` - Email verification
    - Protected endpoints for `/api/programmes`, `/api/hazards`, `/api/vendors`, `/api/sites` with multi-tenant data isolation and role-based access control (ORG_ADMIN, CSO, GOV_LEAD, SERVICE_MANAGER, VIEWER, AUDITOR).
- **Data Modeling**: Comprehensive data model including Organizations, Sites (with pcnName/icbName for manual override), Users (with auth fields: passwordHash, emailVerifiedAt, failedLoginAttempts, lockedUntil, twoFactorSecret, twoFactorEnabled), Auth Tokens (for verification/reset), Programmes (Cervical Screening, Childhood Immunisations), Governance (Hazards, CSRMs, Safety Files, DPIAs, DTAC), Deep Dive (Vendor evaluations), and Content (Templates).
- **Security**: 
    - **Session-based authentication** with HttpOnly cookies (express-session + connect-pg-simple)
    - **bcrypt cost 12** for password hashing with constant-time comparison
    - **Rate limiting**: 5 login attempts per minute per IP
    - **Account lockout**: 10 failed attempts locks account for 15 minutes
    - **Token security**: Email verification tokens (7 days), password reset tokens (1 hour)
    - **2FA/TOTP**: OTPAuth-based TOTP (SHA1, 6 digits, 30s period, ±1 window), QR code generation, login enforcement, password-required disable
    - Protected API routes with auth middleware and multi-tenant isolation
- **Validation**: Zod schemas for request validation.
- **Error Handling**: Comprehensive error handling with user-friendly messages.

### System Design Choices
- **Authentication System**: Enterprise-grade session-based auth with HttpOnly cookies, bcrypt cost 12, rate limiting (5/min), account lockout (10 attempts = 15 min), email verification, and password reset flows. Dev-friendly with verifyUrl/resetUrl in development mode.
- **Multi-tenancy**: Designed to support multiple organizations with data isolation at the storage layer.
- **Dashboard**: Role-aware metrics cards (Sites, Programmes, Hazards, Vendors), DCB0160 compliance tracking, quick actions panel for governance workflows, and real-time data from the seeded database.
- **Content Structure**: Homepage sections include Header, Hero, About, Services, Platform, Our Experience, Insights, Governance Flow, FAQ, Contact, and Footer. Standalone pages for Login, Platform overview, Case Studies, and Insights articles.
- **App Shell Architecture** (October 14, 2025):
    - **AppShell Component**: Consistent layout across all /app routes with branded header, collapsible left navigation, breadcrumbs, and Q-Stage tracker (Query→Quantify→Quote→Quickstart→Quality)
    - **Header Components**: QuantisIQ logo, org/site switcher, global search, notifications bell, and user menu with settings/logout
    - **Left Navigation**: 13 sections organized into Practice Management, Operations, Governance, and Settings groups
    - **Branded Cards**: `.card-brand` CSS utility class applying 12px border radius, 1px gradient border (indigo→cyan), soft shadow, 200ms transitions, and hover effects (lift + glow)
    - **Tour System**: Interactive onboarding with coachmarks, localStorage persistence (tour_seen_overview), and manual replay capability
    - **13 App Pages**: Overview, Practice Profile, People & Roles, Access & Triage, Communications, Recall, Workflow & Docs, AI Reception, Governance & Safety, Deep Dive & Vendors, Plan & Progress, Quality, Files, Settings
    - **Empty States**: Gradient icon backgrounds, helpful messages, and actionable CTAs (no mock data warnings)
    - **Brand Parity**: Strict adherence to Inter font (400/600/700), exact colors (#3E4DE5, #00C6C6, #F9FAFB, #222222), 12px radius, gradient borders on all cards
- **Settings & Onboarding** (October 14, 2025):
    - **Settings Page**: 7-tab interface (Organisation, Sites, Data Sources, Users & Roles, Notifications, Branding, Privacy)
    - **Sites Tab**: ODS code lookup with automatic practice details retrieval, manual entry fallback when lookup fails, sites table with refresh/delete actions
    - **Data Sources Tab**: Site-specific connector configuration for GPAD, NHS_APP, QOF, FFT, GPPS with mode selector (On/Manual/Off), CSV upload for manual mode, last refresh timestamps
    - **Setup Wizard**: 3-step first-run wizard (Add ODS → Pick data sources → Preview → Finish) with localStorage-based completion tracking
    - **Manual Fallback**: Both Setup Wizard and Sites Tab support manual practice entry when ODS lookup fails (requires ODS code + practice name, optional address/postcode/IMD decile)
    - **Data Sanitization**: Proper parsing of numeric fields (imdDecile), empty string → null conversion, PostgreSQL-safe payloads
    - **API Routes**: 
        - `GET /api/ods-lookup/:code` - Mock ODS lookup (returns 404 for invalid codes)
        - `POST /api/sites` - Create site with org isolation
        - `GET /api/sites` - List sites for current org
        - `DELETE /api/sites/:id` - Remove site
        - `GET /api/sites/:siteId/connectors` - List connectors
        - `POST /api/sites/:siteId/connectors` - Configure connector
- **Active Site & 5-D Navigation** (October 15, 2025):
    - **Active Site Context**: React context-based state management for global active site selection, shared across all pages via `client/src/context/ActiveSiteContext.tsx`
    - **5-D Navigation Framework**: Restructured AppShell navigation into 5 phases:
        - **Discover**: Overview, Practice Profile (with Active Site selection & PCN/ICB manual override)
        - **Design**: People & Roles, Access & Triage Analytics (GPAR integration with Recharts), Communications
        - **Decide**: Recall, Workflow & Docs, AI Reception
        - **Deliver**: Governance & Safety, Deep Dive & Vendors
        - **Drive**: Plan & Progress, Quality, Files
    - **Scope Selector**: Top-left header component displaying active site's PCN/ICB with toggle between PCN and ICB scope
    - **PCN/ICB Override**: Sites table includes optional pcnName/icbName fields for manual override when ODS data is incorrect
    - **GPAR Analytics**: Access & Triage dashboard with CSV-based GPAR data, appointment metrics (Total Appointments, DNA Rate), Recharts visualizations (line charts, bar charts), and data-testid compliance
    - **Profile Page**: Account management with personal info edit, password change (requires current password), and 2FA/TOTP setup with QR code generation, verification, and login enforcement
- **Population & Needs Analytics** (October 25, 2025):
    - **Cohort Data Model**: 10 PostgreSQL tables for population health analytics - 7 Ardens-derived cohorts (housebound, carers, veterans, AIS, RADF, homelessness, asylum/refugee) + 3 operational datasets (appointments, telephony, NHS App usage)
    - **Schema Design**: All cohort tables use composite key pattern (odsCode + uploadMonth) with hashedId for privacy, auto-generated UUIDs, and timestamp tracking
    - **CSV Upload Endpoints**: 7 POST endpoints (`/api/uploads/ardens/{cohortType}`) with column validation, PII rejection (unless ALLOW_PII=true), and month-based versioning
    - **Aggregation API**: `GET /api/population-needs/:odsCode` endpoint returns cohort prevalence, per-1k rates, and list size calculation from unique hashedIds using Drizzle SQL expressions (eq, and)
    - **Population & Needs Page** (`/discover/population-needs`):
        - Active site-aware cohort tiles displaying count and per-1k metrics
        - Month picker for temporal analysis (12-month rolling window)
        - Error handling UI for failed API requests
        - Upload cards for each cohort with CSV template download links
        - Integrated with Active Site context for practice-specific analytics
    - **Data Directories**: `/data/gpar/`, `/data/listsize/`, `/data/gpps/` for CSV storage
    - **Insert Schemas**: Complete Drizzle-Zod insert schemas for all 10 cohort/ops tables with proper type inference
- **Staff Matrix System** (October 27, 2025):
    - **Database Schema**: 5 PostgreSQL tables for comprehensive staff capability tracking:
        - `staff_members` - Core staff roster (id, orgId, siteOds, fullName, email, phone, jobTitle, roleGroup, employmentType, fte, startDate, notes)
        - `staff_skills_catalog` - Centralized skills library (36 clinical/admin skills with categories and recommended roles)
        - `staff_responsibilities_catalog` - Leadership/governance roles catalog (25 responsibilities)
        - `staff_skills` - Staff-skill junction with proficiency levels (1-4: Beginner/Intermediate/Advanced/Expert) and training need flags
        - `staff_responsibilities` - Staff-responsibility junction with ownership flags
    - **Catalog Auto-Loader**: Server startup process (`server/lib/staff-catalog-loader.ts`) automatically populates skills/responsibilities catalogs from CSV seed files if tables are empty
    - **Backend APIs** (14 RESTful endpoints):
        - `GET /api/staff/catalog` - Skills, responsibilities, and role-based skill packs
        - `GET/POST /api/staff/members` - Staff CRUD with org/site isolation
        - `PUT/DELETE /api/staff/members/:id` - Update/delete staff
        - `GET/POST /api/staff/members/:id/skills` - Skills management with proficiency tracking
        - `DELETE /api/staff/members/:id/skills/:skillKey` - Remove skill
        - `GET/POST /api/staff/members/:id/responsibilities` - Responsibilities with ownership flags
        - `DELETE /api/staff/members/:id/responsibilities/:key` - Remove responsibility
        - `GET /api/staff/matrix` - Aggregated matrix view with coverage metrics and gap detection
        - `POST /api/staff/import` - CSV bulk import
        - `GET /api/staff/export` - CSV export
    - **People & Roles Page** (`/discover/people-roles`): Tabbed interface with Analytics (NHSE workforce data) and Staff Matrix
        - **List View**: Staff table with Name, Role Group, Job Title, FTE, Skills Count, Responsibilities Count
        - **Matrix View**: Grid visualization toggle with skills proficiency and responsibility ownership across all staff
        - **Coverage Metrics**: Skills covered/total, responsibilities owned/total with FTE calculations
        - **Gaps Detection**: Missing skills and unowned responsibilities highlighted with badge UI
        - **Action Bar**: Add Staff, Import CSV, Export CSV, List/Matrix toggle buttons
        - **Empty States**: Onboarding-friendly prompts for first staff member addition
    - **Data Flow**: TanStack Query-based data fetching, multi-tenant org/site filtering, role-based access control (ORG_ADMIN for mutations)
    - **Seed Data**: `/data/staff/` directory with skills_catalog_seed.csv (36 skills), responsibilities_catalog_seed.csv (25 responsibilities), staff_import_template.csv
    - **Testing Instrumentation**: Comprehensive data-testid coverage on all interactive elements (tabs, buttons, toggles, table rows, cards, metrics) for automated testing

## External Dependencies
- **Database**: PostgreSQL database managed by Neon for persistent data storage, utilizing WebSocket connection pooling.
- **ORM**: Drizzle ORM for database interaction.