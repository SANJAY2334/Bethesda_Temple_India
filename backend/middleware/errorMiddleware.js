export function notFound(req, res, next) {
  const error = new Error(`Not found: ${req.originalUrl}`)
  res.status(404)
  next(error)
}

export function errorHandler(error, _req, res, _next) {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode

  // JWT errors
  if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
    statusCode = 401
  }

  // Mongoose Bad ObjectId (CastError)
  if (error.name === 'CastError') {
    statusCode = 400
  }

  // Mongoose Validation Error
  if (error.name === 'ValidationError') {
    statusCode = 422
  }

  res.status(statusCode).json({
    success: false,
    message: error.message,
    stack: process.env.NODE_ENV === 'production' ? undefined : error.stack,
  })
}
