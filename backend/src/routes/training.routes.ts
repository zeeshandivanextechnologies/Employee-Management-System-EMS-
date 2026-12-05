import { Router } from 'express';
import { pool } from '../config/db';

const router = Router();

// Employee Self-Service: GET /api/v1/trainings/enrollments
router.get('/enrollments', async (req, res) => {
  try {
    const employeeId = String(req.query.employeeId || '').trim();
    const result = await pool.query(
      `SELECT id, enrollment_code AS "enrollmentCode", training_id AS "trainingId",
              training_title AS "trainingTitle", category, trainer_name AS "trainerName",
              training_mode AS "trainingMode", TO_CHAR(start_date, 'YYYY-MM-DD') AS "startDate",
              employee_id AS "employeeId", employee_name AS "employeeName", status
       FROM training_enrollments
       WHERE ($1 = '' OR employee_id = $1)
       ORDER BY created_at DESC`,
      [employeeId]
    );
    res.json({ success: true, data: result.rows });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load enrollments' });
  }
});

// Employee Self-Service: POST /api/v1/trainings/enroll
router.post('/enroll', async (req, res) => {
  try {
    const {
      trainingId,
      trainingTitle,
      category,
      trainerName,
      trainingMode,
      startDate,
      employeeId,
      employeeName,
    } = req.body;
    if (!trainingId || !trainingTitle || !employeeId) {
      return res.status(400).json({ success: false, message: 'Training and Employee are required' });
    }
    const existing = await pool.query(
      `SELECT id FROM training_enrollments WHERE training_id = $1 AND employee_id = $2 LIMIT 1`,
      [trainingId, employeeId]
    );
    if (existing.rows.length) {
      return res.status(400).json({ success: false, message: 'Already enrolled in this training' });
    }
    const code = `ENR-${Date.now().toString().slice(-6)}`;
    const result = await pool.query(
      `INSERT INTO training_enrollments (
        enrollment_code, training_id, training_title, category, trainer_name,
        training_mode, start_date, employee_id, employee_name
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      RETURNING id, enrollment_code AS "enrollmentCode", status`,
      [
        code,
        trainingId,
        trainingTitle,
        category || '',
        trainerName || '',
        trainingMode || '',
        startDate || null,
        employeeId,
        employeeName || employeeId,
      ]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to enroll' });
  }
});

router.get('/', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT training_code AS id, title, category, trainer_name, training_mode, department, start_date, end_date, duration, status, details, created_at
       FROM trainings
       ORDER BY created_at DESC`
    );
    res.json({ trainings: result.rows });
  } catch {
    res.json({ trainings: [] });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT training_code AS id, title, category, trainer_name, training_mode, department, start_date, end_date, duration, status, details
       FROM trainings
       WHERE training_code = $1
       LIMIT 1`,
      [req.params.id]
    );
    if (result.rows.length > 0) {
      res.json({ training: result.rows[0] });
      return;
    }
  } catch {
    // ignore
  }
  res.status(404).json({ error: 'Training program not found' });
});

router.post('/', async (req, res) => {
  const {
    title,
    category,
    trainerName,
    trainingMode,
    department,
    startDate,
    endDate,
    duration,
    status,
  } = req.body as Record<string, string | undefined>;

  if (!title) {
    res.status(400).json({ error: 'Program Title is required' });
    return;
  }

  let trnCode = `TRN-${String(Date.now()).slice(-4)}`;
  try {
    const countRes = await pool.query('SELECT COUNT(*)::int AS cnt FROM trainings');
    const nextNum = Number(countRes.rows[0]?.cnt ?? 0) + 1;
    trnCode = `TRN-${String(nextNum).padStart(3, '0')}`;

    await pool.query(
      `INSERT INTO trainings (training_code, title, category, trainer_name, training_mode, department, start_date, end_date, duration, status, details)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb)`,
      [
        trnCode,
        title.trim(),
        category || 'Frontend',
        trainerName || '',
        trainingMode || 'Online',
        department || 'All Departments',
        startDate || null,
        endDate || null,
        duration || '8 Hours',
        status || 'Upcoming',
        JSON.stringify(req.body),
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to save training program' });
    return;
  }

  res.status(201).json({
    success: true,
    message: 'Training created',
    training: { id: trnCode, title },
  });
});

router.put('/:id', async (req, res) => {
  const {
    title,
    category,
    trainerName,
    trainingMode,
    department,
    startDate,
    endDate,
    duration,
    status,
  } = req.body as Record<string, string | undefined>;

  try {
    await pool.query(
      `UPDATE trainings
       SET title = $1, category = $2, trainer_name = $3, training_mode = $4, department = $5, start_date = $6, end_date = $7, duration = $8, status = $9, details = $10::jsonb
       WHERE training_code = $11`,
      [
        title || '',
        category || 'Frontend',
        trainerName || '',
        trainingMode || 'Online',
        department || 'All Departments',
        startDate || null,
        endDate || null,
        duration || '8 Hours',
        status || 'Upcoming',
        JSON.stringify(req.body),
        req.params.id,
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to update training program' });
    return;
  }
  res.json({ success: true, message: 'Training updated', training: { id: req.params.id } });
});

router.patch('/:id/status', async (req, res) => {
  const { status } = req.body as { status?: string };
  try {
    await pool.query('UPDATE trainings SET status = $1 WHERE training_code = $2', [
      status || 'Completed',
      req.params.id,
    ]);
  } catch {
    // ignore
  }
  res.json({ success: true, id: req.params.id, status });
});

router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM trainings WHERE training_code = $1', [req.params.id]);
  } catch {
    // ignore
  }
  res.json({ success: true, message: 'Training deleted', id: req.params.id });
});

export default router;
