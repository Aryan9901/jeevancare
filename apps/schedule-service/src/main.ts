import express from 'express';
import dotenv from 'dotenv';
import availabilityRoutes from './routes/availability.routes';
import appointmentRoutes from './routes/appointment.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3002;

app.use(express.json());

// Health check endpoint
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'schedule-service' });
});

// Availability routes
app.use('/api/schedule/availability', availabilityRoutes);

// Appointment routes
app.use('/api/appointments', appointmentRoutes);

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
  console.log(`Schedule service listening on port ${PORT}`);
});

export default app;
