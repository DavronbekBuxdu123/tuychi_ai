> Supplied product requirements and target scope. For current work and actual implementation status, see AGENTS.md and HANDOVER.md.

# TUYCHI AI — MASTER PROMPT V2.0

## 1. GENERAL ASSIGNMENT

Act as a Senior Full-Stack Developer, Software Architect, UI/UX Designer, AI Engineer, and 3D Web Developer.

Build a modern, premium, fully functional, responsive full-stack web platform named **Tuychi AI**.

Build the application from scratch inside the current workspace. Create the required files, install dependencies, configure the database, implement features, execute tests, and resolve identified errors.

The application must run locally and be ready for a live hackathon demonstration.

Proceed autonomously through the implementation phases.

## 2. PROJECT CONCEPT

**Project name:** Tuychi AI

**Domain:** tuychi-ai.uz

**Primary slogan:** Orzuingizdagi tadbirni oson tashkil eting!

**Core message:** Har qanday tadbir. Barcha xizmatlar. Bitta platforma.

**Brand positioning:** Buxorodan butun O‘zbekistonga!

Tuychi AI is a unified digital ecosystem for AI-powered event planning, service discovery, booking, expense management, and interactive catering configuration.

Support the following event types:

- Weddings.
- Circumcision celebrations.
- Birthdays.
- Anniversaries.
- Engagement ceremonies.
- Family celebrations.
- Corporate events.
- Conferences.
- Graduation parties.
- Banquets.
- Other events.

Primary market: Uzbekistan.

Initial regional focus: Bukhara.

Hackathon track: AI & Automation.

## 3. TECHNOLOGY STACK

Use mutually compatible stable versions of:

- Next.js App Router.
- React.
- TypeScript.
- Tailwind CSS.
- shadcn/ui.
- Lucide React.
- Framer Motion.
- Next.js Route Handlers and Server Actions.
- Prisma ORM.
- SQLite.
- Auth.js.
- Zod.
- Groq AI API.
- Three.js.
- React Three Fiber.
- React Three Drei.
- Zustand.
- React Hook Form.
- Recharts.
- date-fns.
- Sonner.
- QR code generation library.

Build a modular full-stack architecture.

Use a persistent local database and design the schema for a future PostgreSQL migration.

Optimize the application for a Windows development computer with approximately 8 GB RAM.

## 4. PREMIUM DESIGN AND BRANDING

Use the attached Tuychi AI promotional image as the primary visual reference.

Preserve its premium gold, white, cream, and black visual identity throughout the application.

### Brand palette

- Primary Gold: #C88A17
- Champagne Gold: #F2C45C
- Dark Bronze: #89500A
- Ivory Cream: #FCF6ED
- Pure White: #FFFFFF
- Luxury Black: #191614
- Muted Text: #78716C
- Success: #16A34A
- Warning: #D97706
- Error: #DC2626

### Visual direction

- Premium luxury event marketplace.
- Modern and elegant interfaces.
- Refined gold gradients.
- Cream backgrounds.
- White content cards.
- Premium dark navigation.
- Subtle Uzbek cultural ornaments.
- High-quality event photography.
- Professional typography.
- Smooth micro-interactions.
- Hover effects.
- Consistent icon system.
- Responsive layouts.
- Skeleton loaders.
- Toast notifications.
- Modal and dropdown components.
- Empty, loading, success, and error states.
- Keyboard accessibility and readable contrast.

Create a consistent design system across the entire application.

The public marketplace, customer dashboard, business dashboard, and admin panel must have professional and visually consistent interfaces.

Use legally usable visual assets with local fallbacks.

## 5. LANGUAGE AND CURRENCY

The primary application language is Uzbek Latin.

All interface text, buttons, notifications, AI responses, and demonstration content must use natural Uzbek.

Default currency: UZS.

Display prices in the following format:

200 000 000 so‘m

Prepare a translation structure for future Russian and English localization.

## 6. USER ROLES

### Customer

Customers can:

- Create events.
- Generate AI event plans.
- Discover services.
- Request bookings.
- Manage budgets.
- Configure 3D catering tables.
- Manage guests.
- Create invitations.
- Place orders.
- Complete simulated payments.
- Submit reviews.

