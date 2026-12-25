import { Router } from 'express';
import { pool } from '../config/db';

const router = Router();

router.get('/jobs', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT job_code AS id, title, department, designation, vacancies, employment_type, work_mode, status, details, created_at
       FROM job_openings
       ORDER BY created_at DESC`
    );
    res.json({ jobs: result.rows });
  } catch {
    res.json({ jobs: [] });
  }
});

router.post('/jobs', async (req, res) => {
  const {
    jobTitle,
    department,
    designation,
    vacancies,
    employmentType,
    workMode,
    jobDescription,
    rolesResponsibilities,
  } = req.body as {
    jobTitle?: string;
    department?: string;
    designation?: string;
    vacancies?: number;
    employmentType?: string;
    workMode?: string;
    jobDescription?: string;
    rolesResponsibilities?: string;
  };

  if (!jobTitle || !department || !jobDescription || !rolesResponsibilities) {
    res.status(400).json({
      error: 'Job Title, Department, Job Description, and Roles & Responsibilities are required',
    });
    return;
  }

  let jobCode = `JOB-${String(Date.now()).slice(-4)}`;
  try {
    const countRes = await pool.query('SELECT COUNT(*)::int AS cnt FROM job_openings');
    const nextNum = Number(countRes.rows[0]?.cnt ?? 0) + 1;
    jobCode = `JOB-${String(nextNum).padStart(3, '0')}`;

    await pool.query(
      `INSERT INTO job_openings (job_code, title, department, designation, vacancies, employment_type, work_mode, status, details)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'Open', $8::jsonb)`,
      [
        jobCode,
        jobTitle.trim(),
        department.trim(),
        designation || '',
        Number(vacancies || 1),
        employmentType || 'Full Time',
        workMode || 'On-site',
        JSON.stringify(req.body),
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to save job opening to database' });
    return;
  }

  res.status(201).json({
    success: true,
    message: 'Job opening created',
    job: { id: jobCode, title: jobTitle.trim(), department },
  });
});

router.get('/jobs/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT job_code AS id, title, department, designation, vacancies, employment_type, work_mode, status, details
       FROM job_openings
       WHERE job_code = $1
       LIMIT 1`,
      [req.params.id]
    );
    if (result.rows.length > 0) {
      res.json({ job: result.rows[0] });
      return;
    }
  } catch {
    // ignore
  }
  res.status(404).json({ error: 'Job opening not found' });
});

router.put('/jobs/:id', async (req, res) => {
  const { jobTitle, department, designation, vacancies, employmentType, workMode } = req.body as {
    jobTitle?: string;
    department?: string;
    designation?: string;
    vacancies?: number;
    employmentType?: string;
    workMode?: string;
  };
  if (!jobTitle || !department) {
    res.status(400).json({ error: 'Job Title and Department are required' });
    return;
  }
  try {
    await pool.query(
      `UPDATE job_openings
       SET title = $1, department = $2, designation = $3, vacancies = $4, employment_type = $5, work_mode = $6, details = $7::jsonb
       WHERE job_code = $8`,
      [
        jobTitle.trim(),
        department.trim(),
        designation || '',
        Number(vacancies || 1),
        employmentType || 'Full Time',
        workMode || 'On-site',
        JSON.stringify(req.body),
        req.params.id,
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to update job opening' });
    return;
  }
  res.json({ success: true, message: 'Job opening updated', job: { id: req.params.id } });
});

router.patch('/jobs/:id/status', async (req, res) => {
  const { status } = req.body as { status?: string };
  const nextStatus = status === 'Closed' ? 'Closed' : 'Open';
  try {
    await pool.query('UPDATE job_openings SET status = $1 WHERE job_code = $2', [
      nextStatus,
      req.params.id,
    ]);
  } catch {
    // ignore if DB unavailable
  }
  res.json({ success: true, id: req.params.id, status: nextStatus });
});

router.delete('/jobs/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM job_openings WHERE job_code = $1', [req.params.id]);
  } catch {
    // ignore if DB unavailable
  }
  res.json({ success: true, message: 'Job opening deleted', id: req.params.id });
});

