# QuantisIQ Design Guidelines

## Design Approach
**Reference-Based Approach**: Apple-inspired premium minimal aesthetic with healthcare professionalism. Clean, calm, centered design with subtle animations and premium feel.

## Brand Identity

### Color Palette
- **Primary Indigo**: 248 84% 58% (#3E4DE5)
- **Primary Cyan**: 180 100% 39% (#00C6C6)  
- **Background Off-white**: 210 20% 98% (#F9FAFB)
- **Text Charcoal**: 0 0% 13% (#222222)
- **Gradients**: Indigo to Cyan transitions for hero and interactive elements

### Typography
- **Font Family**: Inter or SF Pro Display
- **Hierarchy**: Large headlines (48-64px), section titles (32-40px), body text (16-18px), subtle text (14px)
- **Weights**: Regular (400) for body, Medium (500) for labels, Semibold (600) for headings, Bold (700) for headlines

### Logo Usage
- **Header**: Small logo top-left (40-50px height)
- **Footer**: Small logo centered (40-50px height)
- **Rule**: Logo appears ONLY in these two locations - no repetition elsewhere

### Visual Elements
- **Corners**: 12px border radius on all cards and buttons
- **Shadows**: Subtle drop shadows on cards, stronger on hover
- **Icons**: Lucide or Heroicons library in brand colors (indigo/cyan)
- **Spacing**: All sections centered within 1100px max-width, consistent vertical padding (80-120px between sections)

## Layout Structure

### Header (Sticky)
- Small logo left, navigation links right (About, Services, Case Studies, Insights, Contact)
- Gradient underline on hover for nav links
- Transparent background with backdrop blur when scrolled

### Hero Section
- Full-width indigo-to-cyan gradient background
- Centered content with large headline and subtext
- Headline: "Smarter, safer digital transformation for healthcare."
- Subtext: "QuantisIQ helps healthcare organisations implement digital tools safely — combining governance, innovation, and patient-centred design."
- Two gradient buttons: "Learn More" (primary) and "Book Consultation" (secondary)
- **Animated light-beam motif**: Subtle looping animation behind text (use CSS gradients with opacity shifts)

### About Section
- Two-column layout: text left (60%), abstract prism/system graphic right (40%)
- Heading: "Who We Are"
- Three animated icons below text: Safety, Transformation, Inclusion (fade-in on scroll)

### Services Section
- 3x2 grid of interactive cards (2 columns on mobile)
- Each card: Icon top, title, short description
- **Services**: Governance & Clinical Safety | Digital Transformation Design | Clinical Governance Audits | DTAC & DPIA Support | AI Safety Sign-Off | Patient Co-Production & Digital Inclusion
- **Hover effect**: Card expands slightly, gradient background overlay, stronger shadow

### Case Studies
- 3-card carousel or grid with NHS-style examples
- Each card: Placeholder image, project title, brief description, "Read More" button
- Images: Abstract healthcare/digital graphics or blurred workspace photos

### Insights/Thought Leadership
- 3-card grid layout
- **Titles**: "Why Governance is the Foundation of Digital Transformation" | "Co-Designing with Patients: Beyond Tickbox Inclusion" | "From Data to Decisions: The Role of Clinical Intelligence"
- Gradient glow effect on card hover

### Governance Flow Visual
- Horizontal timeline with 6 nodes
- **Nodes**: Hazard Log → Safety Case → DPIA → DTAC → Deployment → Audit & Review
- Each node glows on hover with tooltip showing brief description
- Connect nodes with gradient line

### Contact Section
- Centered form: Name, Email, Message (textarea)
- "Schedule a Consultation" button (gradient)
- Include mailto link: info@quantisiq.com

### Footer
- Gradient horizontal divider line (indigo to cyan)
- Small centered logo
- Copyright: © QuantisIQ 2025
- Social icons: LinkedIn, X (Twitter) - subtle hover animation

## Interactions & Animations

### Scroll Behavior
- Smooth scroll between sections
- Fade-up animations on scroll (elements appear with 20px upward motion)
- Stagger animations for card grids (sequential reveal)

### Hover States
- Buttons: Subtle brightness increase + shadow growth
- Cards: Scale 1.02, shadow expansion, gradient overlay
- Icons: Color shift or gentle pulse
- Navigation links: Gradient underline slide-in

### Motion Principles
- **Timing**: 300-400ms transitions
- **Easing**: ease-out for most interactions
- **Subtle**: No aggressive movements, maintain calm premium feel

## Responsive Design
- **Desktop** (1100px max-width): Full multi-column layouts
- **Tablet** (768-1024px): 2-column grids, adjusted spacing
- **Mobile** (<768px): Single column, stacked layouts, full-width cards, larger touch targets (min 44px)

## Images
- **Hero**: No large image - gradient background with light-beam animation
- **About**: Abstract prism or digital health system graphic (geometric, modern)
- **Case Studies**: 3 placeholder images (healthcare workspace, digital interface mockups, or abstract tech visuals)
- All images should have subtle overlay or treatment to maintain brand consistency

## Technical Specifications
- Semantic HTML structure
- Accessible color contrast (WCAG AA minimum)
- Performance-optimized animations (CSS transforms/opacity only)
- Progressive enhancement for animations