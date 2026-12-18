// Single place where every error becomes a clean JSON response
module.exports = (err, req, res, next) => {
  let status = err.status || err.statusCode || 500;
  let message = err.message;
  if (err.name === 'ValidationError') status = 400;
  if (err.name === 'MulterError') [status, message] = [400, err.code === 'LIMIT_FILE_SIZE' ? 'The file must be 5 MB or smaller' : 'Upload one resume file at a time'];
  if (err.name === 'CastError') [status, message] = [400, 'Invalid id or value'];
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0];
    [status, message] = [409, `That ${field === 'usn' ? 'USN' : field || 'record'} already exists`];
  }
  if (status >= 500) {
    console.error(err);
    message = 'Something went wrong on the server';
  }
  res.status(status).json({ message });
};
