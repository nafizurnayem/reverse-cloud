# UI/UX & Frontend Design Plan: Chatbot & Core Site Pages

**Document:** Chatbot Widget, Public Pages & Portal Surfaces Specification  
**Status:** Approved for Implementation  
**Companion File:** [`homepage-ui-ux-plan.md`](file:///d:/Rev.Cloud/reverse-cloud/docs/design/homepage-ui-ux-plan.md)  
**Aesthetic:** Clean, Professional, Editorial Engineering (No AI-slop, content-first, high usability)  
**Target Path:** `apps/web`

---

## 1. Interactive Chatbot Specification

The chatbot is a lightweight, high-utility assistant embedded across the site. It is designed to act as an instant technical concierge: answering architecture questions, estimating project scopes, and booking consultation meetings directly within the chat stream.

### 1.1 Widget Visual Styling & Placement
- **Location:** Floating at the bottom-right corner of all public pages (`bottom-6 right-6`).
- **Trigger Button:**
  - Compact rounded pill or circular launcher (`h-14 w-14 rounded-full`).
  - Dark pine background (`#17251f`) with a subtle glowing ring or lime accent icon (`#b8dc6f`).
  - Displays a clean chat icon (`MessageSquareCode` or `Bot`) with an active green presence dot.
  - Hover state: Slight lift with subtle glow (`shadow-glow`), no abrupt bounce animations.
- **Window Dimensions:**
  - **Desktop:** Floating drawer `400px` wide, `600px` tall, `rounded-xl`, subtle border (`1px solid var(--border)`), elevated with clean shadow.
  - **Mobile:** Full-screen bottom sheet with an accessible header and close button.

### 1.2 Chat Header Layout
```
+-------------------------------------------------------------------+
| [●] Reverse Cloud Assistant                 [ - ]  [ X ]         |
|     Instant Technical Scoping & Scheduling                        |
+-------------------------------------------------------------------+
```
- Brand avatar + title: **Reverse Cloud Assistant**
- Status subtitle: `● Instant replies • Architecture & Booking`
- Controls: Minimize and Close buttons.

### 1.3 Conversation Stream & Message Styling
- **Assistant Messages:**
  - Left-aligned, light surface card (`bg-secondary/60` or `bg-muted/50`), dark text.
  - Formatted with clean markdown: clear bullet points, code blocks with syntax styling, and bold key terms.
  - Sentence-boundary truncation: Replies terminate cleanly without cutting off mid-sentence.
- **User Messages:**
  - Right-aligned, solid deep slate background (`bg-primary text-primary-foreground`), rounded bubbles.
- **Fast Client Preview:** Common questions (pricing, tech stack, website turnaround, contact details) answer instantly from local knowledge base with zero network delay.

### 1.4 In-Chat Interactive Action Cards
The chatbot goes beyond text by rendering embedded functional cards directly into the conversation stream:

1. **Inline Meeting Booking Card (`BookingSchedulerCard`):**
   - Renders available dates and times directly inside the chat.
   - Meeting type selector: *30-min Discovery* or *Architecture Review*.
   - Name and email fields with instant validation.
   - Confirm button: Books the slot into Cal.com/system and sends a calendar invite without leaving the page.
2. **Instant Scope & Ballpark Estimate Card (`EstimateCard`):**
   - Displays estimated sprint duration (e.g., 2–4 weeks) and price range based on user requirements.
   - CTA: `Schedule Consultation to Lock Scope`.
3. **Lead Capture Card (`LeadSavedCard`):**
   - Triggered when the user requests an engineering callback or custom tender.
   - Clean success state showing: *"Your inquiry has been routed to our engineering lead. Expected response: within 24 hours."*
4. **Human Handoff Card (`HumanHandoffCard`):**
   - Offers direct email or one-click call scheduling when questions require bespoke human review.

### 1.5 Chat Input Bar
- Clean input field with placeholder: *"Ask about website development, cloud architecture, or book a call..."*
- Send button: High-contrast icon button (`#b8dc6f` background).
- Security disclaimer: *Protected by Cloudflare Turnstile & rate-limited.*

---

## 2. Other Core Public Pages Specification

---

### 2.1 Services Catalog (`/services`) & Detail Page (`/services/[slug]`)

#### A. Services Catalog Hub (`/services`)
- **Hero:**
  - Eyebrow: `ENGINEERING SERVICES`
  - Title: **Full-Lifecycle Software & Cloud Engineering**
  - Subtitle: *From high-speed web platforms to resilient distributed data pipelines. Built to scale without bloat.*
- **Service Categories Grid (Clean 2x2 or 3-column layout):**
  1. **Website & Web Application Development** *(Flagship — Active)*
     - Fast Next.js 16 platforms, full SSR/SSG, Supabase PostgreSQL, bilingual i18n.
  2. **Cloud Architecture & DevOps** *(Coming Soon slot)*
     - Kubernetes, Terraform IaC, automated CI/CD pipelines, multi-region resilience.
  3. **AI Workflows & Custom Chatbots** *(Coming Soon slot)*
     - Domain-specific AI agents, HMAC-authenticated APIs, internal operational tools.
  4. **Data Extraction & APIs** *(Coming Soon slot)*
     - Distributed Python scrapers, async data pipelines, structured data lakes.

#### B. Service Detail: Website Development (`/services/website-development`)
- **Breadcrumb Navigation:** `Home > Services > Website Development`
- **Hero Section:**
  - Title: **Custom Website & Web Application Development**
  - Subtitle: *Production-grade web systems engineered for performance, search visibility, and frictionless user experience.*
  - CTA Button: `Schedule a Technical Call` (links to `/schedule`).
- **Core Architectural Pillars (Detailed Cards):**
  - **Modern Stack:** Next.js 16 App Router, TypeScript, Tailwind CSS, Supabase / PostgreSQL.
  - **Performance Benchmarks:** 95+ Google Lighthouse scores, Sub-second First Contentful Paint.
  - **Multi-Language Architecture:** First-class English & Bengali routing and content layers.
  - **Commerce & Payment Integrations:** Stripe and Aamarpay webhooks, invoice portal, automated receipts.
- **Typical Deliverables & Timeline:**
  - Week 1: Wireframing, database schema design, and technical scope agreement.
  - Week 2–3: Component implementation, API integration, and staging deployment.
  - Week 4: Security audits, cross-browser verification, client training, and production release.
- **Bottom CTA Banner:** Call to book a sprint or request an architectural estimate.

---

### 2.2 Pricing Page (`/pricing`)

- **Hero Statement:**
  - Title: **Transparent Pricing. Predictable Deliverables.**
  - Subtitle: *We quote fixed milestone sprints. You never pay for unmetered agency overhead or mystery billable hours.*
- **Tiered Pricing Table (3 Clear Tiers):**
  1. **Starter Web Platform:**
     - Best for: Startups, consultancies, professional portfolios.
     - Scope: Up to 5 custom pages, responsive design, SEO optimization, bilingual support, contact/lead capture.
     - Delivery: 2–3 weeks.
  2. **Full-Stack Application Sprint:** *(Recommended / Most Popular)*
     - Best for: SaaS products, client-facing portals, member platforms.
     - Scope: Complete Next.js app, Supabase database + auth, role-based access, payment processing, interactive chatbot/booking.
     - Delivery: 4–6 weeks.
  3. **Custom Architecture & Enterprise Cloud:**
     - Best for: High-throughput workloads, legacy migrations, custom API pipelines.
     - Scope: Custom cloud infrastructure, dedicated CI/CD, SLA support, enterprise data compliance.
     - Delivery: Custom scope.
- **Cost Wizard Link:** *"Need an instant custom estimate? Try our [Interactive Project Estimator →](/wizard)"*
- **Pricing FAQ Section:**
  - *How are payments structured?* (50% upfront, 50% upon milestone completion & acceptance).
  - *What payment methods are supported?* (Stripe, Bank Wire, Aamarpay for local payment methods).
  - *Is post-launch support included?* (30 days of complimentary bug-fix warranty on all builds).

---

### 2.3 About Us Page (`/about`)

- **Headline:** **Built by Engineers. Driven by Standards.**
- **Our Mission:**
  - To build robust, high-performance digital infrastructure for forward-thinking businesses.
  - We believe software should be lean, fast, secure, and easy for the client’s team to maintain.
- **Our Engineering Principles:**
  1. **Zero Technical Bloat:** We write only the code necessary to solve the problem cleanly.
  2. **No Vendor Lock-In:** Your codebase and cloud resources belong to you, fully documented and portable.
  3. **Security by Default:** Row-level security, encrypted credentials, automated secret rotation, and strict access controls.
  4. **Transparent Milestones:** Every project is tracked in real-time inside your personal Client Portal.
- **Location & Presence:**
  - Operating from Dhaka, Bangladesh with clients and remote collaborators worldwide.

---

### 2.4 Contact Page (`/contact`)

- **Headline:** **Get in Touch with Our Engineering Team**
- **Subtitle:** *Whether you have a specific RFP, require an architecture review, or want to discuss an upcoming sprint.*
- **Layout (2-Column Grid):**
  - **Column 1: Direct Contact Info & Guarantees:**
    - Email: `hello@reversecloud.io` / `contact@reversecloud.io`
    - Office / Region: Dhaka, Bangladesh (UTC+6) & Global Remote
    - Response Guarantee: Direct engineer response within 24 business hours.
    - Quick Action: `Need immediate calendar booking? [Schedule a Call directly →](/schedule)`
  - **Column 2: Contact Form:**
    - Fields: Full Name, Work Email, Company / Project Name, Estimated Timeline, Message / Scope Summary.
    - Protected by Cloudflare Turnstile bot verification.
    - Clean confirmation feedback state upon submission.

---

### 2.5 Dedicated Schedule Page (`/schedule`)

*Directly matches the right-side highlighted navbar button.*

- **Headline:** **Schedule a Technical Consultation**
- **Subheadline:**
  > Choose a meeting type and available time slot to discuss your architecture, AI workflows, or cloud infrastructure requirements.
- **Meeting Type Selection Tabs:**
  1. **30-Min Technical Discovery (Free):** High-level review of your project goals, tech stack fit, and budget expectations.
  2. **45-Min Architecture Deep-Dive:** In-depth review of existing system bottlenecks, cloud migrations, or database designs.
  3. **Full Project Scoping:** Detailed sprint planning and milestone estimation.
- **Embedded Cal.com Calendar Widget:**
  - Clean calendar month/day selector.
  - Timezone selector with automatic browser detection.
  - Slot time list with instant booking form (Name, Email, Notes).
  - Automated confirmation with Google Calendar / ICS invites and Zoom/Google Meet links.

---

### 2.6 Portfolio & Case Studies (`/portfolio` & `/portfolio/[slug]`)

- **Overview Page (`/portfolio`):**
  - Filterable tabs: *All, Web Applications, Cloud Systems, Integrations*.
  - Project Cards: High-res preview thumbnail, client/project name, tags (e.g., `Next.js 16`, `Supabase`, `Stripe`), brief outcome metric (e.g., *"99.98% uptime, 4x faster load speeds"*).
- **Case Study Detail (`/portfolio/[slug]`):**
  - **Overview:** The Client, The Challenge, The Timeline.
  - **Architecture Solution:** System diagram, chosen tech stack rationale.
  - **Key Metrics:** Measured improvements (Lighthouse score, conversion lift, latency reduction).
  - **Client Testimonial:** Verified client review card.

---

### 2.7 Interactive Project Wizard (`/wizard`)

- **Concept:** A clean, multi-step estimator that helps prospective clients calculate project costs and timelines.
- **Step 1:** Select Project Type (*Custom Website, SaaS Web App, Cloud Migration, Custom API*).
- **Step 2:** Select Core Features (*Authentication, Multi-Language, Payment Gateway, Admin Dashboard, Chatbot*).
- **Step 3:** Select Timeline (*Urgent: < 3 weeks, Standard: 4–6 weeks, Flexible*).
- **Result Summary:** Generates an itemized scope card with estimated price and delivery timeline, with a one-click button to save as a lead or schedule a consultation.

---

### 2.8 Engineering Blog (`/blog` & `/blog/[slug]`)

- **Blog Index (`/blog`):**
  - Clean publication feed sorted by publication date.
  - Card layout: Category badge, title, 2-line summary, reading time, date.
- **Article Detail (`/blog/[slug]`):**
  - High-readability typography layout (prose max-width 65ch).
  - Support for formatted code blocks with syntax highlighting.
  - Author bio and direct share links.
  - Bottom section: Related articles + `Have a similar project? Schedule a call`.

---

### 2.9 Legal Pages (`/privacy` & `/terms`)

- Standardized legal layout with a sticky Table of Contents on the left side.
- High-contrast, easy-to-read legal copy covering data privacy, cookies, intellectual property, and service agreements.

---

## 3. Client Portal & Admin Dashboard Surfaces

### 3.1 Client Portal (`/portal`)
- **Target Audience:** Signed-in active clients.
- **Design Style:** Functional, calm, data-dense without clutter.
- **Key Sections:**
  - **Active Projects (`/portal/projects/[id]`):** Milestone progress bar (e.g., *Phase 2 of 4 in progress*), deliverable links, meeting notes.
  - **Invoices & Payments (`/portal/payments`):** Outstanding balances, downloadable PDF invoices, Stripe/Aamarpay checkout button.
  - **Appointments:** Upcoming scheduled meetings with cancellation and reschedule options.

### 3.2 Admin Portal (`/admin`)
- **Target Audience:** Reverse Cloud internal engineering and staff.
- **Design Style:** High-density tables, quick filters, audit trails, status badges.
- **Key Modules:**
  - **Leads:** Triage form submissions and chat leads.
  - **Meetings:** Cal.com synced consultations and customer details.
  - **Projects:** Milestone editor, budget allocations, staff assignments.
  - **Content:** CMS for editing blog posts, portfolio items, and service details.

---

## 4. Master Implementation Matrix

| Section / Component | Primary Path | Priority |
|---------------------|--------------|----------|
| **Chatbot Widget & Cards** | `apps/web/src/components/chat/` | High |
| **Schedule Consultation Page** | `apps/web/src/app/[locale]/(public)/schedule/` | High |
| **Website Development Service Page** | `apps/web/src/app/[locale]/(public)/services/` | High |
| **Pricing Page** | `apps/web/src/app/[locale]/(public)/pricing/` | Medium |
| **About Us Page** | `apps/web/src/app/[locale]/(public)/about/` | Medium |
| **Contact Page** | `apps/web/src/app/[locale]/(public)/contact/` | Medium |
| **Portfolio & Case Studies** | `apps/web/src/app/[locale]/(public)/portfolio/` | Medium |
| **Interactive Cost Wizard** | `apps/web/src/app/[locale]/(public)/wizard/` | Normal |
| **Engineering Blog** | `apps/web/src/app/[locale]/(public)/blog/` | Normal |
| **Client Portal Surfaces** | `apps/web/src/app/[locale]/portal/` | Normal |
