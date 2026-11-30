# PROJECT REPORT

## Stackly — Blood Test & Health Checkup Lab HTML Template

| Field | Value |
| --- | --- |
| Project type | Healthcare Multipurpose HTML Template |
| Project category | Frontend Web Development & Healthcare Dashboard UI |
| Organization | Stackly |
| Developer | [Developer Name] |
| Submission date | [Submission Date] |
| Version | [Project Version] |
| Verified project status | Static frontend template with interactive public pages and synthetic admin and patient demos |

## Abstract

Diagnostic laboratories need public interfaces that explain available services, help visitors navigate test and collection options, and provide a clear path to results and support. The Stackly Blood Test & Health Checkup Lab HTML Template addresses these needs through the Vitala Lab sample implementation. Two public homepages offer different entry points to the same diagnostic catalogue, home collection, report tracking, and contact flows. A searchable catalogue, multi-step collection request, and fictional result lookup illustrate how those interactions fit into a laboratory website.

Two role-specific dashboards extend the demonstration. The administrator workspace presents operational summaries, appointments, patient records, laboratory workflow, and aggregate analytics. The patient portal organizes personal appointments, test selection, report history, synthetic health trends, invoices, and support conversations. Chart.js visualizations provide date controls, legend toggles, accessible data summaries, and exports. Both messaging interfaces show conversation handling through fictional histories and scheduled local replies.

The architecture combines semantic HTML, shared CSS tokens and responsive layouts, and plain JavaScript for interactions and fixture generation. Local fonts and images support static distribution, while theme and direction controls demonstrate a dark palette and right-to-left layout. The design can be adapted through the shared shell, media assets, catalogue entries, and role-specific data. The project remains a browser-based demonstration. Live authentication, appointment confirmation, medical report access, payment processing, and messaging require independent backend services and healthcare data safeguards.

## Table of contents

