import { Router } from 'express';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/documents', (_req, res) => res.json({ documents: [] }));
router.get('/announcements', (_req, res) => res.json({ announcements: [] }));
router.get('/notifications', (_req, res) => res.json({ notifications: [] }));
router.get('/meetings', (_req, res) => res.json({ meetings: [] }));
router.get('/assets', (_req, res) => res.json({ assets: [] }));
router.post('/tickets', (req, res) => {
  res.status(201).json({ message: 'Support ticket created', ticket: req.body });
});

export default router;