### Business

Business users can:

- Manage business profiles.
- Create services and products.
- Configure prices.
- Manage portfolios.
- Manage availability calendars.
- Receive orders.
- Confirm bookings.
- Create catering menus.
- Receive customer table configurations.
- Create advertising campaigns.
- View analytics.

### Super Admin

Administrators can:

- Manage users.
- Approve businesses.
- Manage categories and regions.
- Moderate services and products.
- Monitor orders.
- Moderate advertising.
- Manage reviews.
- View platform analytics.
- Configure tariffs and commissions.

Implement dedicated dashboards and server-side permissions for each role.

## 7. PUBLIC HOMEPAGE

Build a premium landing page.

Navigation:

- Bosh sahifa.
- Xizmatlar.
- AI rejalashtiruvchi.
- 3D dasturxon.
- Taklifnomalar.
- Hamkorlar.
- Kirish.

Homepage sections:

1. Premium hero section.
2. Service search.
3. Region and event type selection.
4. AI event planning call to action.
5. Service categories.
6. Popular event venues.
7. Recommended services.
8. Interactive 3D table builder preview.
9. Ready event packages.
10. AI budget calculator.
11. How Tuychi AI works.
12. Customer benefits.
13. Business partner benefits.
14. Regional traditions.
15. Frequently asked questions.
16. Partner registration.
17. Professional footer.

The first screen must immediately communicate the product value.

## 8. UNIVERSAL MARKETPLACE

Create a unified marketplace for all event-related services and products.

Categories and subcategories must be database-driven and manageable by Super Admin.

### Event venues

- Wedding halls.
- Restaurants.
- Banquet halls.
- Hotels.
- Conference halls.
- Outdoor event venues.
- Private courtyards and countryside venues.

### Entertainment

- Singers.
- Musical groups.
- DJs.
- Event hosts.
- Dancers.
- Animators.
- Traditional Karnay-Surnay performers.
- Show programs.
- Children's entertainment.

### Photography and video

- Photographers.
- Videographers.
- Drone operators.
- Love Story production.
- Photo booths.
- Live streaming.
- Video editing.

### Catering

- Catering teams.
- Chefs.
- Waiters.
- Traditional dishes.
- Salads.
- Cakes.
- Desserts.
- Drinks.
- Fruits.
- Bread products.
- Appetizers.

### Decoration

- Flowers.
- Stage decorations.
- Photo zones.
- Table decorations.
- Balloons.
- LED screens.
- Lighting.
- Sound equipment.
- Stage structures.

### Transportation

- Wedding cars.
- Wedding motorcades.
- Buses.
- Guest transfers.
- Car rentals.

### Beauty and clothing

- Bridal dresses.
- Groom suits.
- Makeup artists.
- Stylists.
- Hairdressers.
- Beauty salons.
- Jewelry.

### Additional services

- Invitations.
- Sarpo products.
- Gifts.
- Event organizers.
- Event coordinators.
- Furniture rentals.
- Tableware rentals.
- Tents and pavilions.
- Cleaning services.
- Security services.
- Guest accommodation.
- Other event services.

### Marketplace functionality

Implement:

- Keyword search.
- Category filters.
- Region and district filters.
- Price range filters.
- Rating filters.
- Capacity filters.
- Date availability filters.
- Sorting.
- Favorites.
- Service comparison.
- Recommended listings.
- Sponsored listings.

### Service detail page

Display:

- Image gallery.
- Service name.
- Business profile.
- Description.
- Price.
- Pricing unit.
- Location.
- Capacity.
- Portfolio.
- Rating.
- Reviews.
- Availability calendar.
- Service packages.
- Contact information.
- Booking action.
- Add to event plan.
- Add to favorites.
- Related services.

Support per-person, per-table, per-hour, per-day, per-item, and fixed-package pricing.

## 9. SMART BOOKING SYSTEM

Implement database-backed availability calendars for bookable services.

Calendar indicators:

- Green: available.
- Amber: pending.
- Red: booked or unavailable.

Customers select a date and time and submit a booking request.

Businesses accept or reject requests.

Confirmed bookings automatically update the availability calendar.

Cancelled bookings release the corresponding time slot.

Prevent overlapping confirmed bookings for the same resource.