router.get('/candidates', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT candidate_code AS id, full_name, email, mobile, applied_job, stage, details, created_at
       FROM candidates
       ORDER BY created_at DESC`
    );
    res.json({ candidates: result.rows });
  } catch {
    res.json({ candidates: [] });
  }
});

router.post('/candidates', async (req, res) => {
  const { fullName, email, mobile, appliedJob, stage } = req.body as {
    fullName?: string;
    email?: string;
    mobile?: string;
    appliedJob?: string;
    stage?: string;
  };
  if (!fullName || !email) {
    res.status(400).json({ error: 'Full Name and Email ID are required' });
    return;
  }

  let candidateCode = `CAN-${String(Date.now()).slice(-4)}`;
  try {
    const countRes = await pool.query('SELECT COUNT(*)::int AS cnt FROM candidates');
    const nextNum = Number(countRes.rows[0]?.cnt ?? 0) + 1;
    candidateCode = `CAN-${String(nextNum).padStart(3, '0')}`;

    await pool.query(
      `INSERT INTO candidates (candidate_code, full_name, email, mobile, applied_job, stage, details)
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)`,
      [
        candidateCode,
        fullName.trim(),
        email.trim(),
        mobile || '',
        appliedJob || '',
        stage || 'New Application',
        JSON.stringify(req.body),
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to save candidate to database' });
    return;
  }

  res.status(201).json({
    success: true,
    message: 'Candidate registered',
    candidate: { id: candidateCode, fullName: fullName.trim() },
  });
});

router.get('/candidates/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT candidate_code AS id, full_name, email, mobile, applied_job, stage, details
       FROM candidates
       WHERE candidate_code = $1
       LIMIT 1`,
      [req.params.id]
    );
    if (result.rows.length > 0) {
      res.json({ candidate: result.rows[0] });
      return;
    }
  } catch {
    // ignore
  }
  res.status(404).json({ error: 'Candidate not found' });
});

router.put('/candidates/:id', async (req, res) => {
  const { fullName, email, mobile, appliedJob, stage } = req.body as {
    fullName?: string;
    email?: string;
    mobile?: string;
    appliedJob?: string;
    stage?: string;
  };
  if (!fullName || !email) {
    res.status(400).json({ error: 'Full Name and Email ID are required' });
    return;
  }
  try {
    await pool.query(
      `UPDATE candidates
       SET full_name = $1, email = $2, mobile = $3, applied_job = $4, stage = $5, details = $6::jsonb
       WHERE candidate_code = $7`,
      [
        fullName.trim(),
        email.trim(),
        mobile || '',
        appliedJob || '',
        stage || 'New Application',
        JSON.stringify(req.body),
        req.params.id,
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to update candidate' });
    return;
  }
  res.json({ success: true, message: 'Candidate updated', candidate: { id: req.params.id } });
});

router.patch('/candidates/:id/stage', async (req, res) => {
  const { stage } = req.body as { stage?: string };
  if (!stage) {
    res.status(400).json({ error: 'Stage is required' });
    return;
  }
  try {
    await pool.query('UPDATE candidates SET stage = $1 WHERE candidate_code = $2', [
      stage,
      req.params.id,
    ]);
  } catch {
    // ignore
  }
  res.json({ success: true, id: req.params.id, stage });
});

router.delete('/candidates/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM candidates WHERE candidate_code = $1', [req.params.id]);
  } catch {
    // ignore
  }
  res.json({ success: true, message: 'Candidate deleted', id: req.params.id });
});

router.get('/interviews', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT interview_code AS id, candidate_id, candidate_name, job_position, interview_round, interview_date, interview_time, interview_mode, interviewer_name, status, details, feedback, created_at
       FROM interviews
       ORDER BY created_at DESC`
    );
    res.json({ interviews: result.rows });
  } catch {
    res.json({ interviews: [] });
  }
});

router.get('/interviews/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT interview_code AS id, candidate_id, candidate_name, job_position, interview_round, interview_date, interview_time, interview_mode, interviewer_name, status, details, feedback
       FROM interviews
       WHERE interview_code = $1
       LIMIT 1`,
      [req.params.id]
    );
    if (result.rows.length > 0) {
      res.json({ interview: result.rows[0] });
      return;
    }
  } catch {
    // ignore
  }
  res.status(404).json({ error: 'Interview not found' });
});

