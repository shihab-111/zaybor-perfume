export const notFound = (req, res, next) => {
  res.status(404);
  next(new Error(`Route not found: ${req.originalUrl}`));
};

export const errorHandler = (err, req, res, next) => { // eslint-disable-line
  let status = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || 'Something went wrong on our side.';

  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    status = 404;
    message = 'We could not find that item.';
  }
  if (err.code === 11000) {
    status = 409;
    message = `That ${Object.keys(err.keyValue || { value: 'value' })[0]} is already in use.`;
  }
  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  }
  if (err.name === 'JsonWebTokenError') { status = 401; message = 'Your session is invalid. Sign in again.'; }
  if (err.name === 'TokenExpiredError') { status = 401; message = 'Your session expired. Sign in again.'; }

  if (process.env.NODE_ENV !== 'production') console.error(err);
  res.status(status).json({ success: false, message, ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }) });
};

export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