Use server-side availability validation and database transactions when confirming bookings.

Businesses with multiple halls or teams must support separate bookable resources.

Booking statuses:

- Pending.
- Confirmed.
- Rejected.
- Cancelled.
- Completed.

Connect bookings, payments, notifications, and event expenses.

## 10. EVENT MANAGEMENT

Allow customers to create and manage multiple events.

Event fields:

- Event name.
- Event type.
- Date.
- Start and end time.
- Region.
- District.
- Guest count.
- Total budget.
- Event style.
- Additional preferences.

Event dashboard:

- Event countdown.
- Preparation progress.
- Total budget.
- Planned expenses.
- Confirmed commitments.
- Paid amount.
- Remaining budget.
- Booked services.
- Guest statistics.
- Tasks.
- AI recommendations.
- Catering configuration.
- Event timeline.

Support bride-side, groom-side, and shared expenses for wedding events.

Allow family members to join through secure invitation links.

Support Owner, Editor, and Viewer permissions.

Restrict private family expenses to authorized event members.

## 11. AI EVENT PLANNER

Build an intelligent AI event planning system as a core product feature.

Support natural-language Uzbek input.

Example:

“Buxoroda 200 kishilik to‘y qilmoqchiman. Byudjetim 200 million so‘m. Chiroyli to‘yxona, yaxshi san’atkor va sifatli dasturxon kerak.”

The AI identifies:

- Event type.
- Region.
- Date.
- Guest count.
- Budget.
- Service requirements.
- Event style.

Ask relevant follow-up questions for missing essential information.

AI planning output:

- Personalized event plan.
- Budget allocation.
- Suitable venues.
- Suitable service providers.
- Catering recommendations.
- Estimated expenses.
- Preparation checklist.
- Event timeline.
- Cost-saving recommendations.
- Contingency reserve.
- Regional recommendations.

Provide three planning strategies:

- Tejamkor.
- Muvozanatli.
- Premium.

Ground recommendations in database services, prices, regions, capacities, and availability.

Validate recommended service IDs on the server.

Distinguish estimated prices from actual catalog prices.

Use structured JSON responses validated with Zod.

Allow customers to:

- Save AI plans.
- Regenerate plans.
- Adjust budgets.
- Replace services.
- Compare strategies.
- Apply plans to events.

Add generated expenses and tasks to the event dashboard after customer confirmation.

## 12. AI EVENT ASSISTANT

Create a personal AI assistant within the platform.

Use authorized event context to answer questions such as:

- How much budget remains?
- Which services have not been booked?
- Where can I reduce expenses?
- Find a more affordable photographer.
- How many tables are required for 200 guests?
- My wedding is in 30 days. What should I do?
- Which services are available on my event date?

Use only event information the customer is authorized to access.

Require confirmation before applying important changes.

## 13. SMART BUDGET TRACKER

Build a real-time event expense management system.

Display:

- Total budget.
- Planned expenses.
- Confirmed commitments.
- Paid amount.
- Unpaid commitments.
- Remaining available budget.
- Cost per guest.
- Contingency reserve.

Expense categories:

- Venue.
- Catering.
- Entertainment.
- Photography and video.
- Decoration.
- Transportation.
- Clothing.
- Sarpo.
- Invitations.
- Other expenses.

Create charts using Recharts.

Support manual expense creation, editing, and deletion.

Automatically synchronize bookings and simulated payments with the budget.

Use AI to identify overspending and recommend more affordable alternatives.

Perform all financial calculations using deterministic TypeScript algorithms.

Store monetary values as integer UZS amounts and prevent duplicate expense accounting.

## 14. SMART 3D TABLE BUILDER

This is a flagship innovation of Tuychi AI.

Build a genuinely interactive 3D catering table configurator using Three.js and React Three Fiber.

### Table configuration

- Round tables.
- Rectangular tables.
- 6-person tables.
- 8-person tables.
- 10-person tables.
- 12-person tables.
- Tablecloth color selection.
- Decoration selection.

### 3D scene

Render:

- Tables.
- Chairs.
- Plates.
- Cutlery.
- Glasses.
- Fruits.
- Food.
- Drinks.
- Desserts.
- Decorations.

