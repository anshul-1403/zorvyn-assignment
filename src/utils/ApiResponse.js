function sendSuccess(res, { data = null, message = "Success", status = 200, meta = null } = {}) {
  const body = { success: true, message };
  if (data !== null) body.data = data;
  if (meta !== null) body.meta = meta;
  return res.status(status).json(body);
}

function sendError(res, { message = "An error occurred", status = 500, details = null } = {}) {
  const body = { success: false, message };
  if (details !== null) body.details = details;
  return res.status(status).json(body);
}

module.exports = { sendSuccess, sendError };
