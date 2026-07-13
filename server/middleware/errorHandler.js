module.exports = (err, req, res, next) => {
  console.error(err.stack || err.message || err);

  const status = err.status || 500;
  const message = err.message || 'Internal server error';

  res.status(status).json({
    message,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
};
