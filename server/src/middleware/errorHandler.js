import multer from 'multer';

export const errorHandler = (err, req, res, next) => {
  // Multer error handling
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File size exceeds limit of 2MB' });
    }
    return res.status(400).json({ message: err.message });
  }

  // Custom or status-bearing errors
  const status = err.status || err.statusCode || (err.name === 'UnauthorizedError' ? 401 : 500);
  const message = err.message || 'Internal server error';

  res.status(status).json({ message });
};