- [Abstract](#abstract)
- [Chapter 1 — Introduction](#chapter-1--introduction)
- [Chapter 2 — Requirement Analysis](#chapter-2--requirement-analysis)
- [Chapter 3 — System Design & Architecture](#chapter-3--system-design--architecture)
- [Chapter 4 — UI/UX Design System](#chapter-4--uiux-design-system)
- [Chapter 5 — Website Implementation](#chapter-5--website-implementation)
- [Chapter 6 — Admin Dashboard Implementation](#chapter-6--admin-dashboard-implementation)
- [Chapter 7 — Patient Dashboard Implementation](#chapter-7--patient-dashboard-implementation)
- [Chapter 8 — Technologies Used](#chapter-8--technologies-used)
- [Chapter 9 — Functionality & Workflows](#chapter-9--functionality--workflows)
- [Chapter 10 — Testing & Quality Assurance](#chapter-10--testing--quality-assurance)
- [Chapter 11 — Security & Privacy](#chapter-11--security--privacy)
- [Chapter 12 — Deployment & Maintenance](#chapter-12--deployment--maintenance)
- [Chapter 13 — Challenges & Solutions](#chapter-13--challenges--solutions)
- [Chapter 14 — Future Enhancements](#chapter-14--future-enhancements)
- [Chapter 15 — Conclusion](#chapter-15--conclusion)
- [Appendix A — Complete File Structure](#appendix-a--complete-file-structure)
- [Appendix B — Page Inventory](#appendix-b--page-inventory)
- [Appendix C — Dashboard Module Inventory](#appendix-c--dashboard-module-inventory)
- [Appendix D — Dependency Inventory](#appendix-d--dependency-inventory)
- [Appendix E — Testing Checklist](#appendix-e--testing-checklist)
- [Appendix F — Screenshots](#appendix-f--screenshots)
- [Appendix G — References](#appendix-g--references)

## Chapter 1 — Introduction

### 1.1 Project background

A diagnostic website connects service discovery with the next steps in a laboratory visit, including preparation, collection, and access to results. A paired administrative interface illustrates how laboratory staff could review activity and respond to patient requests.

### 1.2 Problem statement

Catalogues, appointment inputs, report lookup, and support have different interaction requirements. This project provides a common design and navigation system for those workflows across small and large screens and supplies editable examples for both operational and patient-facing views.

### 1.3 Project objectives

- Present diagnostic services through a healthcare visual identity and two landing page compositions.
- Use responsive public navigation and focused booking and report interfaces.
- Demonstrate separate administrative and patient dashboards with interactive analytics.
- Define reusable brand, component, dark theme, and RTL rules.
- Supply a static project that developers can customize for commercial delivery and future integration.

### 1.4 Project scope

The reviewed source includes the public catalogue and information pages, standalone utility pages, authentication form previews, two dashboard workspaces, and shared presentation and interaction assets. The documentation package adds the developer portal, setup guide, and technical report. All application workflows use synthetic fixtures or form previews.

### 1.5 Target audience

Diagnostic and pathology laboratories, blood test and checkup centers, home collection providers, web developers, designers, and project evaluators can use the project as a frontend reference or starting point.

## Chapter 2 — Requirement Analysis

### 2.1 Functional requirements

| Requirement | Observed implementation |
| --- | --- |
| Reach public services | Shared header and footer, mobile menu, route families, breadcrumbs where present, and page CTAs |
| Find a test or package | Local search, categories, detail rendering, and booking links that carry a selected item |
| Request collection or contact support | Compact homepage form, multi-step collection form, postcode fixture lookup, and enquiry preview |
| Track a report | Form validation, five fictional lookup records, stage display, and a sample PDF |
| Navigate and manage demo records | Admin and patient hash routes, filters, detail dialogs, and permitted local actions |
| Inspect analytics and messages | Responsive chart canvases and data summaries, date controls, conversation search, and simulated replies |
| Review alerts and preferences | Notification feeds and read state, theme selection, RTL direction, and role-specific settings |

### 2.2 Non-functional requirements

The design aims for responsive reflow, a consistent visual hierarchy, usable navigation, readable form feedback, and maintainable shared assets. Local images and dependencies make the sample usable on static hosting. Accessibility and performance verification should include keyboard, contrast, assistive technology and network checks. Production security depends on future authenticated services and data access controls.

### 2.3 Hardware requirements

A typical development laptop or desktop that can run a current browser, text editor, and local HTTP server is sufficient for preview. Keep spare disk capacity for the source and browser tooling. A touch device or browser emulation is useful for small-screen testing. The project has no application-specific compute or server hardware requirement.

### 2.4 Software requirements

Use a current browser and an editor. VS Code with Live Server or a Python HTTP server is a practical local setup. HTML, CSS, JavaScript, and local dependencies execute directly from the static tree. The reviewed directory has no dependency manifest or Git metadata.

### 2.5 User roles

The visitor discovers services and can try public previews. A patient demo user browses one fictional account and can submit local requests. An administrator demo user reviews and changes sample operational data. The dashboard roles describe interface responsibilities. Their URLs are publicly reachable and production access controls belong on the server.

## Chapter 3 — System Design & Architecture

### 3.1 Frontend layers

The HTML pages supply landmarks, forms, modules, and data hooks. Stylesheets provide shared components and page-specific rules. The public script builds common navigation and binds page actions. The dashboard script initializes each shell independently, generates fixture stores, and renders local operations. Chart.js consumes derived labels and datasets.

```mermaid
flowchart LR
    U[Visitor or demo user] --> S[Public website or dashboard]
    S --> H[HTML components and data hooks]
    H --> C[Shared CSS design system]
    C --> J[JavaScript interactions]
    J --> D[Synthetic fixtures and page-local state]
    J --> P[Display preferences in localStorage]
    J -. proposed integration .-> A[Authenticated application API]
    A -. proposed .-> B[(Operational records and private report storage)]
    A -. proposed .-> E[Messaging, notification and payment services]
```

### 3.2 Navigation and request flows

| Flow | Sequence |
| --- | --- |
| Public navigation | Homepage → shared header or CTA → public route or page anchor |
| Admin modules | Dashboard shell → hash route → visible admin view → local records, charts, or dialogs |
| Patient modules | Dashboard shell → hash route → visible patient module → records, portal actions, or chart |
| Collection booking | Catalogue selection or direct visit → wizard → validation and review → local request preview |
| Public report tracking | Select or enter fictional details → field validation → local fixture lookup → stage and optional sample report |

### 3.3 State boundaries

Public pages run page-specific handlers on demand. The admin and patient workspaces own independent records and conversation histories. Operational edits last for the open page. Shared appearance uses `vitala-theme` and `vitala-direction`. Admin display and inbox preferences use `vitala-admin-display`. The documentation portal stores its own display preferences.

## Chapter 4 — UI/UX Design System

The visual system uses teal for primary interactions and dark navy for hierarchy, with light surfaces, soft accent panels, and locally hosted type. Home Page 1 uses an editorial composition and integrated collection preview, while Home Page 2 emphasizes service tabs and a different sequence of feature and wellness sections. Dashboard shells apply shared semantics and a role-specific visual treatment.

```css
:root {
  --color-primary: #087f8c;
  --color-secondary: #102a43;
  --color-accent: #18a6a6;
  --color-surface-alt: #e8f7f7;
  --font-body: Inter, system-ui, sans-serif;
  --font-heading: "Plus Jakarta Sans", var(--font-body);
}
```

| Component | Implementation |
| --- | --- |
| Type and layout | Inter body, Plus Jakarta Sans headings, fluid gutters, width-limited containers, logical spacing, Grid and Flexbox |
| Buttons and cards | Shared button variants and repetitively spaced panels, with specialized public and dashboard components |
| Forms and tables | Labeled fields, required states, validation feedback, scoped record tables, and bounded table scroll or responsive row presentation |
| Icons | CSS-drawn symbols and local Font Awesome Solid and Brands single-color glyphs |
| Charts | Responsive canvas frames, CSS-based palettes, external legends, tooltips, and data tables |
| Dark mode | `data-theme="dark"` selects shared tokens and component palette overrides |
| RTL | `dir="rtl"` reverses layout direction. RTL CSS adjusts icons, alignments, dashboard regions and form or message details. |
| Responsive behavior | Shared utility breakpoints and scoped rules adapt cards, columns, navigation, charts, and chat layouts. |

## Chapter 5 — Website Implementation

Shared public layouts use width-limited wrappers, fluid grids, and their own media queries. Primary imagery on several pages has alternate responsive sources. For responsive screenshots and pending visual checks, see [Appendix F](#appendix-f--screenshots) and [Chapter 10](#chapter-10--testing--quality-assurance).

| Page and source | Objective and layout | Interactions and customization |
| --- | --- | --- |
| Home Page 1 · [index.html](index.html) | Editorial hero, trust and diagnostics highlights, featured checkups, quick collection form, process, laboratory imagery, testimonials, and closing CTA | Hero anchors and public page links, form preview, horizontally scrolling testimonial cards with controls and status. Edit `home1-*` sections and responsive imagery. |
| Home Page 2 · [homepage2.html](pages/homepage2.html) | Service-led split hero, diagnostic services, packages, home pickup, technology, wellness categories, story, and concierge CTA | Service tabs, arrows, and catalogue or collection links. Edit tab labels and panels together, then review the responsive card grids. |
| About · [about.html](pages/about.html) | Laboratory story, mission and vision, technology, care principles, team, milestones, and closing CTA | Editorial navigation through catalogue and booking links. Update team and milestones, responsive images, and `about-*` layouts. |
| Tests & Packages · [test.html](pages/test.html) | Search-led catalogue, test and package card collections, detail display, quality guidance, and FAQ | Search, category selection, details, native disclosures, and item-aware collection links. Edit `diagnosticItems`, linked IDs, and responsive `tests-*` card rules. |
| Home Collection · [homecollection.html](pages/homecollection.html) | Booking wizard, sample journey, benefits, preparation, coverage lookup and FAQ | Review and revise booking steps, load fictional entries, and test a sample postcode. Maintain the field hooks, step validation and responsive form columns together. |
| Reports · [report.html](pages/report.html) | Tracking form, progress, sample-preview panel, portal links, privacy content, and FAQ | Fixture selection, lookup and reset, preview dialog and public PDF download. Adjust local records and sample presentation. Review the lookup and progress layout on narrow screens. |
| Contact · [contact.html](pages/contact.html) | Support directory, enquiry form, location, service support, schedule, and FAQ | Conditional directions and contact links, inline validation and local acknowledgement. Populate `contactDetails` and check the responsive directory and form layouts. |
| Login · [login.html](pages/login.html) | Shared shell, breadcrumbs and a single form card with email and password | Native validation and an inline status preview. Link to registration. Preserve labels, autocomplete, and shared theme and direction controls. |
| Register · [register.html](pages/register.html) | Shared shell and a form card with name, email, and password | Native validation and an inline status preview. Link to sign-in. Keep the compact layout, labels, and shared controls when adding fields. |
| 404 · [404.html](pages/404.html) | Narrow standalone missing-page layout | Back-to-home link. Edit the message and configure the server to deliver the intended HTTP status. |
| Coming Soon · [comingsoon.html](pages/comingsoon.html) | Narrow standalone holding page | Back-to-home link. Edit the copy in the page. The shipped page contains no timer. |

## Chapter 6 — Admin Dashboard Implementation

The [admin dashboard](pages/admindashboard.html) uses a sidebar, top search and account controls, an inbox and activity feed, and a view container. `initAdminDashboard()` associates `data-admin-route` links with `data-admin-view` sections. `navigate()` switches sections, updates URL state, and focuses the destination. `createData()` creates linked patient, appointment, test, package, collection, report, activity, and conversation fixtures. Dates are derived relative to the browser date, and modifications remain in memory.

| Module | Implementation and effect |
| --- | --- |
| Overview | Period KPI cards, recent appointments, workspace shortcuts, and shared chart panel |
| Appointments and Patients | Search, filters, pagination, record details, supported appointment edits, and visit summaries |
| Tests | Five-stage laboratory workflow with order detail and permitted stage transitions |
| Packages and Home Collection | Package availability and booking records, collection schedule, filtering, and collection details |
| Reports and Revenue | Report metadata and processing state, completed appointment receipts in INR, and revenue visualization |
| Analytics Studio | Shared six-chart panel, range controls, details, and CSV data exports |
| Communication and notifications | Searchable conversations, unread state, local messages plus demo replies, local alert categories and recent activity |
| Profile and settings | Demo display name, range and grid defaults, sidebar choice, inbox preferences, theme and direction |

### 6.1 Chart implementation

`chartPeriods()` groups dated records and `chartData()` returns category or date labels and numeric series. `renderChart()` turns these into Chart.js datasets. The dashboard has 7-, 30-, 90-, and 180-day ranges. Revenue and home collection have chart-specific range controls. Legend buttons control visibility. Hover exposes counts, INR, or proportion as applicable. Expandable data views and CSV exports expose the values used for visualization.

| Chart | Type | Dataset and interpretation |
| --- | --- | --- |
| Appointment Trends | Line | Appointment counts by daily, weekly, or monthly bucket to show volume over time |
| Tests by Category | Doughnut | Work order counts by diagnostic category to show distribution |
| Revenue Performance | Grouped columns | Monthly completed-appointment receipts and dates shifted by the selected period length for a comparison series |
| Report Processing Status | Stacked columns | Weekly test-date cohorts grouped by current report state to show throughput and queues |
| Home Collection Activity | Two lines | Weekly home appointment requests and completed visits to compare volumes |
| Patient Engagement | Horizontal bars | New and returning patients, demo logins, report downloads, and appointment request counts |

## Chapter 7 — Patient Dashboard Implementation

The [patient dashboard](pages/patientdashboard.html) is initialized by `initPatientDashboard()` and is seeded by `createDemoData()`. The overview shows the fictional patient Alex Morgan, quick actions, recent results, activity, and summary charts. Navigation exposes calendar and agenda views, test selection, package comparison, reports, collection tracking, INR ledger and invoice actions, messages, notifications, profile and preferences. The portal stores newly entered requests and edits for the current page.

### 7.1 Analytics and report detail

`seriesData()` uses synthetic `markerMonths`, reports and appointment activity. Health Analytics offers 3, 6 and 12 months, while its two Overview previews show six months. Charts expose datasets through legends, tooltips, data summaries, and CSV. Patient reports and invoices can be viewed and produce sample downloads. The sample data represent no real patient observation, clinical interpretation, or financial transaction.

| Chart | Type | Dataset |
| --- | --- | --- |
| Blood Glucose History | Line | Fictional fasting glucose, mg/dL |
| My Report Overview | Doughnut | Available, Processing, and Under Review report counts |
| Cholesterol Profile History | Grouped columns | Synthetic total cholesterol, HDL, LDL, and triglycerides, mg/dL |
| Monthly Test Activity | Columns | Monthly count from demo report history |
| Appointment Activity | Area lines | Completed visits and submitted requests by month |
| Vitamin Test History | Dual-axis lines | Synthetic vitamin D in ng/mL and vitamin B12 in pg/mL |

### 7.2 Role comparison

| Dimension | Admin workspace | Patient portal |
| --- | --- | --- |
| Information scope | Multi-record operational fixtures | One fictional profile and its personal history |
| Main actions | Filter and edit supported operational records, review queues and receipts | Request visits, select tests and packages, inspect results and invoices |
| Analytics focus | Diagnostic operations, engagement, and receipts | Personal health markers, reports, and activity |
| Messaging | Workspace conversations and sample note attachment | Fictional support desks and built-in sample PDF attachment |
| Access model | Public demo route | Public demo route. A live service must check each patient resource. |

## Chapter 8 — Technologies Used

| Technology | Verified use |
| --- | --- |
| HTML5 | Document structure, links, forms, semantic sections, disclosure and dialog elements |
| CSS | Variables, logical properties, media queries, Grid, Flexbox, and theme or direction overrides |
| JavaScript | Shared UI rendering, feature detection by data hooks, native events, URL state, browser storage, fixture generation, and local downloads |
| Chart.js 4.5.1 | Bundled UMD canvas renderer, used by both dashboards |
| Local fonts | Inter and Plus Jakarta Sans Latin variable fonts, plus Font Awesome Free Solid and Brands |
| Raster and document assets | WebP, JPG, PNG, and a static sample PDF. The patient portal also builds illustrative documents in JavaScript. |
| Local tooling | Windows browser verification and Python static server. VS Code and Live Server are supported setup choices. |

## Chapter 9 — Functionality & Workflows

| Workflow | Frontend behavior and outcome |
| --- | --- |
| Browse the site | `renderHeader()` and `wireHeader()` create menus and active links. The two homepages share destination pages. |
| Discover and choose tests | Search or filter through `wireTestsPage()`, inspect the detail section, and pass the selected item to a collection URL. |
| Request a home collection | `wireCollectionBooking()` validates each step, supports review, and acknowledges a fictional request. Coverage checks a local city and PIN list. |
| Track a report | `wireReportsPage()` validates lookup fields, resolves a local record, and displays its status and a sample path when Ready. |
| Send an enquiry | `wireContactForm()` validates the fields and consent and displays a local receipt preview. |
| Manage demo appointments | The admin changes supported record values through `saveRecord()`. The patient uses the calendar and `saveRequest()` or `changeRequest()`. |
| Filter and explore analytics | Admin range and group controls regenerate buckets. Patient range selects marker months. Both expose series toggles and CSV data. |
| Write a chat message | Select a thread, compose a fictional message or attach the supplied demo item, and receive a scheduled in-page reply. No information crosses between dashboards. |
| Review alerts | View inbox or notification page, mark notices as read, and open linked demo content where supplied. |
| Switch appearance | `wirePreferences()` sets root attributes for theme and direction. Dashboards redraw visible charts when the root attributes change. |

## Chapter 10 — Testing & Quality Assurance

### 10.1 Functional testing

The review ran on 30 November 2026 against a Python HTTP server bound to loopback on Windows. Browser automation exercised the shipped HTML, scripts, and local assets with fictional inputs. Static checks covered local file references, heading and fragment targets, duplicate IDs, form label and control targets, Markdown tables and fences, and both file inventories. A SHA-256 comparison covered the 13 original HTML pages, three existing CSS files, and two application scripts.

### 10.2 Responsive testing

Chrome exercised all 13 original pages, four additional dashboard module views (admin and patient analytics and chat), and the portal at each width below. Checks compared document width with the viewport and flagged failed image loads. The portal also passed single-row header and overflow checks in light LTR and dark RTL at each width. Representative visual inspection covered the portal header, hero, navigation and feature panels, and desktop captures of the public homepage and analytics views. Full manual alignment and text-clipping review remains pending for other responsive states.

| Width in CSS pixels | Chrome layout sweep | Edge layout sweep |
| --- | --- | --- |
| 320 | Passed | Passed, four views |
| 375 | Passed | Not Tested |
| 390 | Passed | Not Tested |
| 430 | Passed | Not Tested |
| 768 | Passed | Passed, four views |
| 1024 | Passed | Not Tested |
| 1280 | Passed | Not Tested |
| 1440 | Passed | Passed, four views |
| 1920 | Passed | Not Tested |

The four Edge views were Home Page 1, both dashboards’ analytics views, and the portal.

### 10.3 Browser testing

| Browser | Environment | Scope |
| --- | --- | --- |
| Chrome 158.0.8127.37 | Windows, headless | Functional cases, full responsive sweep, screenshots, documentation theme and direction |
| Edge 158.0.4370.45 | Windows, headless | Representative header, appearance, report lookup, dashboard charts and chat, documentation interactions, and three widths |
| Firefox | Target browser | Not Tested |
| Safari | Target browser | Not Tested |

### 10.4 Test case results

| ID | Module | Scenario | Expected | Actual | Status | Remarks |
| --- | --- | --- | --- | --- | --- | --- |
| QA-01 | Source and links | Check local paths, anchors, labels, and source integrity | References resolve and existing source hashes match | Static checks and the 18-file hash comparison succeeded | Passed | Includes script-generated route strings and declared admin hash routes |
| QA-02 | Public navigation | Open a desktop dropdown and toggle the mobile menu | Panel and expanded state update | Dropdown opened, generated home link resolved, and the mobile menu opened and closed | Passed | Chrome. Desktop dropdown also checked in Edge. |
| QA-03 | Homepages | Advance a testimonial and select a service tab | Carousel status and selected panel update | Status advanced to the second testimonial position and the target tab panel appeared | Passed | Chrome |
| QA-04 | Catalogue | Search for Thyroid and open a FAQ | Catalogue updates and disclosure expands | Matching content displayed and FAQ opened | Passed | Chrome |
| QA-05 | Collection coverage | Open a catalogue-supplied selection and check a fixture | Test prefilled and known PIN matches | CBC selected and Chennai 600001 matched | Passed | Chrome |
| QA-06 | Collection wizard | Submit empty fields and complete with fictional entries and consent | Validation appears and completion follows review | Required errors appeared and the complete panel opened after consent | Passed | Chrome |
| QA-07 | Contact | Submit blank and valid fictional values | Inline errors and then preview acknowledgement | Invalid fields highlighted and fictional enquiry reached complete state | Passed | Chrome |
| QA-08 | Authentication previews | Submit login and registration with demo fields | Native required check and preview status | Login rejected empty fields and both forms showed preview acknowledgements | Passed | Chrome |
| QA-09 | Reports | Find the Ready fixture and request the sample link | Stage and local PDF available | DEMO-1002 resolved and the linked PDF returned a successful response | Passed | Chrome and Edge. PDF viewer rendering and saved downloads remain separate checks. |
| QA-10 | Admin workspace | Visit sidebar modules and open search and notices | Module routing and read states respond | All sidebar modules opened. Search opened, and Mark all as read cleared the unread indicator and notice controls. | Passed | Chrome |
| QA-11 | Patient workspace | Visit sidebar modules and advance calendar month | Modules render and the calendar changes | All sidebar modules opened and next-month navigation regenerated the calendar | Passed | Chrome |
| QA-12 | Dashboard charts | Open analytics and change applicable ranges | Six canvases initialize per view and controls apply | Both sets of Chart.js instances loaded. Admin range selector updated and patient glucose labels changed to three months. | Passed | Chrome and Edge |
| QA-13 | Dashboard chat | Send a fictional message on each dashboard | Thread displays the message and its automatic reply | Both histories updated and both sample replies arrived | Passed | Chrome and Edge |
| QA-14 | Public appearance | Toggle theme and direction | Root attributes and saved theme update | Dark theme, RTL, and stored theme value were observed | Passed | Chrome and Edge |
| QA-15 | Documentation navigation | Open a topic and subheading, scroll, and navigate from a small screen | Correct topic and heading state and compact menu behavior | Contents highlighted the active subheading and updated after scrolling. Drawer selection closed the drawer. | Passed | Drawer and initial contents in Chrome and Edge. Subheading and scroll tracking in Chrome. |
| QA-16 | Documentation search and clipboard | Search body text, follow a result, and copy the command | Result opens and clipboard matches the code | Search navigated to a valid section and the copied command matched exactly | Passed | Chrome and Edge. The keyboard search shortcut also opened and focused the input in Chrome. |
| QA-17 | Documentation appearance | Switch theme and direction then reload | Both preferences remain selected | Dark and RTL were retained | Passed | Chrome and Edge |
| QA-18 | Documentation extras | Open FAQ, inspect adjacent links, use back-to-top, and decode screenshots | Controls work and images decode | Disclosure, adjacent link markup, return to intro, and three captures verified | Passed | Chrome |
| QA-19 | Responsive scope | Check the page sets and widths listed in section 10.2 | No detected document overflow or failed loaded images | Listed viewport sweeps passed | Passed | Bounds and image checks. Full manual device review remains pending. |
| QA-20 | Markdown | Inspect fences, tables, relative links, and heading slugs | Structures and targets pass local checks | Both Markdown files passed the static checks | Passed | GitHub rendering and Mermaid presentation were not opened in a hosted repository. |
| QA-21 | Compatibility and accessibility | Test Firefox, Safari, touch hardware, screen readers, and full contrast audit | Workflow and readability checks recorded | Pending | Not Tested | Use Appendix E. |
| QA-22 | Performance | Measure representative desktop and mobile pages in Lighthouse | Record trace and metrics with the environment | Pending | Not Tested | This report includes no benchmark scores. |
| QA-23 | Live services | Authenticate, reserve a real slot, deliver a private report, or pay | Live services enforce the workflow | The shipped project uses local previews | Not Applicable | Requires backend implementation. |

### 10.5 Known issues and limits

- Source contact details, address, and working hours are blank. The Contact page presents fallback copy and withholds the directions link until configured.
- Both demo dashboard URLs are publicly reachable. Appointment, chat, and financial actions are confined to page-local fixture data. The public report lookup accepts only the supplied fixtures and serves a fictional sample.
- The project lacks an assigned release version, owner-provided support details, and template-level license terms. Media provenance still needs owner confirmation.
- The supplied 404 page requires a hosting rule for actual missing URLs. The Coming Soon page is a holding view with no countdown.
- Browser coverage, assistive technology, full visual state coverage, and performance testing remain limited to the checks listed above.

## Chapter 11 — Security & Privacy

The static bundle can be inspected by any visitor and accepts fictional inputs for illustration. Synthetic data makes it possible to show appointments, contact fields, health measurements, payment entries, and conversation structures without exposing patient records. Frontend validation gives immediate feedback. A live service must validate all writes and enforce appointment, report, and billing rules on the server.

Production sign-in requires secure credential handling and session lifecycle management. Use HTTPS, protected cookies, appropriate expiration and revocation, and protections for state-changing requests. Enforce roles and ownership at every endpoint. Store medical files in protected storage and audit authorized access, releases, and operational changes. Keep passwords and sensitive records out of localStorage and out of static assets. Restrict message threads and attachments to authorized participants. Use a payment provider with server-confirmed events and access-controlled invoices. Limit collection and retention to the data needed for each workflow. [OWASP authorization guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)

## Chapter 12 — Deployment & Maintenance

Use Live Server or run `python -m http.server 8000` from the project root for local development. For static hosting, upload or publish the complete tree, preserve `assests/` and relative paths, and set the host’s error page separately. Treat the local server as preview tooling. See the [installation guide](documentation/index.html#installation) for host options.

- [ ] Configure branding, contact information, hours, and approved clinical and marketing copy.
- [ ] Confirm ownership and distribution terms for fonts, photos, logos, the PDF, and the template.
- [ ] Review the case and locations of static files from both root and nested routes.
- [ ] Preview the deployment and test forms, chart loading, theme, RTL, and small widths.
- [ ] Recheck image dimensions and responsive candidates after changing images, and keep dependency notices with upgrades.
- [ ] Update shared tokens, script handlers, demo records, and documentation alongside related source changes.
- [ ] Implement and verify authenticated application services, private storage, delivery integrations, audit logging, monitoring, and operational support before any live use.

## Chapter 13 — Challenges & Solutions

The following observations come from the reviewed source and test scope.

| Engineering concern | Implementation observed |
| --- | --- |
| Relative paths at different depths | Public scripts derive the project base from the script URL. HTML references use the root or parent-relative form appropriate to the page. |
| Shared style across distinct page compositions | Global tokens and utilities provide a baseline, and page prefixes contain dedicated responsive rules. |
| Dashboard content density | Responsive sidebar modes, scoped table controls, and compact chat list and thread layouts adapt the two workspaces. |
| Charts in hidden views | The dashboards render or refresh visible charts when the view changes and size canvases through surrounding frames. |
| Theme and direction consistency | CSS overrides adapt shared and scoped tokens. Mutation observers trigger dashboard chart updates for direction and theme. |
| Form validation and focus | Public handlers check information specific to each workflow and render field messages or completion state. |

## Chapter 14 — Future Enhancements

The following items are proposed work.

1. Implement secure backend authentication, account verification, and patient-specific authorization on a persistent data store.
2. Connect real scheduling, confirmations, collection coverage, and laboratory information management workflows.
3. Store and deliver medical reports securely with release controls and audited retrieval.
4. Implement authorized real-time messaging and opt-in email and SMS notifications.
5. Add provider payments, reconciliation, refunds, and authorized invoice retrieval.
6. Localize content and formats, expand operational analytics, and complete assistive-technology, contrast, and performance validation.

## Chapter 15 — Conclusion

The Stackly template provides a modular frontend for presenting diagnostic services and demonstrating common laboratory workflows. Its public implementation includes two homepage designs, a laboratory profile, a searchable test and package catalogue, collection and reports pages, a contact page, authentication form previews, and standalone utility pages. Different design compositions share the same visual system and navigation destinations. The common CSS tokens support changes to brand color, typography, spacing, dark theme, and direction. Responsive layouts give developers a foundation for adapting pages and workspaces across viewport sizes.

The admin workspace illustrates laboratory appointments, patient records, test workflow, collection schedules, report processing, and operational analytics. The patient portal organizes appointments, test and package selection, results, health trends, collection, invoices, and support for one fictional profile. Both dashboards turn synthetic datasets into interactive visualizations with range or series controls, text summaries, and CSV. Their local conversations and notifications demonstrate interface state, while public forms demonstrate feedback through validation, progress, and preview acknowledgements.

The implementation is suited to evaluating the frontend and customizing its presentation. A live service would require identity management, patient and administrator authorization, persistent records, report delivery controls, reliable appointment scheduling, protected messaging, and payment processing. Documentation and the recorded QA results provide a technical baseline for that work. Before any client distribution, the project owner should supply support and licensing information, confirm the provenance of media, and review sample content for the intended deployment.

## Appendix A — Complete File Structure

```text
Blood Test & Health Checkup Lab/
├── index.html
├── README.md
├── REPORT.md
├── documentation/
│   └── index.html
├── assests/
│   ├── css/
│   │   ├── dark-mode.css
│   │   ├── rtl-mode.css
│   │   └── style.css
│   ├── fonts/
│   │   ├── fontawesome-brands.woff2
│   │   ├── fontawesome-LICENSE.txt
│   │   ├── fontawesome-solid.woff2
│   │   ├── inter-latin.woff2
│   │   ├── inter-OFL.txt
│   │   ├── plus-jakarta-sans-latin.woff2
│   │   └── plus-jakarta-sans-OFL.txt
│   ├── images/
│   │   ├── about-consultation.webp
│   │   ├── about-coordinator.webp
│   │   ├── about-detail.webp
│   │   ├── about-director.webp
│   │   ├── about-hero-small.webp
│   │   ├── about-hero.webp
│   │   ├── about-pathologist.webp
│   │   ├── about-specialist.webp
│   │   ├── about-story.webp
│   │   ├── about-technology.webp
│   │   ├── contact-consultation.webp
│   │   ├── contact-hero-small.webp
│   │   ├── contact-hero.webp
│   │   ├── contact-location.webp
│   │   ├── home1-avatar-arjun.webp
│   │   ├── home1-avatar-kabir.webp
│   │   ├── home1-avatar-meera.webp
│   │   ├── home1-avatar-priya.webp
│   │   ├── home1-collection-small.webp
│   │   ├── home1-collection.webp
│   │   ├── home1-cta.webp
│   │   ├── home1-hero-small.webp
│   │   ├── home1-hero.webp
│   │   ├── home1-lab-equipment.webp
│   │   ├── home1-lab-specialist.webp
│   │   ├── home1-lab-technology.webp
│   │   ├── home1-package.webp
│   │   ├── home1-promo.webp
│   │   ├── home2-collection.webp
│   │   ├── home2-everyday.webp
│   │   ├── home2-executive.webp
│   │   ├── home2-hero-small.webp
│   │   ├── home2-hero.webp
│   │   ├── home2-men.webp
│   │   ├── home2-metabolic.webp
│   │   ├── home2-packages.webp
│   │   ├── home2-routine.webp
│   │   ├── home2-screening.webp
│   │   ├── home2-senior.webp
│   │   ├── home2-story.webp
│   │   ├── home2-technology.webp
│   │   ├── home2-thyroid.webp
│   │   ├── home2-women.webp
│   │   ├── homecollection-cta.webp
│   │   ├── homecollection-hero-small.webp
│   │   ├── homecollection-hero.webp
│   │   ├── homecollection-kit.webp
│   │   ├── homecollection-prep.webp
│   │   ├── laboratory-hero.jpg
│   │   ├── reports-hero-small.webp
│   │   ├── reports-hero.webp
│   │   ├── reports-portal.webp
│   │   ├── reports-privacy.webp
│   │   ├── tests-collection.webp
│   │   ├── tests-faq.webp
│   │   ├── tests-hero-small.webp
│   │   ├── tests-hero.webp
│   │   ├── tests-package.webp
│   │   └── vitala-mark.png
│   ├── js/
│   │   ├── vendor/
│   │   │   ├── chart.umd.min.js
│   │   │   └── chartjs-LICENSE.md
│   │   ├── dashboard.js
│   │   └── main.js
│   └── reports/
│       └── vitala-sample-report.pdf
└── pages/
    ├── 404.html
    ├── about.html
    ├── admindashboard.html
    ├── comingsoon.html
    ├── contact.html
    ├── homecollection.html
    ├── homepage2.html
    ├── login.html
    ├── patientdashboard.html
    ├── register.html
    ├── report.html
    └── test.html
```

## Appendix B — Page Inventory

| Path | Purpose |
| --- | --- |
| [index.html](index.html) | Home Page 1 |
| [pages/homepage2.html](pages/homepage2.html) | Service-led alternative homepage |
| [pages/about.html](pages/about.html) | Laboratory profile |
| [pages/test.html](pages/test.html) | Test and package discovery |
| [pages/homecollection.html](pages/homecollection.html) | Home collection request preview |
| [pages/report.html](pages/report.html) | Patient-facing demo report lookup and sample download |
| [pages/contact.html](pages/contact.html) | Support and enquiry |
| [pages/login.html](pages/login.html) | Sign-in form preview |
| [pages/register.html](pages/register.html) | Registration form preview |
| [pages/admindashboard.html](pages/admindashboard.html) | Admin workspace |
| [pages/patientdashboard.html](pages/patientdashboard.html) | Patient workspace |
| [pages/404.html](pages/404.html) | Missing-page design |
| [pages/comingsoon.html](pages/comingsoon.html) | Holding page |
| [documentation/index.html](documentation/index.html) | Developer guide portal |

## Appendix C — Dashboard Module Inventory

| Dashboard | Verified module route keys |
| --- | --- |
| Admin | `overview`, `appointments`, `patients`, `tests`, `packages`, `collections`, `reports`, `analytics`, `revenue`, `chat`, `notifications`, `settings`, `profile` |
| Patient | `overview`, `appointments`, `tests`, `packages`, `reports`, `analytics`, `collection`, `payments`, `chat`, `notifications`, `profile`, `settings` |

## Appendix D — Dependency Inventory

| Resource | Version | Usage and notice |
| --- | --- | --- |
| Chart.js | 4.5.1 | Local dashboard UMD bundle. [MIT notice](assests/js/vendor/chartjs-LICENSE.md) |
| Inter | Unspecified | Local variable Latin WOFF2. [SIL OFL 1.1](assests/fonts/inter-OFL.txt) |
| Plus Jakarta Sans | Unspecified | Local variable Latin WOFF2. [SIL OFL 1.1](assests/fonts/plus-jakarta-sans-OFL.txt) |
| Font Awesome Free | Unspecified | Local Solid and Brands WOFF2. Bundled font files use SIL OFL 1.1. [License and attribution](assests/fonts/fontawesome-LICENSE.txt) |
| Vitala media | Unspecified | Local images, logo and sample PDF. Asset provenance and distribution rights require project-owner confirmation. |
| Directions URL | Not applicable | Optional external link when an address is configured. No map widget or CDN is required by the template. |

## Appendix E — Testing Checklist

- [x] Audit local HTML, CSS, JavaScript asset references, Markdown links, heading anchors, and file inventories.
- [x] Exercise public navigation, form previews, catalog search, coverage lookup, and sample report access.
- [x] Open dashboard modules, check the calendar, load charts and ranges, and send fictional chat messages.
- [x] Verify documentation navigation, search, clipboard text, appearance persistence, FAQ, and mobile drawer.
- [x] Run the Chrome width sweep from 320 through 1920 CSS pixels and the scoped Edge sweep.
- [ ] Test Firefox, Safari, physical touch devices, reduced motion, and 200% to 400% zoom.
- [ ] Finish manual keyboard, screen reader, focus restoration, contrast, clipping, and table-alignment checks for all public and dashboard states.
- [ ] Inspect report and invoice previews and saved files, exercise chart hover and legends, validate CSV exports, and test record mutations and all form edge cases.
- [ ] Run and record desktop and mobile performance audits.
- [ ] After backend integration, test authorization, data ownership, audit events, and failure or retry paths with synthetic records.

## Appendix F — Screenshots

The documentation portal embeds three captures from local Chrome at 1280 × 900 on 30 November 2026. Open the portal from the local server to view them. The dashboard screenshots show synthetic fixtures.

| Screenshot | Caption | Live demo view |
| --- | --- | --- |
| [Home Page 1](documentation/index.html#screenshot-home) | Vitala Lab editorial hero with diagnostic service and collection links | [Public homepage](index.html) |
| [Admin Analytics Studio](documentation/index.html#screenshot-admin) | Appointment trend line, test category distribution, and date controls | [Admin analytics](pages/admindashboard.html#analytics) |
| [Patient Health Analytics](documentation/index.html#screenshot-patient) | Synthetic glucose history and report status distribution | [Patient analytics](pages/patientdashboard.html#analytics) |

## Appendix G — References

- [Python HTTP server documentation](https://docs.python.org/3/library/http.server.html)
- [VS Code Live Server extension](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer)
- [Chart.js 4.5.1 documentation](https://www.chartjs.org/docs/4.5.1/)
- [Inter font project](https://github.com/rsms/inter)
- [Plus Jakarta Sans font project](https://github.com/tokotype/PlusJakartaSans)
- [Font Awesome Free license](https://fontawesome.com/license/free)
- [OWASP authorization guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- [Netlify deploy overview](https://docs.netlify.com/deploy/deploy-overview/)
- [Vercel deployment guide](https://vercel.com/docs/deployments)
- [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [GitHub Markdown formatting](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax)
- [GitHub Mermaid diagram guide](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams)
