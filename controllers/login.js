const passport = require('../middlewares/passport');

function loginGet(req, res) {
  const error = req.session.messages?.at(-1);
  delete req.session.messages;
  res.render('login', { error });
}

const loginPost = passport.authenticate('local', {
  successRedirect: '/',
  failureRedirect: '/login',
  failureMessage: 'Incorrect username or password.',
});

function logoutPost(req, res, next) {
  if (!req.isAuthenticated()) {
    return res.redirect(303, '/');
  }

  req.logout((error) => {
    if (error) {
      return next(error);
    }

    return res.redirect(303, '/');
  });
}

module.exports = {
  loginGet,
  loginPost,
  logoutPost,
};
