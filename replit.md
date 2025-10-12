# QuantisIQ - Digital Health Transformation Marketing Site

## Overview
A premium one-page marketing website for QuantisIQ, a digital health transformation and governance consultancy. The site features Apple-inspired design with calm gradients, balanced spacing, smooth animations, and comprehensive information about their services.

## Recent Changes
- **October 12, 2025**: Global navigation system and cross-route enhancements
  - **Header Navigation Overhaul**:
    - Updated navigation links: About | Services | Experience | Insights | FAQ | Contact (reordered for logical flow)
    - Added Login link to header for client access (links to /login page)
    - Enhanced Book Consultation CTA with cross-route navigation support (navigates to / then scrolls to #contact)
    - Implemented dual-logo system with smooth transitions based on scroll state
    - All navigation links support cross-route anchor navigation (work from any page)
  - **Mobile Navigation**:
    - Created full-screen mobile menu with slide-over animation (200-250ms)
    - Implemented accessibility features: focus trap, ESC key to close, ARIA labels, scroll lock
    - Added hamburger menu icon with animated bars
    - Mobile menu includes all nav links, Book Consultation CTA, and Login link
    - Proper keyboard navigation support (Enter/Space/Tab/Escape)
  - **Floating Mobile CTA**:
    - Bottom-right pill button with "Book" text linking to /#contact
    - Only visible on mobile viewports (<768px)
    - Automatically hides when mobile menu is open
    - Smooth scroll and focus management on contact form
  - **Login Page** (/login):
    - Created client login interface with email/password form
    - Added "Client access coming soon" placeholder message
    - Implemented shared Header/Footer for consistent branding
    - "Contact us" link navigates to homepage and scrolls to contact section
    - Back to site navigation for easy return
  - **Shared Header/Footer Across All Routes**:
    - Platform page (/platform): Added Header and Footer with scroll state
    - Experience page (/experience/gp-pathfinder-clinics): Added Header and Footer
    - Insights pages (/insights/:slug): Added Header and Footer
    - All pages maintain consistent navigation and branding
  - **GovernanceFlow Mobile Optimization**:
    - Desktop: Horizontal timeline with 6 interactive nodes
    - Mobile (<768px): Vertical stepper layout with expandable cards
    - Gradient connecting line between steps
    - Numbered circles for step indicators
    - Full keyboard accessibility with Enter/Space to expand
  - **Cross-Route Navigation**:
    - Smooth scroll to anchor sections from any page (e.g., /#contact works from /login, /platform, etc.)
    - Focus management: automatically focuses on contact form name input after navigation
    - Consistent navigation behavior across all pages and components
  - **Accessibility & Testing**:
    - Comprehensive e2e testing: desktop nav, mobile menu, cross-route anchors, floating CTA, login flow
    - Full keyboard navigation support across all interactive elements
    - Proper ARIA roles, labels, and focus management
    - Screen reader compatible navigation structure

- **October 12, 2025**: FAQ section implementation
  - **New Section Features**:
    - Added comprehensive FAQ section positioned above Contact with 10 NHS-focused questions
    - Implemented client-side search filtering for real-time question filtering
    - Added deep-linking support with hash-based navigation (#faq-{id})
    - Created responsive accordion: single-open on desktop, multi-open on mobile
    - Built CTA panel with "Contact Us" button linking to contact section
  - **Brand Styling**:
    - Applied Indigo→Cyan gradient dividers when accordion items are open
    - Used theme-aware text colors (foreground/muted-foreground) for dark mode support
    - Implemented 12px rounded corners and subtle shadow hover states
  - **SEO & Accessibility**:
    - Added JSON-LD FAQPage structured data with all 10 Q&A pairs
    - Full keyboard navigation support via shadcn Accordion (Enter/Space/Escape)
    - Added "FAQ" link to header navigation
  - **Integration**:
    - Positioned FAQ section before Contact section in homepage flow
    - Hash change listener for dynamic deep-linking after page load

- **October 12, 2025**: Interactive homepage enhancements for NHS/PCN audiences
  - **About Section Updates**:
    - Replaced paragraph with clinician-led messaging emphasizing clinical safety expertise
    - Relabeled icons from "Safety / Transformation / Inclusion" to "Core Values"
  - **Services Section Interactivity**:
    - Made all 9 service cards clickable with modal dialogs
    - Modals display detailed service descriptions with "What We Do", "Why It Matters", and "Deliverables" sections
    - Added "Book Consultation" CTA in each modal linking to contact section
    - Implemented full keyboard accessibility (Enter/Space keys) with ARIA roles and tab navigation
  - **Insights Section Navigation**:
    - Article cards now link to individual article pages at /insights/:slug
    - Created placeholder article page template with brand-consistent layout
    - Added "Return to Homepage" navigation on article pages
  - **Governance Flow Tooltips**:
    - Enhanced tooltips with detailed, platform-specific descriptions
    - Tooltips reference QuantisIQ platform features (toolkit, dashboard, automated reminders)
    - Tooltips for all 6 steps: Hazard Log, Safety Case, DPIA, DTAC, Deployment, Audit & Review
  - **Accessibility & Testing**:
    - All interactive elements support keyboard navigation
    - Comprehensive end-to-end testing completed for mouse, keyboard, and mobile interactions
    - Verified responsive design across desktop, tablet, and mobile viewports

- **October 12, 2025**: Our Experience section transformation
  - Renamed "Case Studies" to "Our Experience" throughout the site
  - Replaced placeholder cards with single GP Pathfinder Clinics case study
  - Created detailed case study page at /experience/gp-pathfinder-clinics with:
    - Gradient hero section with project title
    - Summary panel (sector, location, timeline, scope)
    - Challenge, Approach, and Results sections with bullet points
    - Visual dashboard prototype placeholder
    - CTA footer linking back to contact section
  - Updated navigation header to reflect new section name
  - Added portfolio expansion message for future case studies
  - Implemented Platform section with dashboard preview and feature highlights
  - Added /platform placeholder page for future development

- **October 11, 2025**: Initial implementation
  - Configured brand design system (Indigo #3E4DE5, Cyan #00C6C6, Off-white #F9FAFB, Charcoal #222222)
  - Built all landing page sections with Framer Motion animations
  - Implemented sticky header with gradient hover navigation
  - Created hero section with animated light-beam motif
  - Developed interactive services cards, case studies, insights sections
  - Built governance flow timeline with hoverable tooltips
  - Added contact form with validation
  - Integrated Inter font and optimized for responsive design

## Project Architecture

### Frontend (React + TypeScript)
- **Framework**: React with Vite, TypeScript
- **Styling**: Tailwind CSS + Shadcn UI components
- **Animations**: Framer Motion for smooth transitions and scroll effects
- **Routing**: Wouter for client-side routing
- **Forms**: React Hook Form with Zod validation

### Design System
- **Colors**: 
  - Primary Indigo: `hsl(248 84% 58%)` (#3E4DE5)
  - Secondary Cyan: `hsl(180 100% 39%)` (#00C6C6)
  - Background: `hsl(210 20% 98%)` (#F9FAFB)
  - Text Charcoal: `hsl(0 0% 13%)` (#222222)
- **Typography**: Inter font family
- **Border Radius**: 12px for cards and buttons
- **Max Width**: 1100px for centered content sections

### Pages & Components
**Homepage Sections:**
1. **Header**: Sticky navigation with dual-logo system (white/dark), gradient underline hover effects, includes FAQ link
2. **Hero**: Full-width gradient background with animated light-beam motif
3. **About**: Two-column layout with "Core Values" heading and clinician-led messaging
4. **Services**: 9 interactive cards with modal dialogs showing detailed service info and CTAs (keyboard accessible)
5. **Platform**: Two-column layout with CSS dashboard preview and 9 platform highlights
6. **Our Experience**: Single case study card (GP Pathfinder Clinics) with Read More CTA
7. **Insights**: Clickable article cards linking to individual article pages
8. **Governance Flow**: Interactive timeline with 6 nodes and platform-specific tooltips
9. **FAQ**: Accordion-based Q&A section with 10 NHS-focused questions, search filtering, deep-linking, and CTA panel
10. **Contact**: Form with email validation and consultation booking
11. **Footer**: Gradient divider with centered logo and social links

**Standalone Pages:**
- **/login**: Client login interface with email/password form, shared Header/Footer, "Contact us" cross-route navigation
- **/platform**: Placeholder page for platform features with shared Header/Footer, "View Platform Overview" and "Back to Home" CTAs
- **/experience/gp-pathfinder-clinics**: Detailed case study page with shared Header/Footer, hero section, summary panel, challenge/approach/results, visual placeholder
- **/insights/:slug**: Individual article pages with shared Header/Footer, brand-consistent layout, "Back to Insights" navigation

**Shared Components:**
- **Header**: Sticky navigation with dual-logo, nav links, Login link, Book Consultation CTA, mobile menu toggle, cross-route anchor support
- **MobileMenu**: Full-screen slide-over with all nav links, focus trap, ESC close, scroll lock, 200-250ms animations
- **FloatingCTA**: Bottom-right mobile pill button linking to /#contact, hidden when mobile menu is open
- **Footer**: Gradient divider with centered logo and social links (shared across all routes)

### Backend (Express + TypeScript)
- **Contact Form API**: `/api/contact` endpoint for consultation requests
  - POST: Submit contact form with validation
  - GET: Retrieve all contact submissions (admin)
- **Storage**: PostgreSQL database with Drizzle ORM for persistent data storage
- **Validation**: Zod schemas for request validation with detailed error messages
- **Error Handling**: Comprehensive error handling with user-friendly messages
- **Database**: Neon PostgreSQL with WebSocket connection pooling

### Data Models
```typescript
// Contact Submission
{
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: timestamp;
}
```

## Technical Features
- Smooth scroll behavior between sections
- Fade-up animations on scroll (using Intersection Observer)
- Responsive design (mobile, tablet, desktop)
- SEO optimized with meta tags and Open Graph
- Accessible color contrast (WCAG AA)
- Performance-optimized animations (CSS transforms/opacity only)

## Running the Project
The application runs on a single port with Express serving both backend and Vite-built frontend:
```bash
npm run dev
```

## User Preferences
- Premium, minimal, Apple-like design aesthetic
- Calm gradients and balanced spacing
- Small, elegant logo usage (header and footer only)
- Professional healthcare-focused content
- Interactive elements with subtle animations

## Future Enhancements
- CMS integration for case studies and insights
- Blog functionality with article pages
- Consultation booking calendar system
- Detailed service pages with expanded methodology
- Analytics dashboard for engagement tracking
