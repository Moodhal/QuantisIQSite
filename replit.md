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
- **People & Roles - Refactored Normalized System**: Complete refactor using central catalogues and normalized data model. **Schema**: 3 PostgreSQL tables: `people` (person_id UUID, org_id, name, email, role RoleId, works_remote_only), `person_sites` (person_id, site_id, f2f_allowed - join table), `person_capabilities` (cap_id UUID, person_id, hat HatId, level 'L0'|'L1'|'L2', special_status, supervisor, notes). **Catalogues** (`shared/catalogues.ts`): Single source of truth with 24 NHS ROLES (GP Partner, ANP, Practice Nurse, etc.), 35 capability HATS (Clinical Assessment, Prescribing, Care Planning, etc. grouped by category), 3 LEVELS (L0/L1/L2 with grey/amber/green colors), 3 SPECIAL_STATUS values. Includes HAT_BY_ID, ROLE_BY_ID helpers for efficient lookups. **Integration**: Sites sourced from deploymentContext.selectedSiteIds. Coverage filtered by deployment scope. **CSV**: Import/export matching Excel v3 format (People + Capabilities long format). **Backend - Phase 2 Complete**: 12 storage methods (getAllPeople, getPersonById with optional orgId, createPerson, updatePerson, deletePerson, getPersonSites, setPersonSites, getPersonCapabilities, createPersonCapability, updatePersonCapability, deletePersonCapability, getCapabilityById) with multi-tenant security enforcement at storage layer. 11 secure API endpoints (GET/POST /api/people, PATCH/DELETE /api/person/:personId, GET/POST /api/person/:personId/sites, GET/POST /api/person/:personId/capabilities, PATCH/DELETE /api/capability/:capId). Multi-tenant isolation enforced via orgId threading through storage queries, preventing cross-tenant data access with 404 responses for unauthorized lookups. **Capability Selection UI - Complete**: Full-screen multi-select dialog with chip-based selection interface, inline L0/L1/L2 level toggles (color-coded: grey/amber/green), category accordions, search functionality, role-based recommendations (10 most common capabilities by default), and comprehensive sync mutation that performs 3-way diff (add/update/delete) with parallel API execution and informative toast messages (e.g., "1 added, 1 updated, 1 removed (4 total)"). Dialog properly pre-populates existing capabilities by ensuring allCapabilities query is enabled when dialog opens. **Status**: Phase 1 & 2 complete. Remaining: Phase 3 frontend refactor (Capabilities Matrix, Dispositions Coverage, People form), CSV implementation.
- **Deployment Context & Site Management System**: Global deployment scope management with 2 enhanced PostgreSQL tables: `sites` table extended with `isActive` (boolean) and `inDeploymentScope` (boolean) fields, plus new `deploymentContexts` table (orgId unique, selectedSiteIds varchar[], activeSiteId varchar nullable). Sites are authoritative source for organizations with ODS code integration. **ODS Lookup System**: Backend searches local epraccur.csv database (16,685 NHS practices) via GET /api/ods-lookup/:code endpoint using headerless CSV parsing (positional columns). Returns practice ODS code, name, full address, and postcode. Frontend displays success with green box or falls back to manual entry on 404. Backend APIs: GET/POST /api/org/:orgId/sites (list/create sites), PATCH /api/site/:siteId (update site with automatic deployment context sync), GET/PATCH /api/deployment/:orgId (retrieve/update deployment context). Key sync mechanism: PATCH /api/site/:siteId automatically updates deploymentContexts.selectedSiteIds when inDeploymentScope changes - adds siteId when scope enabled, removes when disabled. Frontend: Practice Profile page (/discover/practice-profile) with Sites Manager table showing ODS code, name, address, postcode, and "In Scope" toggle switch. Add Site dialog with local ODS database lookup and manual entry fallback. DeploymentContext React provider (client/src/context/DeploymentContext.tsx) manages global state with React Query integration. Security: Multi-tenant enforcement via session orgId, no cross-tenant site access. E2E tested: site creation, ODS lookup, scope toggling, context synchronization, DB consistency, state persistence across page reloads.

## External Dependencies
- **Database**: PostgreSQL (Neon for persistent data storage, WebSocket connection pooling).
- **ORM**: Drizzle ORM.