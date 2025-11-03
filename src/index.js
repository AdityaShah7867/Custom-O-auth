const express = require('express');
const path = require('path');
const exampleRouter = require('./routes/exampleRoute');
const connectMongo = require('./db/mongodb');
const sessionMiddleware = require('./middleware/session.middleware');
const { attachUser } = require('./middleware/auth.middleware');
const authRoutes = require('./routes/auth.routes');
const authorizeRoutes = require('./routes/authorize.route');
const clientRoutes = require('./routes/client.routes');

const app = express();

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session middleware
app.use(sessionMiddleware);

// Attach user to requests
app.use(attachUser);

// Routes
app.use('/', authRoutes);
app.use('/', authorizeRoutes);
app.use('/', clientRoutes);

app.get('/', (req, res) => res.send('oauth Active'));

const port = process.env.PORT || 3000;

async function start() {
  if (process.env.MONGODB_URI) {
    try {
      await connectMongo(process.env.MONGODB_URI);
    } catch (err) {
      console.error('Failed to connect to MongoDB:', err);
      process.exit(1);
    }
  } 

  if (process.env.NODE_ENV !== 'test') {
    app.listen(port, () => {
      console.log(`Server listening on http://localhost:${port}`);
    });
  }
}

start();

module.exports = app;
