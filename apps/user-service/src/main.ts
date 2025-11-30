import express from 'express';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import mfaRoutes from './routes/mfa.routes';
import doctorProfileRoutes from './routes/doctor-profile.routes';
import facilitatorProfileRoutes from './routes/facilitator-profile.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Health check endpoint
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'user-service' });
});

// Authentication routes
app.use('/api/auth', authRoutes);

// User routes
app.use('/api/users', userRoutes);

// MFA routes
app.use('/api/users/mfa', mfaRoutes);

// Doctor profile routes
app.use('/api/doctors', doctorProfileRoutes);

// Facilitator profile routes
app.use('/api/facilitators', facilitatorProfileRoutes);

// Global error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred',
      timestamp: new Date().toISOString(),
    },
  });
});

app.listen(PORT, () => {
  console.log(`User service listening on port ${PORT}`);
});