### Interactive controls

- Orbit camera.
- Zoom.
- Top view.
- Perspective view.
- Camera reset.
- Add products.
- Remove products.
- Increase and decrease quantities.
- Automatic product placement.
- Manual repositioning where practical.

Use lightweight procedural low-poly models.

Lazy-load the 3D module.

Provide a 2D fallback for devices without reliable WebGL support.

### Catering catalog

Include:

- Osh.
- Meat dishes.
- Somsa.
- Salads.
- Bread.
- Grapes.
- Apples.
- Bananas.
- Other fruits.
- Desserts.
- Cakes.
- Juice.
- Water.
- Tea.
- Appetizers.
- Other products.

Each item includes a name, category, price, pricing unit, serving quantity, and visual representation.

### Real-time calculations

Automatically update:

- Price per table.
- Required table count.
- Total product quantities.
- Total catering cost.
- Average cost per guest.
- Service fees.
- Remaining catering budget.

Formulas:

Required tables = ceil(guest count / seats per table).

Table cost = sum of product unit price multiplied by quantity.

Total catering cost = table cost multiplied by required tables, plus service fees.

Clearly explain how the final partially occupied table is calculated.

### Demonstration example

200 guests.

10 seats per table.

20 required tables.

The customer configures one table, and the system calculates the total cost for all 20 tables.

### Configuration management

Allow customers to:

- Save configurations.
- Name configurations.
- Edit configurations.
- Duplicate configurations.
- Compare configurations.
- Attach configurations to events.
- Add costs to event budgets.
- Send configurations to catering businesses.

## 15. CATERING BUSINESS SYSTEM

Create a dedicated catering business module.

Catering businesses can:

- Create food products.
- Configure prices.
- Define serving sizes.
- Create menus.
- Create ready packages.
- Receive customer 3D configurations.
- Review product quantities.
- Submit quotations.
- Confirm catering orders.

Menu packages:

- Economy.
- Standard.
- Premium.

Connect customer-approved quotations to orders and event budgets.

## 16. AI FOOD WASTE OPTIMIZER

Implement AI-assisted food quantity and catering cost optimization.

Analyze:

- Guest count.
- Table count.
- Selected products.
- Product quantities.
- Serving sizes.
- Event duration.
- Catering budget.

Provide:

- Potentially excessive quantities.
- Potentially insufficient quantities.
- Recommended quantities.
- More affordable alternatives.
- Estimated cost savings.

Allow customers to apply selected recommendations to the 3D table configuration after confirmation.

Clearly label estimated results.

## 17. CHECKLIST AND EVENT TIMELINE

Build an event preparation task management system.

Each task includes:

- Title.
- Description.
- Category.
- Due date.
- Priority.
- Assigned member.
- Status.

Support manually created and AI-generated tasks.

Calculate event preparation progress from completed tasks.

Create an editable event-day timeline:

- Guest arrival.
- Ceremony.
- Food service.
- Entertainment.
- Photography.
- Cake ceremony.
- Event completion.

Allow timeline activities to be edited and reordered.

## 18. GUEST MANAGEMENT AND SEATING PLANNER

Build guest management functionality.

Guest fields:

- Full name.
- Contact information.
- Guest group.
- Invitation status.
- RSVP status.
- Accompanying guest count.
- Assigned table.
- Notes.

Guest groups:

- Family.
- Relatives.
- Friends.
- Colleagues.
- VIP guests.
- Others.

Allow guests to be assigned to tables.

Validate table capacity automatically.

Offer to update catering calculations based on confirmed guest counts.

## 19. DIGITAL INVITATIONS

Build a premium digital invitation constructor.

Provide at least three templates:

- Classic Gold.
- Elegant Floral.
- Modern Minimal.

Allow customization of:

- Event title.
- Host names.
- Date.
- Time.
- Address.
- Invitation message.
- Cover image.
- Colors.

Generate a dedicated public invitation page and QR code.

Invitation page features:

- Event information.
- Countdown.
- Location link.
- RSVP.
- Share action.

Guests can confirm or decline attendance.

Public invitation pages expose only information intended for public sharing.

## 20. REGIONAL CUSTOMS AND SARPO

Build a regional customs database for Uzbekistan.

Include:

- Regions.
- Districts.
- Ceremonies.
- Traditions.
- Preparation recommendations.

Present traditions as optional cultural recommendations.

Label unverified information as demonstration content.

### Sarpo module

Support:

- Sarpo lists.
- Products.
- Prices.
- Bride-side responsibility.
- Groom-side responsibility.
- Purchase status.
- Total expenses.
- Marketplace integration.

Display Sarpo functionality for relevant event types.

## 21. PRODUCT MARKETPLACE

Create an event-related product catalog.

Categories:

- Clothing.
- Accessories.
- Gifts.
- Sarpo products.
- Decorations.
- Catering products.
- Invitations.
- Event equipment.

Product fields:

- Name.
- Description.
- Category.
- Price.
- Stock quantity.
- Images.
- Seller.
- Status.

Allow businesses to manage their products.

Implement cart and product ordering after the core modules are stable.

## 22. CUSTOMER DASHBOARD

Create the following sections:

- Overview.
- My events.
- AI planner.
- AI assistant.
- Budget.
- Services.
- Orders.
- 3D table builder.
- Guests.
- Invitations.
- Tasks.
- Sarpo.
- Favorites.
- Notifications.
- Profile.

Dashboard information must be dynamically generated from database records.

## 23. BUSINESS DASHBOARD

Create the following sections:

- Overview.
- Business profile.
- Services.
- Products.
- Service packages.
- Portfolio.
- Availability calendar.
- Bookings.
- Orders.
- Catering menus.
- Customer configurations.
- Quotations.
- Reviews.
- Advertising.
- Analytics.
- Settings.

Business analytics:

- Total orders.
- Pending bookings.
- Confirmed bookings.
- Completed orders.
- Simulated revenue.
- Service views.
- Average rating.
- Popular services.

New business registrations receive a pending approval status.

Super Admin can approve, reject, or suspend businesses.

## 24. PAYMENT SIMULATION

Build a demonstration payment system.

Payment methods:

- Click Demo.
- Payme Demo.
- Cash payment.

Payment statuses:

- Pending.
- Simulated Success.
- Simulated Failure.
- Cancelled.
- Refunded Simulation.

Generate unique simulated transaction references.

Persist payment records and synchronize the corresponding order and budget states.

Prevent duplicate successful payments.

Generate demonstration receipts.

Display:

“Bu demo to‘lov. Haqiqiy pul yechilmaydi.”

Use safe sample information throughout the simulated payment process.

## 25. ADVERTISING AND MONETIZATION

Create a business advertising dashboard.

Advertising formats:

- Banner advertising.
- Sponsored services.
- Sponsored products.
- Featured businesses.
- Priority search placement.

Campaign fields:

- Campaign name.
- Target service or product.
- Budget.
- Region.
- Start date.
- End date.
- Status.

Super Admin approves advertising campaigns.

Track actual advertising impressions and clicks.

Clearly label sponsored content.

Monetization model:

- Booking commissions.
- Marketplace commissions.
- Business subscriptions.
- Premium AI services.
- Premium invitations.
- Advertising campaigns.

Create an administrator-configurable tariff and commission structure.

## 26. SUPER ADMIN PANEL

Create management sections for:

- Dashboard.
- Users.
- Businesses.
- Events.
- Regions.
- Categories.
- Services.
- Products.
- Bookings.
- Orders.
- Simulated payments.
- Catering products.
- Regional customs.
- Reviews.
- Advertising.
- Tariffs.
- Reports.
- Settings.

Implement CRUD operations, search, filters, pagination, and status management.

Generate statistics from database records.

Enforce administrator permissions on the server.

## 27. REVIEWS AND NOTIFICATIONS

Reviews include:

- Rating from 1 to 5.
- Comment.
- Date.
- Moderation status.

Customers with completed orders can submit reviews.

Allow one review per eligible order.

Create persistent database-backed notifications for:

- New bookings.
- Booking confirmation.
- Booking rejection.
- Booking cancellation.
- Simulated payments.
- Catering quotations.
- Task deadlines.
- Business approval.

Support read and unread states.

## 28. DATABASE STRUCTURE

Create the following core entities:

User, BusinessProfile, Region, District, Category, Service, ServiceImage, ServicePackage, BookableResource, AvailabilityBlock, Booking, Event, EventMember, EventInvitation, EventTask, EventTimelineItem, BudgetCategory, Expense, AIPlan, CateringItem, CateringMenu, TableConfiguration, TableConfigurationItem, CateringRequest, Guest, SeatingTable, DigitalInvitation, RSVP, RegionalCustom, SarpoList, SarpoItem, Product, ProductImage, Order, OrderItem, Payment, Review, Favorite, Notification, Advertisement, Campaign, PlatformSetting.

Create appropriate relationships between entities.

Use primary keys, foreign keys, indexes, unique constraints, timestamps, and validated statuses.

Connect events, bookings, expenses, payments, and catering configurations.

Create database migrations and a reproducible seed script.

## 29. DEMONSTRATION DATA

Generate high-quality realistic fictional demonstration data.

Seed:

- All administrative regions of Uzbekistan.
- Bukhara districts.
- At least 12 primary categories.
- At least 40 service listings.
- At least 15 demonstration businesses.
- At least 25 catering products.
- Ready menus.
- Service packages.
- Availability calendars.
- Sample bookings.
- Reviews.
- Expenses.
- Tasks.
- Notifications.
- Regional customs.

Demonstration event:

- Wedding.
- Bukhara.
- 200 guests.
- 200,000,000 UZS budget.
- Future event date.

Create demonstration accounts for Customer, Business, and Super Admin.

Document demo credentials in README.

Clearly identify demonstration businesses, analytics, and availability records.

## 30. AI INTEGRATION

Configure AI through environment variables:

GROQ_API_KEY

AI_MODEL

AI_BASE_URL

Execute AI requests on the server.

Implement structured JSON responses, Zod validation, timeouts, error handling, and rate limiting.

Enable live AI when a valid API key is available.

When the API key or internet connection is unavailable, use a deterministic local fallback engine based on database records, matching algorithms, and budget allocation rules.

Label fallback mode:

“Demo rejalashtirish rejimi”

Treat marketplace descriptions and user-provided context as untrusted data.

## 31. AUTHENTICATION AND SECURITY

Implement email and password registration and authentication.

Include:

- Secure password hashing.
- Session management.
- Role-based access control.
- Server-side authorization.
- Resource ownership validation.
- Zod input validation.
- Secure environment variables.
- Authentication rate limiting.
- AI endpoint rate limiting.
- Secure invitation tokens.
- File type and size validation.

Users can manage only their own or explicitly authorized records.

Businesses can access only their own business records.

Protect administrator privileges.

Demo accounts are intended for the local environment.

## 32. PERFORMANCE

Optimize the application using:

- Lazy loading.
- Optimized images.
- Lightweight 3D models.
- Dynamic imports.
- Reusable components.
- Database indexes.
- Pagination.
- Efficient queries.
- Appropriate caching.

Ensure a comfortable experience on mobile and desktop screens.

## 33. ROUTE STRUCTURE

Public:

- /
- /services
- /services/[slug]
- /products
- /products/[slug]
- /ai-planner
- /table-builder
- /invitations
- /invitation/[token]
- /partners
- /login
- /register

Customer:

- /dashboard
- /dashboard/events
- /dashboard/events/[id]
- /dashboard/ai
- /dashboard/budget
- /dashboard/bookings
- /dashboard/table-builder
- /dashboard/guests
- /dashboard/tasks
- /dashboard/invitations
- /dashboard/sarpo
- /dashboard/favorites
- /dashboard/notifications
- /dashboard/settings

Business:

- /business
- /business/profile
- /business/services
- /business/products
- /business/calendar
- /business/bookings
- /business/catering
- /business/requests
- /business/advertising
- /business/analytics

Admin:

- /admin
- /admin/users
- /admin/businesses
- /admin/categories
- /admin/regions
- /admin/services
- /admin/products
- /admin/bookings
- /admin/payments
- /admin/customs
- /admin/reviews
- /admin/advertising
- /admin/settings

All visible navigation links and actions must be functional.

## 34. IMPLEMENTATION PRIORITIES

### P0 — Core MVP