router.post('/interviews', async (req, res) => {
  const {
    candidateId,
    candidateName,
    jobPosition,
    interviewRound,
    interviewDate,
    interviewTime,
    interviewMode,
    interviewerName,
    status,
  } = req.body as Record<string, string | undefined>;

  if (!candidateName || !interviewDate) {
    res.status(400).json({ error: 'Candidate Name and Interview Date are required' });
    return;
  }

  let interviewCode = `INT-${String(Date.now()).slice(-4)}`;
  try {
    const countRes = await pool.query('SELECT COUNT(*)::int AS cnt FROM interviews');
    const nextNum = Number(countRes.rows[0]?.cnt ?? 0) + 1;
    interviewCode = `INT-${String(nextNum).padStart(3, '0')}`;

    await pool.query(
      `INSERT INTO interviews (interview_code, candidate_id, candidate_name, job_position, interview_round, interview_date, interview_time, interview_mode, interviewer_name, status, details)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb)`,
      [
        interviewCode,
        candidateId || '',
        candidateName.trim(),
        jobPosition || '',
        interviewRound || 'Technical Round',
        interviewDate || null,
        interviewTime || '',
        interviewMode || 'Online',
        interviewerName || '',
        status || 'Scheduled',
        JSON.stringify(req.body),
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to schedule interview' });
    return;
  }

  res.status(201).json({
    success: true,
    message: 'Interview scheduled',
    interview: { id: interviewCode, candidateName },
  });
});

router.put('/interviews/:id', async (req, res) => {
  const {
    candidateId,
    candidateName,
    jobPosition,
    interviewRound,
    interviewDate,
    interviewTime,
    interviewMode,
    interviewerName,
    status,
  } = req.body as Record<string, string | undefined>;

  try {
    await pool.query(
      `UPDATE interviews
       SET candidate_id = $1, candidate_name = $2, job_position = $3, interview_round = $4, interview_date = $5, interview_time = $6, interview_mode = $7, interviewer_name = $8, status = $9, details = $10::jsonb
       WHERE interview_code = $11`,
      [
        candidateId || '',
        candidateName || '',
        jobPosition || '',
        interviewRound || 'Technical Round',
        interviewDate || null,
        interviewTime || '',
        interviewMode || 'Online',
        interviewerName || '',
        status || 'Scheduled',
        JSON.stringify(req.body),
        req.params.id,
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to update interview' });
    return;
  }
  res.json({ success: true, message: 'Interview updated', interview: { id: req.params.id } });
});

router.patch('/interviews/:id/status', async (req, res) => {
  const { status } = req.body as { status?: string };
  try {
    await pool.query('UPDATE interviews SET status = $1 WHERE interview_code = $2', [
      status || 'Scheduled',
      req.params.id,
    ]);
  } catch {
    // ignore
  }
  res.json({ success: true, id: req.params.id, status });
});

router.post('/interviews/:id/feedback', async (req, res) => {
  try {
    await pool.query('UPDATE interviews SET feedback = $1::jsonb WHERE interview_code = $2', [
      JSON.stringify(req.body),
      req.params.id,
    ]);
  } catch {
    res.status(500).json({ error: 'Failed to save feedback' });
    return;
  }
  res.json({ success: true, message: 'Interview feedback submitted' });
});

router.delete('/interviews/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM interviews WHERE interview_code = $1', [req.params.id]);
  } catch {
    // ignore
  }
  res.json({ success: true, message: 'Interview deleted', id: req.params.id });
});

router.get('/onboarding', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT onboarding_code AS id, candidate_id, candidate_name, employee_code, department, designation, joining_date, status, details, checklist, created_at
       FROM onboarding_records
       ORDER BY created_at DESC`
    );
    res.json({ records: result.rows });
  } catch {
    res.json({ records: [] });
  }
});

router.get('/onboarding/config', (_req, res) => {
  res.json({
    documentFields: [
      { key: 'offerLetterDoc', label: 'Offer Letter Upload' },
      { key: 'appointmentLetterDoc', label: 'Appointment Letter Upload' },
      { key: 'aadhaarDoc', label: 'Aadhaar Card Upload' },
      { key: 'panDoc', label: 'PAN Card Upload' },
      { key: 'photoDoc', label: 'Passport Size Photo' },
      { key: 'educationDoc', label: 'Educational Certificates' },
      { key: 'experienceDoc', label: 'Experience Letter' },
      { key: 'relievingDoc', label: 'Relieving Letter' },
    ],
  });
});

router.get('/onboarding/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT onboarding_code AS id, candidate_id, candidate_name, employee_code, department, designation, joining_date, status, details, checklist
       FROM onboarding_records
       WHERE onboarding_code = $1
       LIMIT 1`,
      [req.params.id]
    );
    if (result.rows.length > 0) {
      res.json({ record: result.rows[0] });
      return;
    }
  } catch {
    // ignore
  }
  res.status(404).json({ error: 'Onboarding record not found' });
});

