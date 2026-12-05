import { Router } from 'express';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/projects', (_req, res) => {
  res.json({ projects: [] });
});

router.get('/tasks', (_req, res) => {
  res.json({ tasks: [] });
});

router.post('/timesheets', (req, res) => {
  res.status(201).json({ message: 'Work log recorded', entry: req.body });
});

export default router;
