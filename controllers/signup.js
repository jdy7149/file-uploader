const queries = require('../db/queries');
const bcrypt = require('bcryptjs');
const { validationResult, matchedData } = require('express-validator');
const { validateSignup } = require('../middlewares/validators');

function signupGet(req, res) {
  res.render('signup', { errors: [], values: {} });
}

const signupPost = [
  validateSignup,
  async (req, res) => {
    const errors = validationResult(req);
    const values = {
      username: req.body?.username,
      firstName: req.body?.firstName,
      lastName: req.body?.lastName,
    };

    if (!errors.isEmpty()) {
      return res.status(400).render('signup', { errors: errors.array(), values });
    }

    const { username, firstName, lastName, password } = matchedData(req);

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await queries.createUser({
      username,
      passwordHash,
      firstName,
      lastName,
    });

    if (!user) {
      return res
        .status(409)
        .render('signup', {
          errors: [{ msg: 'The username is already taken.' }],
          values,
        });
    }

    res.redirect('/login');
  },
];

module.exports = { signupGet, signupPost };
