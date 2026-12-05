# PRD – Campus Event Hub (v1)

> Product Requirements Document written for **humans and coding agents**. Keep it short, specific, and testable.
> Committed as `docs/PRD.md` and updated whenever scope changes.

## 1. Goal
Campus Event Hub solves the problem of scattered university event announcements by giving students a single place to discover upcoming campus events and giving club organizers a fast way to create, update, and manage event listings and RSVPs.

## 2. Users & roles
| Role | Description | What they can do |
|------|-------------|------------------|
| Guest | Not signed in | View upcoming events, search/filter events, view event details |
| Student (Member) | Signed-in student | Everything Guest can do + RSVP / cancel RSVP + view "My RSVPs" |
| Organizer | Signed-in club organizer | Create, edit, and delete their own events + view attendee count |

> **Milestone 1 note:** Authentication and role enforcement are planned for US-03 (next iteration). In M1, US-01 delivers full CRUD for `Event` without auth so the vertical slice can be verified end to end.

## 3. User stories & acceptance criteria
MoSCoW priority: **M**ust / **S**hould / **C**ould / **W**on't (this course).

### US-01 (Must) – Manage campus events (CRUD)
**As an** organizer, **I want** to create, view, edit, and delete campus events, **so that** students always see accurate event details.

Acceptance criteria (Given / When / Then):
- **Given** I am on the Events page, **when** I submit the Create Event form with a valid title, location, start time, category, and capacity (`>= 1`), **then** the server responds `201 Created`, the event is saved in the database, and it appears in the event list without reloading the page.
- **Given** I submit the Create Event form with an empty title or capacity `< 1`, **when** the form is submitted, **then** I see a clear inline validation message (e.g., `"Title is required"`) and no invalid record is saved; direct API calls with invalid payloads return HTTP `400` with `{ "error": "..." }`.
- **Given** an event exists in the list, **when** I click **Edit**, update its title or location, and click **Save**, **then** `PUT /api/events/:id` returns `200 OK` and the updated fields persist after refreshing the browser.
- **Given** an event exists in the list, **when** I click **Delete** and confirm, **then** `DELETE /api/events/:id` returns `204 No Content` and the event disappears from both the list and the database.

### US-02 (Must) – Browse and filter upcoming events
**As a** student, **I want** to browse events sorted by start time and filter them by category or keyword, **so that** I can quickly find activities relevant to me.

Acceptance criteria (Given / When / Then):
- **Given** 50 events exist in the database, **when** I open the Events page on localhost, **then** all events render sorted by `startTime` ascending in `< 1 s`.
- **Given** events exist in categories `Workshop`, `Tech Talk`, and `Club`, **when** I select `Workshop` in the category filter, **then** only `Workshop` events are displayed.
- **Given** I type a keyword that matches no event title or location, **when** the filter applies, **then** I see the empty state message `"No events match your filter."`.

### US-03 (Must) – User registration and login
**As a** student or organizer, **I want** to register and sign in with email and password, **so that** my RSVPs and created events are tied to my account.

Acceptance criteria (Given / When / Then):
- **Given** I am a new user, **when** I submit a valid email, name, and password (`>= 8` characters), **then** my password is stored as a salted hash (never plaintext) and I receive an authenticated session.
- **Given** an email is already registered, **when** I try to register with the same email, **then** the API returns HTTP `409` with `{ "error": "Email already in use" }`.
- **Given** I enter the wrong password on login, **when** I submit, **then** the API returns HTTP `401` with `{ "error": "Invalid email or password" }`.

### US-04 (Must) – Ownership authorization on event edits
**As an** organizer, **I want** only the creator of an event to edit or delete it, **so that** other users cannot tamper with my club's listings.

Acceptance criteria (Given / When / Then):
- **Given** I am signed in as User B and Event 1 belongs to User A, **when** I send `PUT /api/events/1` or `DELETE /api/events/1`, **then** the server returns HTTP `403` with `{ "error": "Forbidden" }` and Event 1 remains unchanged in the database.
- **Given** I am signed in as User A, **when** I view Event 1, **then** the Edit and Delete buttons are enabled; for events created by others, those buttons are hidden.

