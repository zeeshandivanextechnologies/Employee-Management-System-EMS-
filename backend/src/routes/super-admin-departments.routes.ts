import { Router } from 'express';
import { pool } from '../config/db';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

interface DepartmentItem {
  id: string;
  code: string;
  name: string;
  type: 'Technical' | 'Non-Technical' | 'Management';
  headName: string;
  parentDepartment: string;
  branchName: string;
  description: string;
  status: 'Active' | 'Inactive';
  createdAt: string;
}

const seedDepartments: DepartmentItem[] = [
  {
    id: 'DEP-001',
    code: 'DEV',
    name: 'Software Development',
    type: 'Technical',
    headName: 'Rohan Sharma',
    parentDepartment: '',
    branchName: 'Jaipur HQ',
    description: 'Core web, backend, and mobile product engineering.',
    status: 'Active',
    createdAt: '2026-01-10',
  },
  {
    id: 'DEP-002',
    code: 'HR',
    name: 'Human Resources (HR)',
    type: 'Non-Technical',
    headName: 'Priya Nair',
    parentDepartment: '',
    branchName: 'Jaipur HQ',
    description: 'Talent acquisition, onboarding, and employee relations.',
    status: 'Active',
    createdAt: '2026-01-10',
  },
  {
    id: 'DEP-003',
    code: 'ACC',
    name: 'Accounts & Finance',
    type: 'Non-Technical',
    headName: 'Vikram Patel',
    parentDepartment: '',
    branchName: 'Jaipur HQ',
    description: 'Payroll processing, invoicing, and financial compliance.',
    status: 'Active',
    createdAt: '2026-01-15',
  },
  {
    id: 'DEP-004',
    code: 'QA',
    name: 'Quality Assurance (QA)',
    type: 'Technical',
    headName: 'Ananya Verma',
    parentDepartment: 'Software Development',
    branchName: 'Bengaluru Branch',
    description: 'Manual and automated software testing.',
    status: 'Active',
    createdAt: '2026-02-01',
  },
];

let tableReady = false;
async function ensureDepartmentsTable() {
  if (tableReady) return true;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS ems_departments (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    const cnt = await pool.query('SELECT COUNT(*)::int AS cnt FROM ems_departments');
    if (cnt.rows[0]?.cnt === 0) {
      for (const d of seedDepartments) {
        await pool.query('INSERT INTO ems_departments (id, data) VALUES ($1, $2) ON CONFLICT DO NOTHING', [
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
  if (await ensureDepartmentsTable()) {
    try {
      const r = await pool.query('SELECT data FROM ems_departments ORDER BY created_at DESC');
      res.json({ departments: r.rows.map((x) => x.data) });
      return;
    } catch {}
  }
  res.json({ departments: seedDepartments });
});

router.post('/', async (req, res) => {
  const body = req.body as Partial<DepartmentItem>;
  if (!body.name?.trim()) {
    res.status(400).json({ error: 'Department name is required' });
    return;
  }
  const dept: DepartmentItem = {
    id: `DEP-${String(Date.now()).slice(-5)}`,
    code: body.code?.trim() || body.name.trim().slice(0, 3).toUpperCase(),
    name: body.name.trim(),
    type: body.type || 'Technical',
    headName: body.headName || '',
    parentDepartment: body.parentDepartment || '',
    branchName: body.branchName || '',
    description: body.description || '',
    status: body.status === 'Inactive' ? 'Inactive' : 'Active',
    createdAt: new Date().toISOString().slice(0, 10),
  };
  if (await ensureDepartmentsTable()) {
    await pool.query('INSERT INTO ems_departments (id, data) VALUES ($1, $2)', [dept.id, JSON.stringify(dept)]);
  }
  res.status(201).json({ department: dept });
});

router.put('/:id', async (req, res) => {
  if (!(await ensureDepartmentsTable())) {
    res.status(500).json({ error: 'Database unavailable' });
    return;
  }
  const existing = await pool.query('SELECT data FROM ems_departments WHERE id = $1', [req.params.id]);
  if (!existing.rows.length) {
    res.status(404).json({ error: 'Department not found' });
    return;
  }
  const updated = { ...existing.rows[0].data, ...req.body, id: req.params.id };
  await pool.query('UPDATE ems_departments SET data = $1 WHERE id = $2', [JSON.stringify(updated), req.params.id]);
  res.json({ department: updated });
});

router.patch('/:id/status', async (req, res) => {
  if (!(await ensureDepartmentsTable())) {
    res.status(500).json({ error: 'Database unavailable' });
    return;
  }
  const existing = await pool.query('SELECT data FROM ems_departments WHERE id = $1', [req.params.id]);
  if (!existing.rows.length) {
    res.status(404).json({ error: 'Department not found' });
    return;
  }
  const current = existing.rows[0].data as DepartmentItem;
  const updated = { ...current, status: current.status === 'Active' ? 'Inactive' : 'Active' };
  await pool.query('UPDATE ems_departments SET data = $1 WHERE id = $2', [JSON.stringify(updated), req.params.id]);
  res.json({ department: updated });
});

router.delete('/:id', async (req, res) => {
  if (await ensureDepartmentsTable()) {
    await pool.query('DELETE FROM ems_departments WHERE id = $1', [req.params.id]);
  }
  res.json({ success: true });
});

export default router;
