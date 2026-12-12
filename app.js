const path = require('node:path');
const express = require('express');
const expressSession = require('express-session');
const { PrismaSessionStore } = require('@quixo3/prisma-session-store');
const { prisma } = require('./lib/prisma.js');
const passport = require('./middlewares/passport');
const errorHandler = require('./middlewares/errorHandler');

const indexRouter = require('./routes/index');
const signupRouter = require('./routes/signup');
const loginRouter = require('./routes/login');
const folderRouter = require('./routes/folder');
const fileRouter = require('./routes/file.js');
const app = express();

// Set view template
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// Set asset path
const assetsPath = path.join(__dirname, 'public');
app.use(express.static(assetsPath));

// Set encoding
app.use(express.urlencoded({ extended: false }));

// Set session
app.use(
  expressSession({
    cookie: {
      maxAge: 7 * 24 * 60 * 60 * 1000, // ms
      httpOnly: true,
      sameSite: 'lax',
    },
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: new PrismaSessionStore(prisma, {
      checkPeriod: 2 * 60 * 1000, //ms
      dbRecordIdIsSessionId: true,
    }),
  }),
);

app.use(passport.session());

// Attach currentUser to locals
app.use((req, res, next) => {
  res.locals.currentUser = req.user;
  next();
});

// Set routers
app.use('/', indexRouter);
app.use('/signup', signupRouter);
app.use('/login', loginRouter);
app.use('/folder', folderRouter);
app.use('/file', fileRouter);

// Set error handler
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

app.listen(PORT, (error) => {
  if (error) {
    throw error;
  }

  console.log(`app listening on port ${PORT}!`);
});
