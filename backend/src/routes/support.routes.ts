import { Router } from 'express';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/documents', (_req, res) => res.json({ documents: [] }));
router.get('/announcements', (_req, res) => res.json({ announcements: [] }));
router.get('/notifications', (_req, res) => res.json({ notifications: [] }));
router.get('/meetings', (_req, res) => res.json({ meetings: [] }));
router.get('/assets', (_req, res) => res.json({ assets: [] }));
const supportTickets: any[] = [];

router.get('/tickets', (_req, res) => res.json({ success: true, tickets: supportTickets }));
router.post('/tickets', (req, res) => {
  const ticket = { id: `TKT-${Date.now()}`, status: 'Open', createdAt: new Date().toISOString(), ...req.body };
  supportTickets.unshift(ticket);
  res.status(201).json({ success: true, ticket });
});

export default router;
