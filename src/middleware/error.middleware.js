export function errorHandler(error, req, res, next) {
  res.status(error.statusCode || 400).json({ message: error.message || 'Something went wrong' });
}
