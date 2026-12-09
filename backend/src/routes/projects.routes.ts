import { Router } from 'express';
import { pool } from '../config/db';

const router = Router();

function formatDate(d: any) {
  if (!d) return '';
  if (typeof d === 'string') return d.slice(0, 10);
  return new Date(d).toISOString().slice(0, 10);
}

function mapProject(row: any) {
  return {
    id: row.id,
    projectCode: row.project_code,
    projectName: row.project_name,
    clientName: row.client_name || 'Internal',
    projectManager: row.project_manager || '',
    techStack: row.tech_stack || '',
    startDate: formatDate(row.start_date),
    deadline: formatDate(row.deadline),
    status: row.status,
    teamMembers: Array.isArray(row.team_members) ? row.team_members : [],
    details: row.details || {},
    createdAt: row.created_at,
  };
}

// GET /api/v1/projects
router.get('/', async (req, res) => {
  try {
    const employeeId = String(req.query.employeeId || '').trim();
    const [result, taskStats, tsStats] = await Promise.all([
      pool.query(`SELECT * FROM projects ORDER BY created_at DESC`),
      pool.query(`
        SELECT LOWER(project_name) AS pname,
               COUNT(*)::int AS total,
               COUNT(*) FILTER (WHERE status = 'Completed')::int AS completed
        FROM tasks
        GROUP BY 1
      `),
      pool.query(`
        SELECT LOWER(project_name) AS pname,
               COALESCE(SUM(hours_worked), 0)::numeric AS actual_hours
        FROM timesheets
        GROUP BY 1
      `),
    ]);

    const taskMap = new Map(taskStats.rows.map((r: any) => [r.pname, r]));
    const tsMap = new Map(tsStats.rows.map((r: any) => [r.pname, Number(r.actual_hours || 0)]));

    let list = result.rows.map((row: any) => {
      const p = mapProject(row);
      const key = (p.projectName || '').toLowerCase();
      const tStat = taskMap.get(key);
      const autoProgress =
        tStat && tStat.total > 0 && tStat.completed > 0
          ? Math.round((tStat.completed / tStat.total) * 100)
          : p.details?.progress ?? 0;
      const actualHours = tsMap.get(key) ?? Number(p.details?.actualHours || 0);
      return {
        ...p,
        details: {
          ...p.details,
          progress: autoProgress,
          actualHours,
        },
      };
    });

    if (employeeId) {
      list = list.filter(
        (p) =>
          p.teamMembers.length === 0 ||
          p.teamMembers.some((m: any) => m.employeeId === employeeId)
      );
    }
    res.json({ success: true, data: list });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load projects' });
  }
});

// GET /api/v1/projects/:id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT * FROM projects WHERE id::text = $1 OR project_code = $1 LIMIT 1`,
      [id]
    );
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }
    res.json({ success: true, data: mapProject(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load project' });
  }
});

// POST /api/v1/projects
router.post('/', async (req, res) => {
  try {
    const {
      projectCode,
      projectName,
      clientName,
      projectManager,
      techStack,
      startDate,
      deadline,
      status,
      teamMembers,
      details,
    } = req.body;

    if (!projectName) {
      return res.status(400).json({ success: false, message: 'Project Name is required' });
    }

    const code = projectCode || `PRJ-${Date.now().toString().slice(-6)}`;
    const result = await pool.query(
      `INSERT INTO projects (
        project_code, project_name, client_name, project_manager, tech_stack,
        start_date, deadline, status, team_members, details
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [
        code,
        projectName,
        clientName || 'Internal',
        projectManager || '',
        techStack || '',
        startDate || null,
        deadline || null,
        status || 'Active',
        JSON.stringify(teamMembers || []),
        JSON.stringify(details || {}),
      ]
    );
    res.status(201).json({ success: true, data: mapProject(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to create project' });
  }
});

// PUT /api/v1/projects/:id
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      projectName,
      clientName,
      projectManager,
      techStack,
      startDate,
      deadline,
      status,
      teamMembers,
      details,
    } = req.body;

    const result = await pool.query(
      `UPDATE projects SET
        project_name = COALESCE($2, project_name),
        client_name = COALESCE($3, client_name),
        project_manager = COALESCE($4, project_manager),
        tech_stack = COALESCE($5, tech_stack),
        start_date = $6,
        deadline = $7,
        status = COALESCE($8, status),
        team_members = COALESCE($9, team_members),
        details = COALESCE($10, details)
       WHERE id::text = $1 OR project_code = $1
       RETURNING *`,
      [
        id,
        projectName,
        clientName,
        projectManager,
        techStack,
        startDate || null,
        deadline || null,
        status,
        teamMembers ? JSON.stringify(teamMembers) : null,
        details ? JSON.stringify(details) : null,
      ]
    );
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }
    res.json({ success: true, data: mapProject(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update project' });
  }
});

// PATCH /api/v1/projects/:id/status
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const result = await pool.query(
      `UPDATE projects SET status = $2 WHERE id::text = $1 OR project_code = $1 RETURNING *`,
      [id, status]
    );
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }
    res.json({ success: true, data: mapProject(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update status' });
  }
});

// DELETE /api/v1/projects/:id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`DELETE FROM projects WHERE id::text = $1 OR project_code = $1 RETURNING id`, [id]);
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }
    res.json({ success: true, message: 'Project deleted' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to delete project' });
  }
});

export default router;
