# QuantisIQ - Digital Health Transformation Marketing Site

## Overview
A premium one-page marketing website for QuantisIQ, a digital health transformation and governance consultancy. The site features Apple-inspired design with calm gradients, balanced spacing, smooth animations, and comprehensive information about their services.

## Recent Changes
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
1. **Header**: Sticky navigation with gradient underline hover effects
2. **Hero**: Full-width gradient background with animated light-beam motif
3. **About**: Two-column layout with animated Safety/Transformation/Inclusion icons
4. **Services**: 6-card grid with hover expansion and gradient overlays
5. **Case Studies**: 3-card showcase with NHS examples
6. **Insights**: Thought leadership articles with gradient glow on hover
7. **Governance Flow**: Interactive timeline with 6 nodes and tooltips
8. **Contact**: Form with email validation and consultation booking
9. **Footer**: Gradient divider with centered logo and social links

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
