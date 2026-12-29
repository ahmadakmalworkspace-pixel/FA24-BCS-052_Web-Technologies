// Makes the flash messages available to every view
function setLocals(req, res, next) {
  // Reading flash messages also removes them, so each one is shown only once
  res.locals.flash = {
    success: req.flash('success'),
    error: req.flash('error')
  };
  next();
}

module.exports = setLocals;
