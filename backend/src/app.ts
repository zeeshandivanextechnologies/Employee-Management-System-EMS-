import cors from 'cors';
import express, { NextFunction, Request, Response } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { checkDatabaseConnection } from './config/db';
import { env } from './config/env';
import authRoutes from './routes/auth.routes';
import employeesRoutes from './routes/employees.routes';
import attendanceRoutes from './routes/attendance.routes';
import leavesRoutes from './routes/leaves.routes';
import payrollRoutes from './routes/payroll.routes';
import workRoutes from './routes/work.routes';
import supportRoutes from './routes/support.routes';
import accountsRoutes from './modules/accounts/accounts.routes';
import recruitmentRoutes from './routes/recruitment.routes';
import documentsRoutes from './routes/documents.routes';
import shiftsRoutes from './routes/shifts.routes';
import holidaysRoutes from './routes/holidays.routes';
import performanceRoutes from './routes/performance.routes';
import trainingRoutes from './routes/training.routes';
import announcementsRoutes from './routes/announcements.routes';
import resignationsRoutes from './routes/resignations.routes';
import exitClearancesRoutes from './routes/exit-clearances.routes';
import hrReportsRoutes from './routes/hr-reports.routes';
import dashboardRoutes from './routes/dashboard.routes';
import accountRoutes from './routes/account.routes';
import tasksRoutes from './routes/tasks.routes';
import projectsRoutes from './routes/projects.routes';
import projectManagementRoutes from './routes/project-management.routes';
import timesheetsRoutes from './routes/timesheets.routes';
import meetingsRoutes from './routes/meetings.routes';
import operationsRoutes from './routes/operations.routes';
import superAdminSettingsRoutes from './routes/super-admin-settings.routes';
import superAdminRolesRoutes from './routes/super-admin-roles.routes';
import squadsRoutes from './routes/squads.routes';
import superAdminBranchesRoutes from './routes/super-admin-branches.routes';
import superAdminDepartmentsRoutes from './routes/super-admin-departments.routes';
import superAdminDesignationsRoutes from './routes/super-admin-designations.routes';
import rewardsRoutes from './routes/rewards.routes';
import walletRoutes from './routes/wallet.routes';
import digitalIdRoutes from './routes/digital-id.routes';
import aiAssistantRoutes from './routes/ai-assistant.routes';

const app = express();

app.use(helmet());
app.use(cors({ origin: env.corsOrigin }));
app.use(express.json({ limit: '50mb' }));
app.use(morgan('dev'));

app.get('/health', async (_req, res) => {
  const dbConnected = await checkDatabaseConnection();
  res.json({
    status: 'ok',
    service: 'ems-backend',
    database: dbConnected ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/employees', employeesRoutes);
app.use('/api/v1/attendance', attendanceRoutes);
app.use('/api/v1/leaves', leavesRoutes);
app.use('/api/v1/payroll', payrollRoutes);
app.use('/api/v1/work', workRoutes);
app.use('/api/v1/support', supportRoutes);
app.use('/api/v1/accounts', accountsRoutes);
app.use('/api/v1/recruitment', recruitmentRoutes);
app.use('/api/v1/documents', documentsRoutes);
app.use('/api/v1/shifts', shiftsRoutes);
app.use('/api/v1/holidays', holidaysRoutes);
app.use('/api/v1/performance', performanceRoutes);
app.use('/api/v1/trainings', trainingRoutes);
app.use('/api/v1/announcements', announcementsRoutes);
app.use('/api/v1/resignations', resignationsRoutes);
app.use('/api/v1/exit-clearances', exitClearancesRoutes);
app.use('/api/v1/hr-reports', hrReportsRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/account', accountRoutes);
app.use('/api/v1/tasks', tasksRoutes);
app.use('/api/v1/projects', projectsRoutes);
app.use('/api/v1/super-admin/projects', projectManagementRoutes);
app.use('/api/v1/timesheets', timesheetsRoutes);
app.use('/api/v1/meetings', meetingsRoutes);
app.use('/api/v1/operations', operationsRoutes);
app.use('/api/v1/super-admin/settings', superAdminSettingsRoutes);
app.use('/api/v1/super-admin/roles', superAdminRolesRoutes);
app.use('/api/v1/squads', squadsRoutes);
app.use('/api/v1/super-admin/branches', superAdminBranchesRoutes);
app.use('/api/v1/super-admin/departments', superAdminDepartmentsRoutes);
app.use('/api/v1/super-admin/designations', superAdminDesignationsRoutes);
app.use('/api/v1/rewards', rewardsRoutes);
app.use('/api/v1/wallet', walletRoutes);
app.use('/api/v1/digital-id', digitalIdRoutes);
app.use('/api/v1/ai-assistant', aiAssistantRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

export default app;
