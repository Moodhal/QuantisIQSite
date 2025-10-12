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
    - `/api/auth/login`, `/api/auth/logout`, `/api/auth/me` for JWT-based authentication.
    - Protected endpoints for `/api/programmes`, `/api/hazards`, `/api/vendors`, `/api/sites` with multi-tenant data isolation and role-based access control (ORG_ADMIN, CSO, GOV_LEAD, SERVICE_MANAGER, VIEWER, AUDITOR).
- **Data Modeling**: Comprehensive data model including Organizations, Sites, Users, Programmes (Cervical Screening, Childhood Immunisations), Governance (Hazards, CSRMs, Safety Files, DPIAs, DTAC), Deep Dive (Vendor evaluations), and Content (Templates).
- **Security**: JWT-based authentication with bcrypt hashing, secure token management, protected API routes with auth middleware, and multi-tenant isolation enforced at the storage layer.
- **Validation**: Zod schemas for request validation.
- **Error Handling**: Comprehensive error handling with user-friendly messages.

### System Design Choices
- **Authentication System**: JWT-based with bcrypt password hashing, login/logout endpoints, and secure token management.
- **Multi-tenancy**: Designed to support multiple organizations with data isolation at the storage layer.
- **Dashboard**: Role-aware metrics cards (Sites, Programmes, Hazards, Vendors), DCB0160 compliance tracking, quick actions panel for governance workflows, and real-time data from the seeded database.
- **Content Structure**: Homepage sections include Header, Hero, About, Services, Platform, Our Experience, Insights, Governance Flow, FAQ, Contact, and Footer. Standalone pages for Login, Platform overview, Case Studies, and Insights articles.

## External Dependencies
- **Database**: PostgreSQL database managed by Neon for persistent data storage, utilizing WebSocket connection pooling.
- **ORM**: Drizzle ORM for database interaction.