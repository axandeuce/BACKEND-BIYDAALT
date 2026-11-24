function errorHandler(err, req, res, next) {
  if (err.statusCode) {
    const body = { message: err.message };
    if (err.field) {
      body.field = err.field;
    }
    return res.status(err.statusCode).json(body);
  }

  if (err.code === "P2002") {
    return res.status(409).json({
      message: "Unique constraint violation (duplicate record)",
      field: err.meta?.target ? String(err.meta.target) : undefined
    });
  }

  if (err.code === "P2025") {
    return res.status(404).json({
      message: "Record not found"
    });
  }

  if (err.code === "P2003") {
    return res.status(400).json({
      message: "Invalid foreign key reference",
      field: err.meta?.field_name ? String(err.meta.field_name) : undefined
    });
  }

  console.error("Unhandled error:", err);
  return res.status(500).json({
    message: "Internal server error"
  });
}

module.exports = errorHandler;