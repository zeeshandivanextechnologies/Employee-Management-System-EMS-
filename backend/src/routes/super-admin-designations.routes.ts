import { Router } from 'express';
import { pool } from '../config/db';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

interface DesignationItem {
  id: string;
  code: string;
  name: string;
  department: string;
  level: string;
  reportingTo: string;
  description: string;
  responsibilities: string;
  skills: string;
  minExperience: string;
  status: 'Active' | 'Inactive';
  createdAt: string;
}

const seedDesignations: DesignationItem[] = [
  {
    id: 'DSG-001',
    code: 'SDE',
    name: 'Software Developer',
    department: 'Software Development',
    level: 'Mid-Level',
    reportingTo: 'Tech Lead',
    description: 'Develops and maintains web and backend applications.',
    responsibilities: 'Write clean TypeScript/React/Node.js code and unit tests.',
    skills: 'React, TypeScript, Node.js, PostgreSQL',
    minExperience: '2 Years',
    status: 'Active',
    createdAt: '2026-01-10',
  },
  {
    id: 'DSG-002',
    code: 'TL',
    name: 'Tech Lead',
    department: 'Software Development',
    level: 'Lead',
    reportingTo: 'Project Manager',
    description: 'Leads engineering squad, architecture, and code reviews.',
    responsibilities: 'Architecture design, mentoring developers, sprint delivery.',
    skills: 'System Design, Full-Stack, CI/CD',
    minExperience: '5 Years',
    status: 'Active',
    createdAt: '2026-01-10',
  },
  {
    id: 'DSG-003',
    code: 'HRM',
    name: 'HR Manager',
    department: 'Human Resources (HR)',
    level: 'Manager',
    reportingTo: 'Super Admin',
    description: 'Manages recruitment, onboarding, attendance, and leave policies.',
    responsibilities: 'End-to-end HR operations and employee engagement.',
    skills: 'HRMS, Recruitment, Payroll Compliance',
    minExperience: '4 Years',
    status: 'Active',
    createdAt: '2026-01-12',
  },
];

let tableReady = false;
async function ensureDesignationsTable() {
  if (tableReady) return true;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS ems_designations (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    const cnt = await pool.query('SELECT COUNT(*)::int AS cnt FROM ems_designations');
    if (cnt.rows[0]?.cnt === 0) {
      for (const d of seedDesignations) {
        await pool.query('INSERT INTO ems_designations (id, data) VALUES ($1, $2) ON CONFLICT DO NOTHING', [
          d.id,
          JSON.stringify(d),
        ]);
      }
    }
    tableReady = true;
    return true;
  } catch {
    return false;
  }
}

router.use(authenticate, requireRole('super_admin', 'admin'));

router.get('/', async (_req, res) => {
  if (await ensureDesignationsTable()) {
    try {
      const r = await pool.query('SELECT data FROM ems_designations ORDER BY created_at DESC');
      res.json({ designations: r.rows.map((x) => x.data) });
      return;
    } catch {}
  }
  res.json({ designations: seedDesignations });
});

router.post('/', async (req, res) => {
  const body = req.body as Partial<DesignationItem>;
  if (!body.name?.trim()) {
    res.status(400).json({ error: 'Designation name is required' });
    return;
  }
  const item: DesignationItem = {
    id: `DSG-${String(Date.now()).slice(-5)}`,
    code: body.code?.trim() || body.name.trim().slice(0, 3).toUpperCase(),
    name: body.name.trim(),
    department: body.department || '',
    level: body.level || 'Mid-Level',
    reportingTo: body.reportingTo || '',
    description: body.description || '',
    responsibilities: body.responsibilities || '',
    skills: body.skills || '',
    minExperience: body.minExperience || '',
    status: body.status === 'Inactive' ? 'Inactive' : 'Active',
    createdAt: new Date().toISOString().slice(0, 10),
  };
  if (await ensureDesignationsTable()) {
    await pool.query('INSERT INTO ems_designations (id, data) VALUES ($1, $2)', [item.id, JSON.stringify(item)]);
  }
  res.status(201).json({ designation: item });
});

router.put('/:id', async (req, res) => {
  if (!(await ensureDesignationsTable())) {
    res.status(500).json({ error: 'Database unavailable' });
    return;
  }
  const existing = await pool.query('SELECT data FROM ems_designations WHERE id = $1', [req.params.id]);
  if (!existing.rows.length) {
    res.status(404).json({ error: 'Designation not found' });
    return;
  }
  const updated = { ...existing.rows[0].data, ...req.body, id: req.params.id };
  await pool.query('UPDATE ems_designations SET data = $1 WHERE id = $2', [JSON.stringify(updated), req.params.id]);
  res.json({ designation: updated });
});

router.patch('/:id/status', async (req, res) => {
  if (!(await ensureDesignationsTable())) {
    res.status(500).json({ error: 'Database unavailable' });
    return;
  }
  const existing = await pool.query('SELECT data FROM ems_designations WHERE id = $1', [req.params.id]);
  if (!existing.rows.length) {
    res.status(404).json({ error: 'Designation not found' });
    return;
  }
  const current = existing.rows[0].data as DesignationItem;
  const updated = { ...current, status: current.status === 'Active' ? 'Inactive' : 'Active' };
  await pool.query('UPDATE ems_designations SET data = $1 WHERE id = $2', [JSON.stringify(updated), req.params.id]);
  res.json({ designation: updated });
});

router.delete('/:id', async (req, res) => {
  if (await ensureDesignationsTable()) {
    await pool.query('DELETE FROM ems_designations WHERE id = $1', [req.params.id]);
  }
  res.json({ success: true });
});

export default router;
