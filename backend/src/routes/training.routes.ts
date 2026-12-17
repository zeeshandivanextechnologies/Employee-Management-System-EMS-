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

async function ensureSuperAdminTrainingTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS training_categories (
      id SERIAL PRIMARY KEY,
      name VARCHAR(120) UNIQUE NOT NULL,
      description TEXT,
      status VARCHAR(32) DEFAULT 'Active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS training_trainers (
      id SERIAL PRIMARY KEY,
      trainer_code VARCHAR(32) NOT NULL,
      name VARCHAR(120) NOT NULL,
      email VARCHAR(160),
      mobile VARCHAR(32),
      trainer_type VARCHAR(32) DEFAULT 'Internal',
      department VARCHAR(80),
      skills TEXT,
      status VARCHAR(32) DEFAULT 'Active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS training_materials (
      id SERIAL PRIMARY KEY,
      training_id VARCHAR(64),
      title VARCHAR(200) NOT NULL,
      material_type VARCHAR(64) DEFAULT 'PDF',
      resource_url TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS training_assessments (
      id SERIAL PRIMARY KEY,
      training_id VARCHAR(64),
      title VARCHAR(200) NOT NULL,
      assessment_type VARCHAR(64) DEFAULT 'MCQ Test',
      total_marks INTEGER DEFAULT 100,
      passing_marks INTEGER DEFAULT 40,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS training_certificates (
      id SERIAL PRIMARY KEY,
      certificate_no VARCHAR(64) NOT NULL,
      employee_id VARCHAR(64) NOT NULL,
      employee_name VARCHAR(120),
      training_name VARCHAR(200) NOT NULL,
      trainer_name VARCHAR(120),
      issue_date DATE DEFAULT CURRENT_DATE,
      status VARCHAR(32) DEFAULT 'Issued',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

router.get('/super-admin/overview', async (_req, res) => {
  try {
    await ensureSuperAdminTrainingTables();
    const [progRes, enrRes, catRes, trRes, matRes, assRes, certRes, empRes] = await Promise.all([
      pool.query(`SELECT * FROM trainings ORDER BY created_at DESC LIMIT 100`).catch(() => ({ rows: [] })),
      pool.query(`SELECT * FROM training_enrollments ORDER BY created_at DESC LIMIT 150`).catch(() => ({ rows: [] })),
      pool.query(`SELECT * FROM training_categories ORDER BY name ASC`).catch(() => ({ rows: [] })),
      pool.query(`SELECT * FROM training_trainers ORDER BY created_at DESC`).catch(() => ({ rows: [] })),
      pool.query(`SELECT * FROM training_materials ORDER BY created_at DESC`).catch(() => ({ rows: [] })),
      pool.query(`SELECT * FROM training_assessments ORDER BY created_at DESC`).catch(() => ({ rows: [] })),
      pool.query(`SELECT * FROM training_certificates ORDER BY created_at DESC`).catch(() => ({ rows: [] })),
      pool.query(`SELECT employee_code, full_name, department FROM employees ORDER BY full_name ASC LIMIT 200`).catch(() => ({ rows: [] })),
    ]);

    const programs = progRes.rows || [];
    const enrollments = enrRes.rows || [];
    const trainers = trRes.rows || [];
    const active = programs.filter((p: any) => ['active', 'ongoing', 'published'].includes(String(p.status || '').toLowerCase())).length;
    const upcoming = programs.filter((p: any) => String(p.status || '').toLowerCase() === 'upcoming').length;
    const completed = programs.filter((p: any) => String(p.status || '').toLowerCase() === 'completed').length;
    const completedEnr = enrollments.filter((e: any) => String(e.status || '').toLowerCase() === 'completed').length;
    const pendingEnr = enrollments.filter((e: any) => String(e.status || '').toLowerCase() === 'pending').length;

    res.json({
      success: true,
      data: {
        stats: {
          totalPrograms: programs.length,
          activeTrainings: active,
          upcomingTrainings: upcoming,
          completedTrainings: completed,
          totalEnrolled: enrollments.length,
          pendingEnrollments: pendingEnr,
          completionRate: enrollments.length ? Math.round((completedEnr / enrollments.length) * 100) : 0,
          totalTrainers: trainers.length,
        },
        programs,
        enrollments,
        categories: catRes.rows || [],
        trainers,
        materials: matRes.rows || [],
        assessments: assRes.rows || [],
        certificates: certRes.rows || [],
        employees: empRes.rows || [],
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load training overview' });
  }
});

router.post('/categories', async (req, res) => {
  try {
    await ensureSuperAdminTrainingTables();
    const { name, description } = req.body || {};
    if (!name) return res.status(400).json({ success: false, message: 'Category name is required' });
    const r = await pool.query(
      `INSERT INTO training_categories (name, description) VALUES ($1, $2) ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description RETURNING *`,
      [name.trim(), description || '']
    );
    res.status(201).json({ success: true, data: r.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to save category' });
  }
});

router.post('/trainers', async (req, res) => {
  try {
    await ensureSuperAdminTrainingTables();
    const { name, email, mobile, trainerType, department, skills } = req.body || {};
    if (!name) return res.status(400).json({ success: false, message: 'Trainer name is required' });
    const code = `TRN-${Date.now().toString().slice(-5)}`;
    const r = await pool.query(
      `INSERT INTO training_trainers (trainer_code, name, email, mobile, trainer_type, department, skills) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [code, name.trim(), email || '', mobile || '', trainerType || 'Internal', department || 'General', skills || '']
    );
    res.status(201).json({ success: true, data: r.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to add trainer' });
  }
});

router.post('/materials', async (req, res) => {
  try {
    await ensureSuperAdminTrainingTables();
    const { trainingId, title, materialType, resourceUrl } = req.body || {};
    if (!title) return res.status(400).json({ success: false, message: 'Title is required' });
    const r = await pool.query(
      `INSERT INTO training_materials (training_id, title, material_type, resource_url) VALUES ($1, $2, $3, $4) RETURNING *`,
      [trainingId || '', title.trim(), materialType || 'PDF', resourceUrl || '']
    );
    res.status(201).json({ success: true, data: r.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to add material' });
  }
});

router.post('/assessments', async (req, res) => {
  try {
    await ensureSuperAdminTrainingTables();
    const { trainingId, title, assessmentType, totalMarks, passingMarks } = req.body || {};
    if (!title) return res.status(400).json({ success: false, message: 'Assessment title is required' });
    const r = await pool.query(
      `INSERT INTO training_assessments (training_id, title, assessment_type, total_marks, passing_marks) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [trainingId || '', title.trim(), assessmentType || 'MCQ Test', Number(totalMarks || 100), Number(passingMarks || 40)]
    );
    res.status(201).json({ success: true, data: r.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to create assessment' });
  }
});

router.post('/certificates', async (req, res) => {
  try {
    await ensureSuperAdminTrainingTables();
    const { employeeId, employeeName, trainingName, trainerName } = req.body || {};
    if (!employeeId || !trainingName) return res.status(400).json({ success: false, message: 'employeeId and trainingName are required' });
    const certNo = `CERT-${Date.now().toString().slice(-6)}`;
    const r = await pool.query(
      `INSERT INTO training_certificates (certificate_no, employee_id, employee_name, training_name, trainer_name) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [certNo, employeeId, employeeName || employeeId, trainingName, trainerName || 'HR / Super Admin']
    );
    res.status(201).json({ success: true, data: r.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to issue certificate' });
  }
});

export default router;
