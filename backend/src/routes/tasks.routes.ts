import { Router } from 'express';
import { pool } from '../config/db';

const router = Router();

function formatDate(d: any) {
  if (!d) return '';
  if (typeof d === 'string') return d.slice(0, 10);
  return new Date(d).toISOString().slice(0, 10);
}

function mapTask(row: any) {
  return {
    id: row.id,
    taskCode: row.task_code,
    title: row.title,
    projectName: row.project_name,
    assignedToId: row.assigned_to_id,
    assignedToName: row.assigned_to_name,
    priority: row.priority,
    dueDate: formatDate(row.due_date),
    status: row.status,
    progressNote: row.progress_note || '',
    details: row.details || {},
    createdAt: row.created_at,
  };
}

// GET /api/v1/tasks
router.get('/', async (req, res) => {
  try {
    const employeeId = String(req.query.employeeId || '').trim();
    const result = await pool.query(
      `SELECT * FROM tasks WHERE ($1 = '' OR assigned_to_id = $1) ORDER BY created_at DESC`,
      [employeeId]
    );
    res.json({ success: true, data: result.rows.map(mapTask) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load tasks' });
  }
});

// POST /api/v1/tasks
router.post('/', async (req, res) => {
  try {
    const {
      taskCode,
      title,
      projectName,
      assignedToId,
      assignedToName,
      priority,
      dueDate,
      status,
      progressNote,
      details,
    } = req.body;
    if (!title || !projectName || !assignedToId) {
      return res.status(400).json({ success: false, message: 'Title, Project, and Employee are required' });
    }
    const code = taskCode || `TSK-${Date.now().toString().slice(-6)}`;
    const result = await pool.query(
      `INSERT INTO tasks (
        task_code, title, project_name, assigned_to_id, assigned_to_name, priority, due_date, status, progress_note, details
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [
        code,
        title,
        projectName,
        assignedToId,
        assignedToName || assignedToId,
        priority || 'Medium',
        dueDate || null,
        status || 'Assigned',
        progressNote || '',
        JSON.stringify(details || {}),
      ]
    );
    res.status(201).json({ success: true, data: mapTask(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to create task' });
  }
});

// GET /api/v1/tasks/:id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT * FROM tasks WHERE id::text = $1 OR task_code = $1 LIMIT 1`,
      [id]
    );
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }
    res.json({ success: true, data: mapTask(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load task' });
  }
});

// PUT /api/v1/tasks/:id
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, projectName, assignedToId, assignedToName, priority, dueDate, status, details } = req.body;
    const result = await pool.query(
      `UPDATE tasks SET
        title = COALESCE($2, title),
        project_name = COALESCE($3, project_name),
        assigned_to_id = COALESCE($4, assigned_to_id),
        assigned_to_name = COALESCE($5, assigned_to_name),
        priority = COALESCE($6, priority),
        due_date = $7,
        status = COALESCE($8, status),
        details = COALESCE($9, details)
       WHERE id::text = $1 OR task_code = $1
       RETURNING *`,
      [
        id,
        title,
        projectName,
        assignedToId,
        assignedToName,
        priority,
        dueDate || null,
        status,
        details ? JSON.stringify(details) : null,
      ]
    );
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }
    res.json({ success: true, data: mapTask(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update task' });
  }
});

// PATCH /api/v1/tasks/:id
router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, progressNote, priority } = req.body;
    const result = await pool.query(
      `UPDATE tasks SET
        status = COALESCE($2, status),
        progress_note = COALESCE($3, progress_note),
        priority = COALESCE($4, priority)
       WHERE id::text = $1 OR task_code = $1
       RETURNING *`,
      [id, status || null, progressNote !== undefined ? progressNote : null, priority || null]
    );
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }
    res.json({ success: true, data: mapTask(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update task' });
  }
});

// DELETE /api/v1/tasks/:id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`DELETE FROM tasks WHERE id::text = $1 OR task_code = $1 RETURNING id`, [id]);
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }
    res.json({ success: true, message: 'Task deleted' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to delete task' });
  }
});

export default router;
