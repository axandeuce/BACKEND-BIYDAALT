# Event Management REST API

RESTful backend service built with **Node.js**, **Express**, **PostgreSQL**, **Prisma ORM**, and **Swagger UI**.

## Tech Stack
- **Runtime**: Node.js
- **Framework**: Express
- **Database**: PostgreSQL
- **ORM**: Prisma (`@prisma/client` & `prisma` v6.2.1)
- **API Docs**: Swagger UI (`/docs`)

## Domain Models & Relations
- **Venue**: `id`, `name` (unique), `createdAt`, `events` (`Event[]`)
- **Organizer**: `id`, `name`, `birthYear` (optional), `createdAt`, `events` (`Event[]`)
- **Event**: `id`, `title`, `year`, `durationMin`, `description` (optional), `isShowing`, `venueId`, `organizerId` (optional), `createdAt`, `tickets` (`Ticket[]`)
- **Ticket**: `id`, `rating` (1–5), `comment` (optional), `attendeeName`, `eventId`, `createdAt` — unique constraint on `(eventId, attendeeName)`

### Delete Rules
- `Venue -> Event`: `onDelete: Restrict` (prevents deleting a venue that still has events)
- `Organizer -> Event`: `onDelete: SetNull` (sets `organizerId` to `null` when an organizer is deleted)
- `Event -> Ticket`: `onDelete: Cascade` (deletes associated tickets when an event is deleted)

## Setup & Run Locally

1. Install dependencies:
   ```bash
   npm install