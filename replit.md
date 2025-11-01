# QuantisIQ - Digital Health Transformation Platform

## Overview
QuantisIQ is a digital health transformation platform featuring a premium marketing website and a secure governance platform. It provides digital health governance tools for NHS Primary Care Networks (PCNs) accessible via authenticated login. The project aims to empower healthcare organizations with robust digital health strategies and governance.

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
- **Animations**: Framer Motion
- **Routing**: Wouter
- **Forms**: React Hook Form with Zod validation
- **Design System**: Inter font, specific color palette (Indigo, Cyan, Background, Text Charcoal), 12px border radius, 1100px max width for content.
- **UI/UX Decisions**: Sticky nav, full-screen mobile menu, floating mobile CTA, responsive design, keyboard accessibility, SEO optimized, WCAG AA contrast.

### Backend (Express + TypeScript)
- **API**: Express.js with TypeScript.
- **Module System**: Pure ESM (no CommonJS requires). All imports are top-level ESM: multer, csv-parse/sync, fs promises/sync split.
- **Endpoints**: Contact form, comprehensive authentication (register, login, logout, user session, password reset, email verification), protected endpoints for platform data (programmes, hazards, vendors, sites) with multi-tenancy and RBAC.
- **Data Modeling**: Organizations, Sites, Users, Auth Tokens, Programmes, Governance (Hazards, CSRMs, Safety Files, DPIAs, DTAC), Deep Dive, Content.
- **Security**: Session-based auth (HttpOnly cookies), bcrypt (cost 12), rate limiting, account lockout, email verification, password reset, 2FA/TOTP.
- **Validation**: Zod schemas.
- **Error Handling**: Comprehensive with user-friendly messages.

### System Design Choices
- **Authentication System**: Enterprise-grade, session-based with HttpOnly cookies, bcrypt, rate limiting, account lockout, email verification, and password reset.
- **Multi-tenancy**: Supports multiple organizations with data isolation.
- **Dashboard**: Role-aware metrics, DCB0160 compliance, quick actions for governance.
- **Content Structure**: Homepage sections, standalone pages for Login, Platform, Case Studies, Insights.
- **App Shell Architecture**: Consistent layout for `/app` routes with branded header, collapsible nav, breadcrumbs, and Q-Stage tracker. Includes org/site switcher, global search, notifications, user menu. Branded cards with gradient borders. Interactive onboarding tour system.
- **App Pages**: 13 distinct app pages covering Practice Management, Operations, Governance, and Settings.
- **Settings & Onboarding**: 7-tab settings interface, ODS code lookup for sites with manual fallback, data source configuration, 3-step setup wizard.
- **Active Site & 5-D Navigation**: Context-based global active site selection. Navigation framework structured into 5 phases (Discover, Design, Decide, Deliver, Drive). Scope selector for PCN/ICB. GPAR analytics with Recharts visualizations. Account management with 2FA setup.
- **Population & Needs Analytics**: Unified `cohort_facts` PostgreSQL table for 11+ cohorts. Production-grade Ardens CSV parser with robust month detection (20+ header variants, filename patterns, ISO/DMY/named month regexes). Month inference API endpoint for UI auto-fill. Parser handles quoted fields, multi-column rows, em-dash placeholders, comma-formatted numerics. Backend APIs for cohort upload (with optional month param, 422 MONTH_REQUIRED error), summary, breakdown, trend, raw files, and deletion. UI provides cohort tiles, detailed cohort drawers with trends, breakdowns, and CSV upload (month selector with auto-fill, localStorage persistence, inferred vs selected month messaging)/history. Raw CSV files persisted.
- **Staff Matrix System (Legacy)**: 5 PostgreSQL tables for staff members, skills catalog, responsibilities catalog, staff skills, and staff responsibilities. Catalog auto-loader from CSV seed files. Backend APIs for staff CRUD, skill/responsibility management, matrix view, import/export.
- **Capabilities & Dispositions Catalog System**: Vendor-agnostic capabilities tracking with 5 new PostgreSQL tables: `staff` (org staff members), `capabilities` (85 clinical/admin capabilities), `dispositions` (30 care dispositions), `disposition_capabilities` (requirements join table), `staff_capabilities` (level 0/1/2 + authorisation tracking). JSON-based seed system at `scripts/seedCatalog.ts` loads catalog data from `seed/capabilities.json` and `seed/dispositions.json`. Backend APIs: GET /api/catalog/capabilities, GET /api/catalog/dispositions (with requires array), GET /api/coverage/dispositions (coverage analysis), POST /api/staff (create staff), POST /api/staff/:id/capabilities (set capability level/auth). Frontend: "People & Roles" page with Capabilities Matrix tab showing two views: (1) Capabilities Matrix - staff list with role codes, (2) Dispositions Coverage - visual coverage indicators showing which dispositions are covered by staff with required capabilities at level ≥2. Security: Multi-tenant with orgId enforcement, no cross-tenant writes allowed, team filtering via array.includes().
- **Deployment Context & Site Management System**: Global deployment scope management with 2 enhanced PostgreSQL tables: `sites` table extended with `isActive` (boolean) and `inDeploymentScope` (boolean) fields, plus new `deploymentContexts` table (orgId unique, selectedSiteIds varchar[], activeSiteId varchar nullable). Sites are authoritative source for organizations with ODS code integration. Backend APIs: GET/POST /api/org/:orgId/sites (list/create sites), PATCH /api/site/:siteId (update site with automatic deployment context sync), GET/PATCH /api/deployment/:orgId (retrieve/update deployment context). Key sync mechanism: PATCH /api/site/:siteId automatically updates deploymentContexts.selectedSiteIds when inDeploymentScope changes - adds siteId when scope enabled, removes when disabled. Frontend: Practice Profile page (/discover/practice-profile) with Sites Manager table showing ODS code, name, address, postcode, and "In Scope" toggle switch. Add Site dialog with NHS ODS API lookup and manual entry fallback. DeploymentContext React provider (client/src/context/DeploymentContext.tsx) manages global state with React Query integration. Security: Multi-tenant enforcement via session orgId, no cross-tenant site access. E2E tested: site creation, scope toggling, context synchronization, DB consistency, state persistence across page reloads.

## External Dependencies
- **Database**: PostgreSQL (Neon for persistent data storage, WebSocket connection pooling).
- **ORM**: Drizzle ORM.