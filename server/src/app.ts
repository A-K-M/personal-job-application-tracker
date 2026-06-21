import cors from 'cors';
import express from 'express';
import { errorHandler } from './middleware/errorHandler';
import { applicationsRouter } from './routes/applications';
import { actionCenterRouter } from './routes/actionCenter';
import { dashboardRouter } from './routes/dashboard';
import { emailSyncRouter } from './routes/emailSync';
import { profileRouter } from './routes/profile';

// Builds the Express app without listening, so tests can import it directly.
export const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/applications', applicationsRouter);
app.use('/api/action-center', actionCenterRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/profile', profileRouter);
app.use('/api/email-sync', emailSyncRouter);

// Error handler must be registered last.
app.use(errorHandler);
