import { Router } from 'express';
import { pool } from '../config/db';

const router = Router();

let initialized = false;
async function ensureTables() {
  if (initialized) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS announcements (
      id SERIAL PRIMARY KEY,
      notice_code VARCHAR(50) UNIQUE NOT NULL,
      title VARCHAR(255) NOT NULL,
      category VARCHAR(100) NOT NULL,
      priority VARCHAR(40) DEFAULT 'Normal',
      target_audience VARCHAR(100) DEFAULT 'All Employees',
      department VARCHAR(120) DEFAULT '',
      publish_date VARCHAR(30),
      expiry_date VARCHAR(30),
      is_pinned BOOLEAN DEFAULT false,
      status VARCHAR(40) DEFAULT 'Published',
      details JSONB DEFAULT '{}'::jsonb,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    ALTER TABLE announcements ADD COLUMN IF NOT EXISTS created_by VARCHAR(150) DEFAULT 'Super Admin';
    ALTER TABLE announcements ADD COLUMN IF NOT EXISTS branch VARCHAR(150) DEFAULT '';
    ALTER TABLE announcements ADD COLUMN IF NOT EXISTS attachment TEXT DEFAULT '';
    ALTER TABLE announcements ADD COLUMN IF NOT EXISTS allow_comments BOOLEAN DEFAULT false;
    ALTER TABLE announcements ADD COLUMN IF NOT EXISTS target_departments JSONB DEFAULT '[]'::jsonb;
    ALTER TABLE announcements ADD COLUMN IF NOT EXISTS target_employees JSONB DEFAULT '[]'::jsonb;
    ALTER TABLE announcements ADD COLUMN IF NOT EXISTS scheduled_at TIMESTAMP NULL;
    CREATE TABLE IF NOT EXISTS announcement_reads (
      id SERIAL PRIMARY KEY,
      announcement_id INTEGER NOT NULL,
      employee_code VARCHAR(80) NOT NULL,
      employee_name VARCHAR(150) DEFAULT '',
      department VARCHAR(120) DEFAULT '',
      read_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(announcement_id, employee_code)
    );
  `);
  initialized = true;
}

function formatDate(d: any) {
  if (!d) return '';
  if (typeof d === 'string') return d.slice(0, 10);
  return new Date(d).toISOString().slice(0, 10);
}

function normalizeStatus(row: any) {
  const status = row.status || 'Draft';
  const expiry = row.expiry_date ? new Date(row.expiry_date) : null;
  if (expiry && !isNaN(expiry.getTime())) {
    const end = new Date(expiry);
    end.setHours(23, 59, 59, 999);
    if (end.getTime() < Date.now() && (status === 'Published' || status === 'Scheduled')) return 'Expired';
  }
  if (status === 'Scheduled') {
    const pub = row.publish_date ? new Date(row.publish_date) : null;
    if (pub && !isNaN(pub.getTime()) && pub.getTime() <= Date.now()) return 'Published';
  }
  return status;
}

function mapAnnouncement(row: any) {
  const effectiveStatus = normalizeStatus(row);
  return {
    id: row.id,
    noticeCode: row.notice_code,
    title: row.title,
    category: row.category,
    priority: row.priority,
    targetAudience: row.target_audience,
    department: row.department || '',
    publishDate: formatDate(row.publish_date),
    expiryDate: formatDate(row.expiry_date),
    isPinned: Boolean(row.is_pinned),
    status: effectiveStatus,
    createdBy: row.created_by || 'Super Admin',
    branch: row.branch || '',
    attachment: row.attachment || '',
    allowComments: Boolean(row.allow_comments),
    targetDepartments: Array.isArray(row.target_departments) ? row.target_departments : [],
    targetEmployees: Array.isArray(row.target_employees) ? row.target_employees : [],
    details: row.details || {},
    createdAt: row.created_at,
  };
}

async function autoExpire() {
  await pool.query(`
    UPDATE announcements SET status='Expired'
    WHERE status IN ('Published','Scheduled')
      AND expiry_date IS NOT NULL AND expiry_date <> ''
      AND expiry_date::timestamp < NOW() - INTERVAL '1 day'
  `).catch(() => {});
  await pool.query(`
    UPDATE announcements SET status='Published'
    WHERE status='Scheduled'
      AND publish_date IS NOT NULL AND publish_date <> ''
      AND publish_date::timestamp <= NOW()
  `).catch(() => {});
}

router.get('/summary', async (_req, res) => {
  try {
    await ensureTables();
    await autoExpire();
    const r = await pool.query(`SELECT status FROM announcements`);
    const rows = r.rows.map((x: any) => ({ status: normalizeStatus(x) }));
    const total = rows.length;
    const published = rows.filter((x: any) => x.status === 'Published').length;
    const draft = rows.filter((x: any) => x.status === 'Draft').length;
    const scheduled = rows.filter((x: any) => x.status === 'Scheduled').length;
    const expired = rows.filter((x: any) => x.status === 'Expired').length;
    res.json({ success: true, data: { total, published, draft, scheduled, expired } });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message || 'Failed to load summary' }); }
});

router.get('/reports/overview', async (_req, res) => {
  try {
    await ensureTables();
    await autoExpire();
    const a = (await pool.query(`SELECT * FROM announcements ORDER BY created_at DESC`)).rows;
    const reads = (await pool.query(`SELECT announcement_id, employee_code, employee_name, department, read_at FROM announcement_reads`)).rows;
    const emps = (await pool.query(`SELECT employee_code, full_name, department, status FROM employees WHERE status='Active'`).catch(() => ({ rows: [] } as any))).rows;
    const totalActive = emps.length;
    const byMonth: Record<string, number> = {};
    const byDept: Record<string, { total: number; reads: number }> = {};
    const announcements = a.map((row: any) => {
      const m = mapAnnouncement(row);
      const rds = reads.filter((r: any) => Number(r.announcement_id) === Number(row.id));
      const month = (m.publishDate || '').slice(0, 7) || 'Unknown';
      byMonth[month] = (byMonth[month] || 0) + 1;
      const targetCount = m.targetAudience === 'All Employees' ? totalActive : (m.targetAudience === 'Selected Departments' ? (m.targetDepartments?.length ? totalActive : 0) : (m.targetEmployees?.length || 0));
      const viewed = rds.length;
      const unread = Math.max(0, (targetCount || 0) - viewed);
      const pct = targetCount ? Math.round((viewed / targetCount) * 100) : 0;
      return { ...m, viewedCount: viewed, unreadCount: unread, readPercentage: pct, targetCount };
    });
    emps.forEach((e: any) => { const d = e.department || 'Unassigned'; if (!byDept[d]) byDept[d] = { total: 0, reads: 0 }; byDept[d].total += 1; });
    reads.forEach((r: any) => { const d = r.department || 'Unassigned'; if (!byDept[d]) byDept[d] = { total: 0, reads: 0 }; byDept[d].reads += 1; });
    res.json({ success: true, data: { total: a.length, byMonth, byDept, announcements, totalActiveEmployees: totalActive } });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message || 'Failed to load report' }); }
});

router.get('/', async (_req, res) => {
  try {
    await ensureTables();
    await autoExpire();
    const result = await pool.query(`SELECT * FROM announcements ORDER BY is_pinned DESC, publish_date DESC, created_at DESC`);
    res.json({ success: true, data: result.rows.map(mapAnnouncement) });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message || 'Failed to load announcements' }); }
});

router.get('/:id/reads', async (req, res) => {
  try {
    await ensureTables();
    const { id } = req.params;
    const ann = (await pool.query(`SELECT * FROM announcements WHERE id::text=$1 OR notice_code=$1 LIMIT 1`, [id])).rows[0];
    if (!ann) return res.status(404).json({ success: false, message: 'Announcement not found' });
    const mapped = mapAnnouncement(ann);
    const reads = (await pool.query(`SELECT * FROM announcement_reads WHERE announcement_id=$1 ORDER BY read_at DESC`, [ann.id])).rows;
    const emps = (await pool.query(`SELECT employee_code, full_name, department, designation, status FROM employees WHERE status='Active'`).catch(() => ({ rows: [] } as any))).rows;
    let target = emps;
    if (mapped.targetAudience === 'Selected Departments') {
      const ds = (mapped.targetDepartments || []).map((x: any) => String(x).toLowerCase());
      target = emps.filter((e: any) => ds.includes(String(e.department || '').toLowerCase()));
    } else if (mapped.targetAudience === 'Selected Employees') {
      const ids = new Set((mapped.targetEmployees || []).map((x: any) => String(x)));
      target = emps.filter((e: any) => ids.has(String(e.employee_code)));
    } else if (mapped.targetAudience === 'Managers') {
      target = emps.filter((e: any) => /manager|lead|head/i.test(String(e.designation || '')));
    } else if (mapped.targetAudience === 'HR') {
      target = emps.filter((e: any) => /hr|human/i.test(String(e.department || '')));
    }
    const readSet = new Set(reads.map((r: any) => String(r.employee_code)));
    const rows = target.map((e: any) => ({ employeeCode: e.employee_code, name: e.full_name, department: e.department, status: readSet.has(String(e.employee_code)) ? 'Read' : 'Unread', readAt: reads.find((r: any) => String(r.employee_code) === String(e.employee_code))?.read_at || null }));
    const viewed = rows.filter((r: any) => r.status === 'Read').length;
    const total = rows.length;
    res.json({ success: true, data: { announcement: mapped, totalTarget: total, viewedCount: viewed, unreadCount: Math.max(0, total - viewed), readPercentage: total ? Math.round((viewed / total) * 100) : 0, rows } });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message || 'Failed to load reads' }); }
});

router.post('/:id/read', async (req, res) => {
  try {
    await ensureTables();
    const { id } = req.params;
    const ann = (await pool.query(`SELECT id FROM announcements WHERE id::text=$1 OR notice_code=$1 LIMIT 1`, [id])).rows[0];
    if (!ann) return res.status(404).json({ success: false, message: 'Announcement not found' });
    const { employeeCode, employeeName, department } = req.body || {};
    if (!employeeCode) return res.status(400).json({ success: false, message: 'employeeCode required' });
    await pool.query(`INSERT INTO announcement_reads (announcement_id, employee_code, employee_name, department) VALUES ($1,$2,$3,$4)
      ON CONFLICT (announcement_id, employee_code) DO UPDATE SET read_at = CURRENT_TIMESTAMP, employee_name=EXCLUDED.employee_name, department=EXCLUDED.department`, [ann.id, employeeCode, employeeName || '', department || '']);
    res.json({ success: true });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message || 'Failed to mark read' }); }
});

router.get('/:id', async (req, res) => {
  try {
    await ensureTables();
    const { id } = req.params;
    const result = await pool.query(`SELECT * FROM announcements WHERE id::text = $1 OR notice_code = $1 LIMIT 1`, [id]);
    if (!result.rows.length) return res.status(404).json({ success: false, message: 'Announcement not found' });
    res.json({ success: true, data: mapAnnouncement(result.rows[0]) });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message || 'Failed to load announcement' }); }
});

router.post('/', async (req, res) => {
  try {
    await ensureTables();
    const { noticeCode, title, category, priority, targetAudience, department, publishDate, expiryDate, isPinned, status, details, createdBy, branch, attachment, allowComments, targetDepartments, targetEmployees } = req.body;
    if (!title || !category) return res.status(400).json({ success: false, message: 'Title and Category are required' });
    const code = noticeCode || `NTC-${Date.now().toString().slice(-6)}`;
    const pub = publishDate || new Date().toISOString().slice(0, 10);
    let finalStatus = status || 'Published';
    if (finalStatus === 'Published' && pub && new Date(pub).getTime() > Date.now()) finalStatus = 'Scheduled';
    const result = await pool.query(
      `INSERT INTO announcements (notice_code, title, category, priority, target_audience, department, publish_date, expiry_date, is_pinned, status, details, created_by, branch, attachment, allow_comments, target_departments, target_employees)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17) RETURNING *`,
      [code, title, category, priority || 'Normal', targetAudience || 'All Employees', department || null, pub, expiryDate || null, Boolean(isPinned), finalStatus, JSON.stringify(details || {}), createdBy || 'Super Admin', branch || '', attachment || '', Boolean(allowComments), JSON.stringify(targetDepartments || []), JSON.stringify(targetEmployees || [])]
    );
    res.status(201).json({ success: true, data: mapAnnouncement(result.rows[0]) });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message || 'Failed to create announcement' }); }
});

router.put('/:id', async (req, res) => {
  try {
    await ensureTables();
    const { id } = req.params;
    const { title, category, priority, targetAudience, department, publishDate, expiryDate, isPinned, status, details, createdBy, branch, attachment, allowComments, targetDepartments, targetEmployees } = req.body;
    const result = await pool.query(
      `UPDATE announcements SET
        title=COALESCE($2,title), category=COALESCE($3,category), priority=COALESCE($4,priority), target_audience=COALESCE($5,target_audience),
        department=$6, publish_date=COALESCE($7,publish_date), expiry_date=$8, is_pinned=COALESCE($9,is_pinned), status=COALESCE($10,status),
        details=COALESCE($11,details), created_by=COALESCE($12,created_by), branch=COALESCE($13,branch), attachment=COALESCE($14,attachment),
        allow_comments=COALESCE($15,allow_comments), target_departments=COALESCE($16,target_departments), target_employees=COALESCE($17,target_employees)
      WHERE id::text=$1 OR notice_code=$1 RETURNING *`,
      [id, title, category, priority, targetAudience, department || null, publishDate || null, expiryDate || null, typeof isPinned === 'boolean' ? isPinned : null, status, details ? JSON.stringify(details) : null, createdBy, branch, attachment, typeof allowComments === 'boolean' ? allowComments : null, targetDepartments ? JSON.stringify(targetDepartments) : null, targetEmployees ? JSON.stringify(targetEmployees) : null]
    );
    if (!result.rows.length) return res.status(404).json({ success: false, message: 'Announcement not found' });
    res.json({ success: true, data: mapAnnouncement(result.rows[0]) });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message || 'Failed to update announcement' }); }
});

router.patch('/:id/status', async (req, res) => {
  try {
    await ensureTables();
    const { id } = req.params;
    const { status } = req.body;
    const result = await pool.query(`UPDATE announcements SET status = $2 WHERE id::text = $1 OR notice_code = $1 RETURNING *`, [id, status]);
    if (!result.rows.length) return res.status(404).json({ success: false, message: 'Announcement not found' });
    res.json({ success: true, data: mapAnnouncement(result.rows[0]) });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message || 'Failed to update status' }); }
});

router.delete('/:id', async (req, res) => {
  try {
    await ensureTables();
    const { id } = req.params;
    const result = await pool.query(`DELETE FROM announcements WHERE id::text = $1 OR notice_code = $1 RETURNING id`, [id]);
    if (!result.rows.length) return res.status(404).json({ success: false, message: 'Announcement not found' });
    await pool.query(`DELETE FROM announcement_reads WHERE announcement_id=$1`, [result.rows[0].id]).catch(() => {});
    res.json({ success: true, message: 'Announcement deleted' });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message || 'Failed to delete announcement' }); }
});

export default router;
