// Prints method, URL, status code and time taken, once the response is sent
function requestLogger(req, res, next) {
  const start = Date.now();

  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start} ms`);
  });

  next();
}

module.exports = requestLogger;
