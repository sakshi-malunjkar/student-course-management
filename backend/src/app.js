const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');

const healthRoutes = require('./routes/health.routes');
const authRoutes = require('./routes/auth.routes');
const courseRoutes = require('./routes/course.routes');
const studentRoutes = require('./routes/student.routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// API docs are mounted before helmet: its default CSP (script-src 'self', upgrade-insecure-requests)
// can break Swagger UI over plain http, so the docs get helmet without CSP
app.use(
  '/api-docs',
  helmet({ contentSecurityPolicy: false }),
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customSiteTitle: 'Student & Course API Docs',
    swaggerOptions: { persistAuthorization: true },
  })
);

// Security headers (also removes X-Powered-By)
app.use(helmet());

// Only the frontend origin(s) may call the API from a browser (Postman is unaffected)
app.use(
  cors({
    origin: (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',').map((o) => o.trim()),
  })
);

// Small body limit: this API never needs large payloads
app.use(express.json({ limit: '10kb' }));

// Express 5 leaves req.body undefined when no body is sent; keep it an object
app.use((req, res, next) => {
  req.body ??= {};
  next();
});

// Routes
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/students', studentRoutes);

// Must come last
app.use(notFound);
app.use(errorHandler);

module.exports = app;
