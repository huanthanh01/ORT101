# Problem Statement – Campus Event Hub

> One page maximum. Reference document for PRD v1 (`docs/PRD.md`).

## Team

| Name     | Student ID | Starting role          |
| -------- | ---------- | ---------------------- |
| Member 1 | DE190990   | Product/Spec owner     |
| Member 2 | DE190990   | Tech lead              |
| Member 3 | DE190990   | QA/Test lead           |
| Member 4 | DE190990   | Security & DevOps lead |
| Member 5 | DE190990   | Reviewer               |

## 1. Who is the user?

University undergraduate students (especially first- and second-year students) and student club organizers at a single campus who need to discover, publish, and RSVP to campus workshops, tech talks, and club activities.

## 2. What is their pain?

Today, campus events are scattered across dozens of Facebook groups, Zalo chats, and hallway posters.

- Students miss deadlines or room changes because announcements get buried in chat history.
- Club organizers manually collect RSVPs via Google Forms and have no quick way to update event details or check headcount against room capacity.

## 3. Proposed solution

**Campus Event Hub** is a lightweight full-stack web application where club organizers can publish and maintain campus events (title, description, location, start time, category, capacity) and students can browse upcoming events, filter by category, and RSVP in one click with real-time seat availability.

## 4. Why now / why us?

As university students ourselves, we experience this problem every semester. The scope is focused enough to deliver a tested, deployed MVP within 7 weeks of part-time team work, and can later expand into a campus-wide tool or EXE101 project.

## 5. First guess at the main user flow

1. Organizer creates or edits an event with title, date/time, location, category, and seat capacity.
2. Student opens the event list and filters upcoming events by category or search keyword.
3. Student opens an event detail view to check remaining seats and location.
4. Student clicks **RSVP** (or cancels their RSVP) to reserve a seat.
5. Organizer views the updated attendee count and marks cancelled/past events accordingly.

## 6. Risks and open questions

- **Low organizer adoption:** Clubs may keep posting only on Facebook unless creating an event takes < 1 minute.
- **Spam / fake events:** We will need authentication and role-based permissions (organizer vs. student) in upcoming iterations.
- **Overbooking:** Concurrent RSVPs near capacity must be checked on the server in a database transaction.