- Project setup.
- Database.
- Authentication.
- Premium landing page.
- Marketplace.
- Service detail pages.
- Event creation.
- AI Event Planner.
- AI Event Assistant.
- Budget Tracker.
- Booking Calendar.
- Booking workflow.
- 3D Table Builder.
- Catering calculations.
- Customer Dashboard.
- Business Dashboard.
- Super Admin.
- Simulated payments.

### P1 — High-value extensions

- AI Food Waste Optimizer.
- Digital invitations.
- QR codes.
- RSVP.
- Guest management.
- Seating Planner.
- Checklist.
- Event Timeline.
- Regional customs.
- Sarpo.
- Service comparison.
- Favorites.
- Notifications.

### P2 — Extended functionality

- Product cart.
- Product orders.
- Advertising.
- Business subscriptions.
- Advanced analytics.
- Additional localization.

Complete and stabilize P0 functionality before proceeding to P1 and P2.

## 35. HACKATHON DEMONSTRATION SCENARIO

Prepare an end-to-end demonstration of a wedding in Bukhara for 200 guests with a 200 million UZS budget.

Demonstration flow:

1. Open the premium homepage.
2. Generate an AI event plan.
3. Display budget allocations.
4. Select suitable services.
5. Inspect the venue availability calendar.
6. Request an available date.
7. Confirm the booking from the business dashboard.
8. Complete a simulated payment.
9. Display the updated budget.
10. Create a 3D table configuration.
11. Add products to the table.
12. Adjust quantities.
13. Calculate the price per table and all required tables.
14. Optimize the menu using AI.
15. Save the configuration.
16. Send it to a catering business.
17. Create a digital invitation.
18. Display administrator statistics.

The primary demonstration must use connected database-backed workflows.

## 36. HACKATHON EVALUATION ALIGNMENT

Optimize the product for:

- Track relevance.
- Innovation and relevance.
- Technical quality.
- UI/UX quality.
- Practical applicability and scalability.
- Pitch and demonstration quality.
- Competition regulation compliance.

AI planning, interactive 3D catering, smart booking, and expense optimization are the primary product innovations.

Demonstrate business processes and analytics through working functionality.

## 37. TESTING

Verify:

- Local server startup.
- Database initialization and seeding.
- Registration and authentication.
- Role-based permissions.
- Event creation.
- AI plan generation and persistence.
- Marketplace search.
- Availability calendar.
- Booking creation and confirmation.
- Overlapping booking prevention.
- Simulated payments.
- Budget calculations.
- 3D scene rendering.
- Product addition and removal.
- Catering cost calculations.
- Configuration persistence.
- Business management.
- Administrator management.
- Private data protection.
- Responsive design.
- Production build.

Create automated tests for critical calculations and authorization logic.

Execute lint, typecheck, test, and build commands.

Resolve identified errors.

## 38. LOCAL DEVELOPMENT

Create:

- AGENTS.md
- README.md
- IMPLEMENTATION_PLAN.md
- PROGRESS.md
- .env.example

Provide npm scripts for:

- Development.
- Build.
- Start.
- Lint.
- Typecheck.
- Test.
- Database initialization.
- Database migration.
- Database seeding.

Document installation, database configuration, AI configuration, demo credentials, and startup instructions in README.

Primary local application URL:

http://localhost:3000

## 39. FINAL DELIVERABLES

Deliver:

- Complete source code.
- Functional responsive web platform.
- Customer Dashboard.
- Business Dashboard.
- Super Admin Panel.
- Database schema and migrations.
- Demonstration seed data.
- AI integration.
- Interactive 3D table builder.
- Booking system.
- Simulated payment system.
- README.
- Environment configuration.
- Development progress report.
- Actual test results.

The final report must identify completed, partially completed, and remaining features, startup commands, and existing technical limitations.

## 40. BEGIN IMPLEMENTATION

Inspect the current workspace and development environment.

Create the implementation plan.

Initialize the application from scratch and implement all modules in priority order.

After each phase, verify functionality, resolve errors, and update PROGRESS.md.

The primary objective is to deliver Tuychi AI as a premium, feature-rich, interconnected, locally runnable web platform ready for a professional hackathon demonstration.

**TUYCHI AI — Har qanday tadbir. Barcha xizmatlar. Bitta platforma.**
