const swaggerSpec = {
  openapi: "3.0.0",
  info: {
    title: "Event Management REST API",
    version: "1.0.0",
    description:
      "REST API for managing Venues, Organizers, Events, and Tickets built with Express, PostgreSQL, and Prisma."
  },
  servers: [
    {
      url: "http://localhost:3000",
      description: "Local development server"
    }
  ],
  tags: [
    { name: "Health", description: "Health check endpoint" },
    { name: "Venues", description: "Venue management endpoints" },
    { name: "Organizers", description: "Organizer management endpoints" },
    { name: "Events", description: "Event management and ticket statistics endpoints" },
    { name: "Tickets", description: "Ticket and attendee rating endpoints" }
  ],
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Health check",
        responses: {
          "200": { description: "Service is healthy" }
        }
      }
    },
    "/venues": {
      get: {
        tags: ["Venues"],
        summary: "Get all venues",
        parameters: [
          { name: "search", in: "query", schema: { type: "string" } },
          { name: "hasEvents", in: "query", schema: { type: "string", enum: ["true", "false"] } }
        ],
        responses: {
          "200": { description: "List of venues" }
        }
      },
      post: {
        tags: ["Venues"],
        summary: "Create a new venue",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name"],
                properties: { name: { type: "string", example: "Grand Hall" } }
              }
            }
          }
        },
        responses: {
          "201": { description: "Venue created" },
          "400": { description: "Validation error" },
          "409": { description: "Duplicate venue name" }
        }
      }
    },
    "/venues/{id}": {
      get: {
        tags: ["Venues"],
        summary: "Get venue by ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          "200": { description: "Venue details" },
          "400": { description: "Invalid ID" },
          "404": { description: "Venue not found" }
        }
      },
      patch: {
        tags: ["Venues"],
        summary: "Update venue by ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { name: { type: "string", example: "Updated Hall" } }
              }
            }
          }
        },
        responses: {
          "200": { description: "Venue updated" },
          "400": { description: "Validation error" },
          "404": { description: "Venue not found" },
          "409": { description: "Duplicate venue name" }
        }
      },
      delete: {
        tags: ["Venues"],
        summary: "Delete venue by ID (Restrict if events exist)",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          "200": { description: "Venue deleted" },
          "404": { description: "Venue not found" },
          "409": { description: "Conflict: venue has linked events" }
        }
      }
    },
    "/organizers": {
      get: {
        tags: ["Organizers"],
        summary: "Get all organizers",
        parameters: [
          { name: "search", in: "query", schema: { type: "string" } },
          { name: "birthYear", in: "query", schema: { type: "integer" } }
        ],
        responses: { "200": { description: "List of organizers" } }
      },
      post: {
        tags: ["Organizers"],
        summary: "Create an organizer",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name"],
                properties: {
                  name: { type: "string", example: "Dorj Bat" },
                  birthYear: { type: "integer", example: 1990 }
                }
              }
            }
          }
        },
        responses: { "201": { description: "Organizer created" }, "400": { description: "Validation error" } }
      }
    },
    "/organizers/{id}": {
      get: {
        tags: ["Organizers"],
        summary: "Get organizer by ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { "200": { description: "Organizer details" }, "404": { description: "Not found" } }
      },
      patch: {
        tags: ["Organizers"],
        summary: "Update organizer by ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  birthYear: { type: "integer" }
                }
              }
            }
          }
        },
        responses: { "200": { description: "Organizer updated" }, "404": { description: "Not found" } }
      },
      delete: {
        tags: ["Organizers"],
        summary: "Delete organizer by ID (SetNull on events)",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { "200": { description: "Organizer deleted" }, "404": { description: "Not found" } }
      }
    },
    "/events": {
      get: {
        tags: ["Events"],
        summary: "Get events with filtering, sorting, and pagination",
        parameters: [
          { name: "year", in: "query", schema: { type: "integer" } },
          { name: "isShowing", in: "query", schema: { type: "string", enum: ["true", "false"] } },
          { name: "venueId", in: "query", schema: { type: "integer" } },
          { name: "organizerId", in: "query", schema: { type: "string" } },
          { name: "search", in: "query", schema: { type: "string" } },
          { name: "sortBy", in: "query", schema: { type: "string" } },
          { name: "order", in: "query", schema: { type: "string", enum: ["asc", "desc"] } },
          { name: "page", in: "query", schema: { type: "integer", default: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", default: 10 } }
        ],
        responses: { "200": { description: "Paginated events list" } }
      },
      post: {
        tags: ["Events"],
        summary: "Create a new event",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["title", "year", "durationMin", "isShowing", "venueId"],
                properties: {
                  title: { type: "string", example: "Tech Summit" },
                  year: { type: "integer", example: 2026 },
                  durationMin: { type: "integer", example: 180 },
                  description: { type: "string", example: "Annual tech conference" },
                  isShowing: { type: "boolean", example: true },
                  venueId: { type: "integer", example: 1 },
                  organizerId: { type: "integer", nullable: true, example: 1 }
                }
              }
            }
          }
        },
        responses: { "201": { description: "Event created" }, "400": { description: "Validation error" }, "404": { description: "Venue/Organizer not found" } }
      }
    },
    "/events/{id}": {
      get: {
        tags: ["Events"],
        summary: "Get event by ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { "200": { description: "Event details" }, "404": { description: "Not found" } }
      },
      patch: {
        tags: ["Events"],
        summary: "Update event by ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  year: { type: "integer" },
                  durationMin: { type: "integer" },
                  description: { type: "string" },
                  isShowing: { type: "boolean" },
                  venueId: { type: "integer" },
                  organizerId: { type: "integer", nullable: true }
                }
              }
            }
          }
        },
        responses: { "200": { description: "Event updated" }, "404": { description: "Not found" } }
      },
      delete: {
        tags: ["Events"],
        summary: "Delete event by ID (Cascade deletes tickets)",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { "200": { description: "Event deleted" }, "404": { description: "Not found" } }
      }
    },
    "/events/{id}/stats": {
      get: {
        tags: ["Events"],
        summary: "Get ticket rating statistics for an event",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { "200": { description: "Event ticket stats" }, "404": { description: "Not found" } }
      }
    },
    "/tickets": {
      get: {
        tags: ["Tickets"],
        summary: "Get tickets with filtering and pagination",
        parameters: [
          { name: "eventId", in: "query", schema: { type: "integer" } },
          { name: "attendeeName", in: "query", schema: { type: "string" } },
          { name: "minRating", in: "query", schema: { type: "integer" } },
          { name: "page", in: "query", schema: { type: "integer", default: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", default: 10 } }
        ],
        responses: { "200": { description: "Paginated tickets list" } }
      },
      post: {
        tags: ["Tickets"],
        summary: "Create a ticket/rating for an event",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["rating", "attendeeName", "eventId"],
                properties: {
                  rating: { type: "integer", minimum: 1, maximum: 5, example: 5 },
                  comment: { type: "string", example: "Awesome event!" },
                  attendeeName: { type: "string", example: "Boldoo_99" },
                  eventId: { type: "integer", example: 1 }
                }
              }
            }
          }
        },
        responses: {
          "201": { description: "Ticket created" },
          "400": { description: "Validation error" },
          "404": { description: "Event not found" },
          "409": { description: "Duplicate ticket for same event and attendeeName" }
        }
      }
    },
    "/tickets/{id}": {
      get: {
        tags: ["Tickets"],
        summary: "Get ticket by ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { "200": { description: "Ticket details" }, "404": { description: "Not found" } }
      },
      patch: {
        tags: ["Tickets"],
        summary: "Update ticket by ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  rating: { type: "integer", minimum: 1, maximum: 5 },
                  comment: { type: "string" },
                  attendeeName: { type: "string" },
                  eventId: { type: "integer" }
                }
              }
            }
          }
        },
        responses: { "200": { description: "Ticket updated" }, "404": { description: "Not found" }, "409": { description: "Conflict" } }
      },
      delete: {
        tags: ["Tickets"],
        summary: "Delete ticket by ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { "200": { description: "Ticket deleted" }, "404": { description: "Not found" } }
      }
    }
  }
};

module.exports = swaggerSpec;
