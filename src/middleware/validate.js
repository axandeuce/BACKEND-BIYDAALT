function createError(statusCode, message, field) {
  const err = new Error(message);
  err.statusCode = statusCode;
  if (field) {
    err.field = field;
  }
  return err;
}

function parsePositiveIntId(rawValue, fieldName = "id") {
  if (!/^\d+$/.test(String(rawValue))) {
    throw createError(400, `Invalid ${fieldName}: must be a positive integer`, fieldName);
  }
  const num = Number(rawValue);
  if (!Number.isSafeInteger(num) || num <= 0) {
    throw createError(400, `Invalid ${fieldName}: must be a positive integer`, fieldName);
  }
  return num;
}

function validateIdParam(paramName = "id") {
  return (req, res, next) => {
    try {
      req.params[paramName] = parsePositiveIntId(req.params[paramName], paramName);
      next();
    } catch (err) {
      next(err);
    }
  };
}

function validateVenueBody(mode = "create") {
  return (req, res, next) => {
    try {
      const { name } = req.body || {};
      if (mode === "create" || name !== undefined) {
        if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 120) {
          throw createError(400, "Venue name must be a string between 2 and 120 characters", "name");
        }
        req.body.name = name.trim();
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}

function validateOrganizerBody(mode = "create") {
  return (req, res, next) => {
    try {
      const { name, birthYear } = req.body || {};

      if (mode === "create" || name !== undefined) {
        if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 120) {
          throw createError(400, "Organizer name must be a string between 2 and 120 characters", "name");
        }
        req.body.name = name.trim();
      }

      if (birthYear !== undefined && birthYear !== null) {
        const yearNum = Number(birthYear);
        if (!Number.isInteger(yearNum) || yearNum < 1900 || yearNum > 2100) {
          throw createError(400, "birthYear must be an integer between 1900 and 2100", "birthYear");
        }
        req.body.birthYear = yearNum;
      }

      next();
    } catch (err) {
      next(err);
    }
  };
}

function validateEventBody(mode = "create") {
  return (req, res, next) => {
    try {
      const body = req.body || {};

      if (mode === "create" || body.title !== undefined) {
        if (typeof body.title !== "string" || body.title.trim().length < 2 || body.title.trim().length > 160) {
          throw createError(400, "title must be a string between 2 and 160 characters", "title");
        }
        body.title = body.title.trim();
      }

      if (mode === "create" || body.year !== undefined) {
        const yearNum = Number(body.year);
        if (!Number.isInteger(yearNum) || yearNum < 1900 || yearNum > 2100) {
          throw createError(400, "year must be an integer between 1900 and 2100", "year");
        }
        body.year = yearNum;
      }

      if (mode === "create" || body.durationMin !== undefined) {
        const durNum = Number(body.durationMin);
        if (!Number.isInteger(durNum) || durNum <= 0 || durNum > 1440) {
          throw createError(400, "durationMin must be an integer between 1 and 1440", "durationMin");
        }
        body.durationMin = durNum;
      }

      if (body.description !== undefined && body.description !== null) {
        if (typeof body.description !== "string" || body.description.length > 1000) {
          throw createError(400, "description must be a string up to 1000 characters", "description");
        }
        body.description = body.description.trim();
      }

      if (mode === "create" || body.isShowing !== undefined) {
        if (typeof body.isShowing !== "boolean") {
          throw createError(400, "isShowing must be a boolean", "isShowing");
        }
      }

      if (mode === "create" || body.venueId !== undefined) {
        body.venueId = parsePositiveIntId(body.venueId, "venueId");
      }

      if (body.organizerId !== undefined && body.organizerId !== null) {
        body.organizerId = parsePositiveIntId(body.organizerId, "organizerId");
      }

      next();
    } catch (err) {
      next(err);
    }
  };
}

function validateTicketBody(mode = "create") {
  return (req, res, next) => {
    try {
      const body = req.body || {};

      if (mode === "create" || body.rating !== undefined) {
        const ratingNum = Number(body.rating);
        if (!Number.isInteger(ratingNum) || ratingNum < 1 || ratingNum > 5) {
          throw createError(400, "rating must be an integer between 1 and 5", "rating");
        }
        body.rating = ratingNum;
      }

      if (body.comment !== undefined && body.comment !== null) {
        if (typeof body.comment !== "string" || body.comment.length > 500) {
          throw createError(400, "comment must be a string up to 500 characters", "comment");
        }
        body.comment = body.comment.trim();
      }

      if (mode === "create" || body.attendeeName !== undefined) {
        if (typeof body.attendeeName !== "string" || body.attendeeName.trim().length < 2 || body.attendeeName.trim().length > 120) {
          throw createError(400, "attendeeName must be a string between 2 and 120 characters", "attendeeName");
        }
        body.attendeeName = body.attendeeName.trim();
      }

      if (mode === "create" || body.eventId !== undefined) {
        body.eventId = parsePositiveIntId(body.eventId, "eventId");
      }

      next();
    } catch (err) {
      next(err);
    }
  };
}

module.exports = {
  createError,
  parsePositiveIntId,
  validateIdParam,
  validateVenueBody,
  validateOrganizerBody,
  validateEventBody,
  validateTicketBody
};