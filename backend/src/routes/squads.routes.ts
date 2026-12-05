import { Router } from 'express';
import { pool } from '../config/db';
import { authenticate } from '../middleware/auth';

const router = Router();

let tablesReady = false;
async function ensureSquadTables() {
  if (tablesReady) return true;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS squads (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT DEFAULT '',
        department TEXT DEFAULT '',
        leader_id TEXT DEFAULT '',
        leader_name TEXT DEFAULT '',
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS squad_members (
        squad_id TEXT NOT NULL REFERENCES squads(id) ON DELETE CASCADE,
        employee_id TEXT NOT NULL,
        employee_name TEXT NOT NULL,
        PRIMARY KEY (squad_id, employee_id)
      );
    `);
    tablesReady = true;
    return true;
  } catch {
    return false;
  }
}

router.use(authenticate);

router.get('/', async (_req, res) => {
  if (!(await ensureSquadTables())) {
    res.json({ squads: [] });
    return;
  }
  try {
    const squadsRes = await pool.query('SELECT * FROM squads ORDER BY created_at DESC');
    const membersRes = await pool.query('SELECT * FROM squad_members');
    const membersBySquad: Record<string, Array<{ employeeId: string; employeeName: string }>> = {};
    membersRes.rows.forEach((m) => {
      if (!membersBySquad[m.squad_id]) membersBySquad[m.squad_id] = [];
      membersBySquad[m.squad_id].push({ employeeId: m.employee_id, employeeName: m.employee_name });
    });
    const squads = squadsRes.rows.map((s) => ({
      id: s.id,
      name: s.name,
      description: s.description,
      department: s.department,
      leaderId: s.leader_id,
      leaderName: s.leader_name,
      members: membersBySquad[s.id] || [],
      createdAt: s.created_at,
    }));
    res.json({ squads });
  } catch {
    res.json({ squads: [] });
  }
});

router.post('/', async (req, res) => {
  if (!(await ensureSquadTables())) {
    res.status(500).json({ error: 'Database unavailable' });
    return;
  }
  const { name, description, department, leaderId, leaderName, members } = req.body as {
    name?: string;
    description?: string;
    department?: string;
    leaderId?: string;
    leaderName?: string;
    members?: Array<{ employeeId: string; employeeName: string }>;
  };
  if (!name?.trim()) {
    res.status(400).json({ error: 'Squad name is required' });
    return;
  }
  const id = `SQD-${Date.now()}`;
  try {
    await pool.query(
      'INSERT INTO squads (id, name, description, department, leader_id, leader_name) VALUES ($1, $2, $3, $4, $5, $6)',
      [id, name.trim(), description || '', department || '', leaderId || '', leaderName || '']
    );
    if (Array.isArray(members)) {
      for (const m of members) {
        await pool.query(
          'INSERT INTO squad_members (squad_id, employee_id, employee_name) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
          [id, m.employeeId, m.employeeName]
        );
      }
    }
    res.status(201).json({ success: true, id });
  } catch {
    res.status(500).json({ error: 'Failed to create squad' });
  }
});

router.put('/:id', async (req, res) => {
  if (!(await ensureSquadTables())) {
    res.status(500).json({ error: 'Database unavailable' });
    return;
  }
  const { name, description, department, leaderId, leaderName, members } = req.body as {
    name?: string;
    description?: string;
    department?: string;
    leaderId?: string;
    leaderName?: string;
    members?: Array<{ employeeId: string; employeeName: string }>;
  };
  try {
    await pool.query(
      'UPDATE squads SET name = COALESCE($1, name), description = COALESCE($2, description), department = COALESCE($3, department), leader_id = COALESCE($4, leader_id), leader_name = COALESCE($5, leader_name), updated_at = NOW() WHERE id = $6',
      [name?.trim(), description, department, leaderId, leaderName, req.params.id]
    );
    if (Array.isArray(members)) {
      await pool.query('DELETE FROM squad_members WHERE squad_id = $1', [req.params.id]);
      for (const m of members) {
        await pool.query(
          'INSERT INTO squad_members (squad_id, employee_id, employee_name) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
          [req.params.id, m.employeeId, m.employeeName]
        );
      }
    }
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'Failed to update squad' });
  }
});

router.delete('/:id', async (req, res) => {
  if (!(await ensureSquadTables())) {
    res.status(500).json({ error: 'Database unavailable' });
    return;
  }
  try {
    await pool.query('DELETE FROM squads WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'Failed to delete squad' });
  }
});

router.post('/:id/members', async (req, res) => {
  if (!(await ensureSquadTables())) {
    res.status(500).json({ error: 'Database unavailable' });
    return;
  }
  const { employeeId, employeeName } = req.body as { employeeId?: string; employeeName?: string };
  if (!employeeId || !employeeName) {
    res.status(400).json({ error: 'Employee ID and name are required' });
    return;
  }
  try {
    await pool.query(
      'INSERT INTO squad_members (squad_id, employee_id, employee_name) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
      [req.params.id, employeeId, employeeName]
    );
    res.status(201).json({ success: true });
  } catch {
    res.status(500).json({ error: 'Failed to assign member to squad' });
  }
});

router.delete('/:id/members/:empId', async (req, res) => {
  if (!(await ensureSquadTables())) {
    res.status(500).json({ error: 'Database unavailable' });
    return;
  }
  try {
    await pool.query('DELETE FROM squad_members WHERE squad_id = $1 AND employee_id = $2', [
      req.params.id,
      req.params.empId,
    ]);
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'Failed to remove member from squad' });
  }
});

export default router;
