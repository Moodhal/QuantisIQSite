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
- **Data Modeling**: Comprehensive data model including Organizations, Sites, Users (with auth fields: passwordHash, emailVerifiedAt, failedLoginAttempts, lockedUntil), Auth Tokens (for verification/reset), Programmes (Cervical Screening, Childhood Immunisations), Governance (Hazards, CSRMs, Safety Files, DPIAs, DTAC), Deep Dive (Vendor evaluations), and Content (Templates).
- **Security**: 
    - **Session-based authentication** with HttpOnly cookies (express-session + connect-pg-simple)
    - **bcrypt cost 12** for password hashing with constant-time comparison
    - **Rate limiting**: 5 login attempts per minute per IP
    - **Account lockout**: 10 failed attempts locks account for 15 minutes
    - **Token security**: Email verification tokens (7 days), password reset tokens (1 hour)
    - Protected API routes with auth middleware and multi-tenant isolation
- **Validation**: Zod schemas for request validation.
- **Error Handling**: Comprehensive error handling with user-friendly messages.

### System Design Choices
- **Authentication System**: Enterprise-grade session-based auth with HttpOnly cookies, bcrypt cost 12, rate limiting (5/min), account lockout (10 attempts = 15 min), email verification, and password reset flows. Dev-friendly with verifyUrl/resetUrl in development mode.
- **Multi-tenancy**: Designed to support multiple organizations with data isolation at the storage layer.
- **Dashboard** (`/app/home`): 
    - **Status Strip**: Organization/site context, time period selector, data freshness indicator, connector status badges (ODS, GPPS, FFT, QOF, GPAD, NHS App)
    - **Role-Aware Top Cards**: Dynamic top row showing 4 cards based on user role:
        - **CSO/Ops Manager**: My Actions, Reviews Due, High Risks, Incidents
        - **Viewer/ICB**: Assurance RAG, Overdue Governance, Top Residual Risks, DTAC Progress
        - **Service Manager**: Sites Needing Attention, Releases & Changes, etc.
    - **Dashboard Cards**: 13+ metric cards with sparkline charts, RAG status badges (Red/Amber/Green), and contextual tooltips
    - **Deep Dive Summary Strip**: Full-width vendor evaluation status with programme review badges and CTA button
    - **Quick Actions Panel**: Governance workflow shortcuts (Start Hazard Workshop, Review CSRMs) and tertiary links (Add Programme, Create Campaign)
    - **Additional Metrics**: Digital Access (GPAD), NHS App Uptake, Programme Heatmap, Website Audit Score, DTAC Progress
    - **Navigation**: All cards clickable with filter preservation via query parameters; routes to placeholder pages with "Coming Soon" content
    - **Accessibility**: Complete test ID coverage, keyboard navigation (Tab + Enter), ARIA labels, responsive grid (3→2→1 cols)
- **Settings Area** (`/app/settings`):
    - **Access Control**: Admin-only (ORG_ADMIN role), accessible via Settings button in app header
    - **7 Tabs**: Organisation, Sites, Data Sources, Users & Roles, Notifications, Branding, Privacy
    - **Sites Management**: 
        - ODS code lookup with automatic site information retrieval (name, address, postcode, ICB/PCN codes, IMD decile)
        - Single and bulk site addition
        - ODS data refresh capability
        - Site removal with multi-tenant isolation
    - **Data Sources Configuration**:
        - 6 NHS data connectors: GPAD, NHS App, QOF, FFT, GPPS, IMD
        - Three modes per connector: ON (auto-refresh), MANUAL (CSV upload), OFF (disabled)
        - Manual refresh with real-time data fetching
        - CSV upload capability for manual data
        - Last refresh timestamp tracking
    - **Backend API Endpoints** (all with auth middleware and multi-tenant isolation):
        - `GET /api/sites` - List sites
        - `POST /api/sites` - Add site via ODS lookup with validation
        - `POST /api/sites/bulk` - Bulk add sites
        - `POST /api/sites/:id/refresh` - Refresh site from ODS
        - `DELETE /api/sites/:id` - Remove site
        - `GET /api/connectors` - List connectors
        - `POST /api/connectors` - Create connector with validation
        - `PATCH /api/connectors/:id` - Update connector mode/notes
        - `POST /api/connectors/:id/refresh` - Fetch latest data
        - `POST /api/connectors/:id/upload` - Manual CSV upload
    - **Data Helpers**:
        - `server/lib/ods-lookup.ts`: Live ODS API integration with mock fallback
        - `server/lib/connector-fetchers.ts`: 6 NHS data source fetchers with headline metrics and 8-week time series
- **Content Structure**: Homepage sections include Header, Hero, About, Services, Platform, Our Experience, Insights, Governance Flow, FAQ, Contact, and Footer. Standalone pages for Login, Platform overview, Case Studies, and Insights articles.

## External Dependencies
- **Database**: PostgreSQL database managed by Neon for persistent data storage, utilizing WebSocket connection pooling.
- **ORM**: Drizzle ORM for database interaction.