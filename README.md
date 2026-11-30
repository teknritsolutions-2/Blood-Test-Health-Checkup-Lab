# Stackly — Blood Test & Health Checkup Lab HTML Template

Stackly is a static HTML template for diagnostic laboratories, pathology and blood testing centers, preventive health checkup businesses, and home sample collection providers. The sample site uses **Vitala Lab** branding. It includes two public homepage designs, diagnostic service pages, and separate admin and patient dashboard demos that you can customize and host without a build step.

## Project overview

Visitors can explore tests and packages, preview an enquiry or collection request, and try report tracking with fictional records. The admin demo shows laboratory operations and aggregate analytics. The patient demo shows an individual’s appointments, reports, trends, sample billing documents, and support conversations. Use fictional information in every demo form.

## Key features

| Area | Included |
| --- | --- |
| Public website | Two homepages, About, diagnostic catalogue, home collection, reports, contact, login, registration, 404, and Coming Soon |
| Admin dashboard | KPI cards, appointment and patient views, laboratory workflow, packages, collection scheduling, reports, revenue, workspace search, chat, notifications, profile, and settings |
| Patient dashboard | Appointments and calendar, test and package selection, reports, health charts, collection requests, invoices, support chat, notifications, profile, and settings |
| Design system | Responsive Grid and Flexbox layouts, CSS variables, locally hosted fonts, light and dark themes, and LTR and RTL layouts |
| Interactive demos | Catalogue search and filters, service tabs, testimonial carousel, local form validation, report status lookup, chart filters and CSV exports, and simulated messaging |

## Technology stack

HTML5, CSS custom properties, Grid, Flexbox, and vanilla JavaScript power the template. Both dashboards load the bundled Chart.js **4.5.1** UMD build. Inter, Plus Jakarta Sans, and Font Awesome Free webfonts are local. Python and VS Code Live Server are optional preview tools. No npm install or application build is required.

## Project structure

