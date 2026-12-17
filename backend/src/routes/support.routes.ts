import { Router } from 'express';
import { pool } from '../config/db';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use((req: any, res, next) => {
  if (!req.headers.authorization && (req.path === '/tickets' || req.path === '/assets')) {
    return next();
  }
  return authenticate(req, res, next);
});

async function ensure() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS helpdesk_tickets (
      id SERIAL PRIMARY KEY,
      ticket_code VARCHAR(50) UNIQUE NOT NULL,
      employee_code VARCHAR(50) NOT NULL,
      employee_name VARCHAR(150) DEFAULT '',
      employee_email VARCHAR(200) DEFAULT '',
      employee_department VARCHAR(120) DEFAULT '',
      employee_designation VARCHAR(120) DEFAULT '',
      subject VARCHAR(200) NOT NULL,
      category VARCHAR(80) DEFAULT 'IT Support',
      subcategory VARCHAR(100) DEFAULT '',
      priority VARCHAR(40) DEFAULT 'Medium',
      description TEXT DEFAULT '',
      attachment TEXT DEFAULT '',
      assigned_dept VARCHAR(100) DEFAULT '',
      assigned_to VARCHAR(150) DEFAULT '',
      due_date VARCHAR(30) DEFAULT '',
      sla_hours INTEGER DEFAULT 0,
      internal_notes TEXT DEFAULT '',
      resolution_notes TEXT DEFAULT '',
      comments JSONB DEFAULT '[]'::jsonb,
      rating INTEGER DEFAULT 0,
      feedback TEXT DEFAULT '',
      satisfaction VARCHAR(40) DEFAULT '',
      feedback_date TIMESTAMP NULL,
      status VARCHAR(40) DEFAULT 'New',
      escalated_to VARCHAR(150) DEFAULT '',
      escalation_level INTEGER DEFAULT 0,
      escalation_reason TEXT DEFAULT '',
      escalated_at TIMESTAMP NULL,
      resolved_at TIMESTAMP NULL,
      closed_at TIMESTAMP NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

router.get('/documents', (_req, res) => res.json({ documents: [] }));
router.get('/announcements', (_req, res) => res.json({ announcements: [] }));
router.get('/notifications', (_req, res) => res.json({ notifications: [] }));
router.get('/meetings', (_req, res) => res.json({ meetings: [] }));
router.get('/assets', (_req, res) => res.json({ assets: [] }));

router.get('/tickets', async (req: any, res) => {
  try {
    await ensure();
    const code = req.user?.employeeCode || req.query.employeeCode;
    const r = code
      ? await pool.query(`SELECT * FROM helpdesk_tickets WHERE employee_code = $1 ORDER BY created_at DESC`, [code])
      : await pool.query(`SELECT * FROM helpdesk_tickets ORDER BY created_at DESC`);
    const tickets = r.rows.map((t: any) => ({ ...t, id: t.ticket_code, dbId: t.id, title: t.subject, createdAt: t.created_at }));
    res.json({ success: true, tickets, data: r.rows });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/tickets', async (req: any, res) => {
  try {
    await ensure();
    const b = req.body || {};
    const code = `HD-${Date.now().toString().slice(-6)}`;
    const p = b.priority || 'Medium';
    const slaHours = p === 'Urgent' ? 2 : p === 'High' ? 4 : p === 'Medium' ? 24 : 72;
    const due = new Date(Date.now() + slaHours * 3600000).toISOString().slice(0, 10);
    const r = await pool.query(
      `INSERT INTO helpdesk_tickets (ticket_code, employee_code, employee_name, employee_email, employee_department, employee_designation, subject, category, priority, description, attachment, status, sla_hours, due_date)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'New',$12,$13) RETURNING *`,
      [code, b.employeeCode || req.user?.employeeCode || 'EMP001', b.employeeName || req.user?.fullName || 'Employee', b.employeeEmail || req.user?.email || '', b.employeeDepartment || b.department || '', b.employeeDesignation || '', b.subject || b.title || 'Support Ticket', b.category || 'IT Support', p, b.description || '', b.attachment || '', slaHours, due]
    );
    const t = r.rows[0];
    res.status(201).json({ success: true, ticket: { ...t, id: t.ticket_code, dbId: t.id, title: t.subject, createdAt: t.created_at }, data: t });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

router.patch('/tickets/:id', async (req, res) => {
  try {
    await ensure();
    const key = req.params.id;
    const existing = await pool.query(`SELECT * FROM helpdesk_tickets WHERE ticket_code=$1 OR CAST(id AS TEXT)=$1 LIMIT 1`, [key]);
    if (!existing.rows.length) return res.status(404).json({ success: false, message: 'Ticket not found' });
    const cur = existing.rows[0];
    const b = req.body || {};
    const comments = Array.isArray(cur.comments) ? [...cur.comments] : [];
    if (b.newComment?.text) comments.push({ sender: b.newComment.sender || 'Employee', role: b.newComment.role || 'Employee', text: b.newComment.text, createdAt: new Date().toISOString() });
    const status = b.status ?? cur.status;
    const resolvedAt = status === 'Resolved' && !cur.resolved_at ? new Date().toISOString() : cur.resolved_at;
    const closedAt = status === 'Closed' && !cur.closed_at ? new Date().toISOString() : cur.closed_at;
    const r = await pool.query(
      `UPDATE helpdesk_tickets SET status=$1, comments=$2::jsonb, rating=$3, feedback=$4, satisfaction=$5, feedback_date=CASE WHEN $3>0 OR $4<>'' THEN CURRENT_TIMESTAMP ELSE feedback_date END, resolved_at=$6, closed_at=$7, updated_at=CURRENT_TIMESTAMP WHERE id=$8 RETURNING *`,
      [status, JSON.stringify(comments), b.rating ?? cur.rating, b.feedback ?? cur.feedback, b.satisfaction ?? cur.satisfaction, resolvedAt, closedAt, cur.id]
    );
    const t = r.rows[0];
    res.json({ success: true, ticket: { ...t, id: t.ticket_code, dbId: t.id }, data: t });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

export default router;
