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
- **Staff Matrix System**: 5 PostgreSQL tables for staff members, skills catalog, responsibilities catalog, staff skills, and staff responsibilities. Catalog auto-loader from CSV seed files. Backend APIs for staff CRUD, skill/responsibility management, matrix view, import/export. "People & Roles" page with Analytics and Staff Matrix views (list/matrix), coverage metrics, and gap detection.

## External Dependencies
- **Database**: PostgreSQL (Neon for persistent data storage, WebSocket connection pooling).
- **ORM**: Drizzle ORM.