### US-05 (Must) – RSVP to an event with capacity enforcement
**As a** student, **I want** to RSVP to an event and cancel my RSVP, **so that** I can reserve a seat and organizers know the headcount.

Acceptance criteria (Given / When / Then):
- **Given** I am signed in and an event has `capacity = 20` and `19` RSVPs, **when** I click **RSVP**, **then** my RSVP is saved, the seat counter updates to `20 / 20`, and the button changes to **Cancel RSVP**.
- **Given** an event is already at full capacity (`20 / 20`), **when** I send `POST /api/events/:id/rsvp`, **then** the server returns HTTP `409` with `{ "error": "Event is full" }` and no extra RSVP is created.

### US-06 (Should) – View "My RSVPs" dashboard
**As a** student, **I want** a page listing all events I have RSVPed to, **so that** I can keep track of my schedule.

### US-07 (Could) – Export attendee list as CSV
**As an** organizer, **I want** to download a CSV of RSVPed student names and emails, **so that** I can check people in at the door.

### US-08 (Won't – this course) – Ticket payments & QR code check-in
Paid ticketing, payment gateways, and mobile QR scanning are explicitly excluded from this course.

## 4. Data model (first version)
| Entity | Key fields | Relations |
|--------|-----------|-----------|
| `Event` | `id`, `title`, `description`, `location`, `startTime`, `category`, `capacity`, `createdAt`, `updatedAt` | `n–1 User` (added in US-03), `1–n Rsvp` (added in US-05) |
| `User` _(US-03)_ | `id`, `email`, `passwordHash`, `name`, `role`, `createdAt` | `1–n Event`, `1–n Rsvp` |
| `Rsvp` _(US-05)_ | `id`, `userId`, `eventId`, `createdAt` | `n–1 User`, `n–1 Event` (unique `[userId, eventId]`) |

## 5. Main screens / flow
1. **Events List Page (`/`)** – Header with app title & "New Event" toggle, category filter + search bar, responsive grid of event cards with Edit/Delete actions.
2. **Create / Edit Event Form** – Inline panel or modal with Title, Description, Location, Start Date/Time, Category, and Capacity inputs + inline validation errors.
3. **Auth Screens (`/login`, `/register`)** _(US-03)_ – Email/password forms.
4. **My RSVPs (`/my-rsvps`)** _(US-06)_ – Upcoming events the signed-in student has joined.

## 6. Non-functional requirements (measurable)
- Events list page loads 50 events in `< 1 s` on localhost (`< 2 s` on a normal deployed connection).
- All API request bodies are validated with `zod`; invalid inputs return HTTP `400` with `{ "error": "<message>" }`.
- Passwords hashed with bcrypt/argon2; authorization checks enforced on the server (US-03, US-04).
- Responsive layout works cleanly without horizontal overflow at `375 px` viewport width.

## 7. Out of scope
Do **not** build any of the following in this course:
- Paid tickets, Stripe/VNPay/MoMo integrations, or invoicing.
- Real-time chat, comments, or push/email/SMS notifications.
- Native mobile apps (iOS/Android) or QR code check-in scanners.
- Social login (Google/Facebook OAuth) or university SSO.
- Image/file uploads to cloud storage (S3/Cloudinary).

## 8. Constraints
- **Stack:** React + Vite + TypeScript (`client/`), Node.js + Express + TypeScript (`server/`), Prisma ORM with SQLite locally (PostgreSQL in Session 9), `zod`, npm workspaces.
- **Timeline:** 7 weeks of part-time team work (4–5 students).
- **Budget:** \$0 — free-tier hosting only, no paid external APIs.

## 9. Open questions
- Should organizers be able to edit an event's capacity to a number lower than the current RSVP count? (Proposed answer: reject with `400`.)
- Should past events be hidden by default or shown under a "Past events" tab?