router.post('/onboarding', async (req, res) => {
  const {
    candidateId,
    candidateName,
    department,
    designation,
    joiningDate,
    status,
    checklist,
  } = req.body as {
    candidateId?: string;
    candidateName?: string;
    department?: string;
    designation?: string;
    joiningDate?: string;
    status?: string;
    checklist?: Record<string, boolean>;
  };

  if (!candidateName) {
    res.status(400).json({ error: 'Candidate Name is required' });
    return;
  }

  let onbCode = `ONB-${String(Date.now()).slice(-4)}`;
  let empCode = `EMP-${String(Date.now()).slice(-4)}`;
  try {
    const countRes = await pool.query('SELECT COUNT(*)::int AS cnt FROM onboarding_records');
    const nextNum = Number(countRes.rows[0]?.cnt ?? 0) + 1;
    onbCode = `ONB-${String(nextNum).padStart(3, '0')}`;
    empCode = `EMP-${String(nextNum + 100).padStart(3, '0')}`;

    await pool.query(
      `INSERT INTO onboarding_records (onboarding_code, candidate_id, candidate_name, employee_code, department, designation, joining_date, status, details, checklist)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10::jsonb)`,
      [
        onbCode,
        candidateId || '',
        candidateName.trim(),
        empCode,
        department || 'Software Development',
        designation || '',
        joiningDate || null,
        status || 'In Progress',
        JSON.stringify(req.body),
        JSON.stringify(checklist || {}),
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to save onboarding record' });
    return;
  }

  res.status(201).json({
    success: true,
    message: 'Onboarding started',
    record: { id: onbCode, employeeCode: empCode, candidateName },
  });
});

router.put('/onboarding/:id', async (req, res) => {
  const {
    candidateId,
    candidateName,
    employeeId,
    department,
    designation,
    joiningDate,
    status,
    checklist,
  } = req.body as {
    candidateId?: string;
    candidateName?: string;
    employeeId?: string;
    department?: string;
    designation?: string;
    joiningDate?: string;
    status?: string;
    checklist?: Record<string, boolean>;
  };

  try {
    await pool.query(
      `UPDATE onboarding_records
       SET candidate_id = $1, candidate_name = $2, employee_code = $3, department = $4, designation = $5, joining_date = $6, status = $7, details = $8::jsonb, checklist = $9::jsonb
       WHERE onboarding_code = $10`,
      [
        candidateId || '',
        candidateName || '',
        employeeId || '',
        department || '',
        designation || '',
        joiningDate || null,
        status || 'In Progress',
        JSON.stringify(req.body),
        JSON.stringify(checklist || {}),
        req.params.id,
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to update onboarding record' });
    return;
  }
  res.json({ success: true, message: 'Onboarding updated', record: { id: req.params.id } });
});

router.patch('/onboarding/:id/status', async (req, res) => {
  const { status } = req.body as { status?: string };
  try {
    await pool.query('UPDATE onboarding_records SET status = $1 WHERE onboarding_code = $2', [
      status || 'In Progress',
      req.params.id,
    ]);
  } catch {
    // ignore
  }
  res.json({ success: true, id: req.params.id, status });
});

router.delete('/onboarding/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM onboarding_records WHERE onboarding_code = $1', [req.params.id]);
  } catch {
    // ignore
  }
  res.json({ success: true, message: 'Onboarding record deleted', id: req.params.id });
});

export default router;
