// Runs when no route matched the URL
function notFound(req, res) {
  res.status(404).render('404', {
    title: 'Page not found - teenage engineering',
    heading: 'Page not found',
    message: 'The page you are looking for does not exist.'
  });
}

// Express knows this is an error handler because it has four parameters
function errorHandler(err, req, res, next) {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(500).render('500', { title: 'Something went wrong - teenage engineering' });
}

module.exports = { notFound, errorHandler };
