require('dotenv').config();
const express     = require('express');
const cors        = require('cors');
const rateLimit   = require('express-rate-limit');
const swaggerJsdoc   = require('swagger-jsdoc');
const swaggerUiExpress = require('swagger-ui-express');
const connectDB   = require('./config/db');

/* ── DB ── */
connectDB();

const app = express();

/* ── Security / Parsing ── */
app.use(cors({ origin: process.env.CLIENT_ORIGIN || '*' }));
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false }));

/* ── Rate Limiting ── */
app.use('/api/', rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
}));

/* ── Swagger ── */
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: { title: 'TaskFlow API', version: '1.0.0', description: 'Auth + CRUD REST API' },
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
  },
  apis: ['./src/routes/*.js'],
};
const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUiExpress.serve, swaggerUiExpress.setup(swaggerSpec));

/* ── Routes ── */
app.use('/api/v1/auth',  require('./routes/authRoutes'));
app.use('/api/v1/tasks', require('./routes/taskRoutes'));
app.use('/api/v1/admin', require('./routes/adminRoutes'));

/* ── Health check ── */
app.get('/health', (_, res) => res.json({ status: 'ok', time: new Date() }));

/* ── 404 ── */
app.use((req, res) => res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found.` }));

/* ── Global error handler ── */
app.use((err, req, res, _next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ success: false, message: err.message || 'Server error.' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀  TaskFlow API running on http://localhost:${PORT}\n📄  Docs: http://localhost:${PORT}/api-docs`));
