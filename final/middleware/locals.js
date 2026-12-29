// Makes the cart count and the flash messages available to every view
function setLocals(req, res, next) {
  const cart = req.session.cart || [];
  res.locals.cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  // Reading flash messages also removes them, so each one is shown only once
  res.locals.flash = {
    success: req.flash('success'),
    error: req.flash('error')
  };
  next();
}

module.exports = setLocals;
