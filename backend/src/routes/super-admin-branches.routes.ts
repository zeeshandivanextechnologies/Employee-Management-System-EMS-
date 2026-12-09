import { Router } from 'express';
import { pool } from '../config/db';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

interface BranchItem {
  id: string;
  code: string;
  name: string;
  city: string;
  state: string;
  address: string;
  phone: string;
  managerName: string;
  timezone: string;
  status: 'Active' | 'Inactive';
}

const seedBranches: BranchItem[] = [
  {
    id: 'BR-001',
    code: 'JPR-HQ',
    name: 'Jaipur HQ',
    city: 'Jaipur',
    state: 'Rajasthan',
    address: 'Plot 42, Malviya Nagar Industrial Area, Jaipur',
    phone: '+91 141 400 1234',
    managerName: 'Super Admin',
    timezone: 'Asia/Kolkata (IST)',
    status: 'Active',
  },
  {
    id: 'BR-002',
    code: 'BLR-01',
    name: 'Bengaluru Branch',
    city: 'Bengaluru',
    state: 'Karnataka',
    address: 'HSR Layout Sector 2, Bengaluru',
    phone: '+91 80 4123 5678',
    managerName: 'Rohan Sharma',
    timezone: 'Asia/Kolkata (IST)',
    status: 'Active',
  },
];

let tableReady = false;
async function ensureBranchesTable() {
  if (tableReady) return true;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS ems_branches (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    const cnt = await pool.query('SELECT COUNT(*)::int AS cnt FROM ems_branches');
    if (cnt.rows[0]?.cnt === 0) {
      for (const b of seedBranches) {
        await pool.query('INSERT INTO ems_branches (id, data) VALUES ($1, $2) ON CONFLICT DO NOTHING', [
          b.id,
          JSON.stringify(b),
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
  if (await ensureBranchesTable()) {
    try {
      const r = await pool.query('SELECT data FROM ems_branches ORDER BY created_at DESC');
      res.json({ branches: r.rows.map((x) => x.data) });
      return;
    } catch {}
  }
  res.json({ branches: seedBranches });
});

router.post('/', async (req, res) => {
  const body = req.body as Partial<BranchItem>;
  if (!body.name?.trim()) {
    res.status(400).json({ error: 'Branch name is required' });
    return;
  }
  const branch: BranchItem = {
    id: `BR-${String(Date.now()).slice(-5)}`,
    code: body.code?.trim() || body.name.trim().slice(0, 3).toUpperCase(),
    name: body.name.trim(),
    city: body.city || '',
    state: body.state || '',
    address: body.address || '',
    phone: body.phone || '',
    managerName: body.managerName || '',
    timezone: body.timezone || 'Asia/Kolkata (IST)',
    status: body.status === 'Inactive' ? 'Inactive' : 'Active',
  };
  if (await ensureBranchesTable()) {
    await pool.query('INSERT INTO ems_branches (id, data) VALUES ($1, $2)', [branch.id, JSON.stringify(branch)]);
  }
  res.status(201).json({ branch });
});

router.put('/:id', async (req, res) => {
  if (!(await ensureBranchesTable())) {
    res.status(500).json({ error: 'Database unavailable' });
    return;
  }
  const existing = await pool.query('SELECT data FROM ems_branches WHERE id = $1', [req.params.id]);
  if (!existing.rows.length) {
    res.status(404).json({ error: 'Branch not found' });
    return;
  }
  const updated = { ...existing.rows[0].data, ...req.body, id: req.params.id };
  await pool.query('UPDATE ems_branches SET data = $1 WHERE id = $2', [JSON.stringify(updated), req.params.id]);
  res.json({ branch: updated });
});

router.patch('/:id/status', async (req, res) => {
  if (!(await ensureBranchesTable())) {
    res.status(500).json({ error: 'Database unavailable' });
    return;
  }
  const existing = await pool.query('SELECT data FROM ems_branches WHERE id = $1', [req.params.id]);
  if (!existing.rows.length) {
    res.status(404).json({ error: 'Branch not found' });
    return;
  }
  const current = existing.rows[0].data as BranchItem;
  const updated = { ...current, status: current.status === 'Active' ? 'Inactive' : 'Active' };
  await pool.query('UPDATE ems_branches SET data = $1 WHERE id = $2', [JSON.stringify(updated), req.params.id]);
  res.json({ branch: updated });
});

router.delete('/:id', async (req, res) => {
  if (await ensureBranchesTable()) {
    await pool.query('DELETE FROM ems_branches WHERE id = $1', [req.params.id]);
  }
  res.json({ success: true });
});

export default router;