Preserve the shipped spelling **`assests/`**. Paths use that directory name. The full image and source inventory is in the [technical report appendix](REPORT.md#appendix-a--complete-file-structure).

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

## Getting started

1. Extract the distribution ZIP. Open the folder that directly contains `index.html` in VS Code.
2. With Live Server installed, open `index.html` with **Open with Live Server**. Use the local address shown by the extension. [Live Server extension](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer)
3. With Python installed, you can serve the same folder with this command. Keep the terminal running while previewing. [Python HTTP server](https://docs.python.org/3/library/http.server.html)

```bash
python -m http.server 8000
```

Open `http://localhost:8000/` for Home Page 1, `/pages/homepage2.html` for Home Page 2, or `/documentation/index.html` for the developer portal. The dashboard paths are in the page inventory below.

## Available pages

| Page | File | Purpose |
| --- | --- | --- |
| Home Page 1 | [index.html](index.html) | Public landing page with a quick booking preview |
| Home Page 2 | [homepage2.html](pages/homepage2.html) | Alternative service-led landing page |
| About Us | [about.html](pages/about.html) | Laboratory story, mission, vision, technology, principles, team, and milestones |
| Tests & Packages | [test.html](pages/test.html) | Search and filter the sample diagnostic catalogue |
| Home Collection | [homecollection.html](pages/homecollection.html) | Request wizard, preparation guidance, and sample coverage lookup |
| Reports | [report.html](pages/report.html) | Fictional status tracking, sample PDF preview and download, and patient portal links |
| Contact Us | [contact.html](pages/contact.html) | Enquiry preview, support topics, and configurable location and hours |
| Login | [login.html](pages/login.html) | Patient sign-in form preview |
| Register | [register.html](pages/register.html) | Patient registration form preview |
| Admin Dashboard | [admindashboard.html](pages/admindashboard.html) | Demo laboratory operations workspace |
| Patient Dashboard | [patientdashboard.html](pages/patientdashboard.html) | Demo self-service patient portal |
| 404 | [404.html](pages/404.html) | Return-to-home utility page for a host-configured 404 route |
| Coming Soon | [comingsoon.html](pages/comingsoon.html) | Static holding page |
| Developer documentation | [documentation/index.html](documentation/index.html) | Setup, customization, implementation, and troubleshooting guides |

## Admin dashboard

Review dashboard metrics and appointments, inspect fictional patient histories, update laboratory work orders and collection statuses, edit supported records, and browse report and revenue views. The top bar offers workspace search, notification and activity panels, and account navigation. Operational edits are kept in memory for the open page.

## Patient dashboard

Browse a fictional patient’s appointment calendar, choose tests and compare packages, submit preview requests, and inspect sample reports, collection status, and invoices. The portal includes health analytics, downloadable demo documents, support messages, notices, and editable demo profile details.

## Charts & analytics

The admin dashboard uses line, doughnut, grouped and stacked column, and horizontal bar charts. Dashboard ranges span 7, 30, 90, and 180 days. Appointment trends support daily, weekly, and monthly grouping.

The patient dashboard uses lines for glucose, vitamin, and appointment history, grouped bars for cholesterol, bars for monthly test activity, and a doughnut for report status. Health Analytics offers 3-, 6-, and 12-month ranges. The dashboards provide legend controls, readable data summaries, and CSV exports. [Chart inventory and data sources](documentation/index.html#analytics)

## Chat & messaging

Both dashboards support conversation selection, search, sample message history, unread indicators, a composer, and an automatic demo reply. Admin attaches a fictional note. Patient chat can attach the built-in sample PDF. Conversations and attachments stay in the current page demo. The two dashboards have independent message histories.

## Customization

| Change | Where to start |
| --- | --- |
| Brand colors and spacing | Edit `--color-primary`, `--color-primary-dark`, related foreground and focus tokens, and `--space-*` in [style.css](assests/css/style.css). Review page and dashboard overrides. |
| Fonts | Change `@font-face` and `--font-body` or `--font-heading` in [style.css](assests/css/style.css). |
| Logo and labels | Update the `brand` markup and footer in [main.js](assests/js/main.js), dashboard brand markup, favicon references, and documentation logo asset if rebranding. |
| Images | Replace the appropriate files under `assests/images/`. Review `srcset`, `sizes`, dimensions, and alternative text together. |
| Navigation | Edit the shared `navigation` array and `renderFooter()` in [main.js](assests/js/main.js). Keep dashboard module keys and routes synchronized with their HTML. |
| Contact details | Populate `contactDetails` in [main.js](assests/js/main.js). Its address, map, phone, email, and schedule are blank in the shipped sample. |
| Demo records | Edit `diagnosticItems` and the lookup fixtures in [main.js](assests/js/main.js). Use `createData()` and `createDemoData()` in [dashboard.js](assests/js/dashboard.js) for the admin and patient seeds. |

## Dark mode & RTL

`main.js` sets `data-theme` and `dir` on `<html>` and stores `vitala-theme` and `vitala-direction` when browser storage is available. The initial theme follows the system preference when no theme is saved. [Dark theme CSS](assests/css/dark-mode.css) overrides tokens. [RTL CSS](assests/css/rtl-mode.css) mirrors direction-sensitive details. Page copy remains English. The documentation portal has separate display preferences.

## Deployment

Publish a directory containing `index.html`, `pages/`, `assests/`, `documentation/`, and the linked Markdown files. Keep the relative paths, letter case, and filename spelling intact.

- **Netlify** supports manual static-folder deployment or a linked repository with the template folder as the publish directory. [Netlify deploy overview](https://docs.netlify.com/deploy/deploy-overview/)
- **Vercel** can deploy an imported static project. Set its root to the folder with `index.html` and use static output without a framework build. [Vercel deploy guide](https://vercel.com/docs/deployments)
- **GitHub Pages** can publish a branch root or an uploaded Actions artifact containing the template files. The project-relative paths also support a repository subpath. [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- **Traditional hosting** can serve the same tree from a document root or subdirectory. Configure the host’s error handling if it should serve the supplied `pages/404.html` for missing routes.

## Backend requirements

Live authentication, registration, scheduling, home collection, contact submission, protected report tracking and downloads, administrative data management, messaging, notifications, and payment processing require application services. Use the [integration guide](documentation/index.html#backend-integration) to map the demo entry points to those services.

## Security & privacy

The login and registration forms only show confirmation previews. Both dashboards are directly accessible. Demo bookings, reports, messages, and payments use fictional data and page-local actions. A production application must enforce authenticated sessions and role- and record-level authorization on the server. Keep private medical records out of public assets and keep passwords and sensitive patient data out of browser storage. [OWASP authorization guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)

## Browser compatibility

Current Chrome, Edge, Firefox, and Safari are browser targets. The [QA chapter](REPORT.md#chapter-10--testing--quality-assurance) records the browsers, viewport widths, results, and remaining manual checks from this review.

## Documentation

Open the [developer documentation portal](documentation/index.html) from the same local server as the website. The portal includes searchable guides, code samples, and troubleshooting.

## Technical project report

Read the [technical project report](REPORT.md) for requirements, architecture, implementation details, testing evidence, and the proposed integration scope.

## Credits & licenses

| Resource | Bundled use | License reference |
| --- | --- | --- |
| Chart.js 4.5.1 | Local UMD dashboard chart library | [MIT notice](assests/js/vendor/chartjs-LICENSE.md) |
| Inter | Local variable Latin webfont | [SIL OFL 1.1 notice](assests/fonts/inter-OFL.txt) |
| Plus Jakarta Sans | Local variable Latin webfont | [SIL OFL 1.1 notice](assests/fonts/plus-jakarta-sans-OFL.txt) |
| Font Awesome Free | Local Solid and Brands webfonts | [Bundled license and attribution](assests/fonts/fontawesome-LICENSE.txt). The shipped webfonts use SIL OFL 1.1. |
| Vitala artwork and sample report | Local images, logo, and fictional PDF | Source and redistribution rights require owner confirmation. Replace any asset whose rights cannot be verified. |

## Known limitations

- Demo operational changes, billing actions, and chat history reset on reload. Display preferences can persist in browser storage.
- Coverage checks use a small example postcode list. Report tracking accepts the provided fixtures. Booking and enquiry acknowledgements are local previews.
- Contact details and hours must be configured before publication. The Coming Soon page is a static notice.
- RTL changes the layout. Translation requires localized content and appropriate fonts.
- See the [test results and known issues](REPORT.md#chapter-10--testing--quality-assurance) for verified behavior and open checks.

## Support

The project owner should supply **[Developer Name]**, **[Support Email]**, **[Company Website]**, and **[Support Policy]** before distribution. A support request should include the affected page or dashboard module, browser and viewport, and steps using fictional data.

## License

The package contains third-party notices for bundled dependencies. Template-level licensing and distribution terms must be supplied by the project owner.
