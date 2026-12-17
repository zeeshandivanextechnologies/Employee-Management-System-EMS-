import { Router } from 'express';
import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { pool } from '../config/db';

const router = Router();

function hashPassword(pwd: string) {
  return crypto.createHash('sha256').update(String(pwd)).digest('hex');
}

async function ensureDefaultAccount() {
  await pool.query(
    `INSERT INTO account_settings (id, full_name, email, password_hash)
     VALUES (1, 'HR Manager', 'hr@company.com', $1)
     ON CONFLICT (id) DO NOTHING`,
    [hashPassword('password123')]
  );
  await pool.query(
    `UPDATE account_settings SET password_hash = $1 WHERE id = 1 AND (password_hash IS NULL OR password_hash = '')`,
    [hashPassword('password123')]
  );
}

// GET /api/v1/account
router.get('/', async (_req, res) => {
  try {
    await ensureDefaultAccount();
    const result = await pool.query(`SELECT * FROM account_settings WHERE id = 1`);
    const row = result.rows[0];
    res.json({
      success: true,
      data: {
        fullName: row.full_name,
        email: row.email,
        phone: row.phone || '',
        designation: row.designation || 'HR Manager',
        department: row.department || 'Human Resources',
        timezone: row.timezone || 'Asia/Kolkata (IST)',
        workLocation: row.work_location || 'Jaipur HQ',
        avatarUrl: row.avatar_url || '',
        twoFactorEnabled: Boolean(row.two_factor_enabled),
        emailNotifications: Boolean(row.email_notifications),
        slackNotifications: Boolean(row.slack_notifications),
        leaveAlerts: Boolean(row.leave_alerts),
        passwordUpdatedAt: row.password_updated_at,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load account settings' });
  }
});

// PUT /api/v1/account/profile
router.put('/profile', async (req, res) => {
  try {
    await ensureDefaultAccount();
    const { fullName, email, phone, designation, department, timezone, workLocation, avatarUrl } = req.body;
    if (!fullName || !email) {
      return res.status(400).json({ success: false, message: 'Full Name and Email are required' });
    }
    await pool.query(
      `UPDATE account_settings SET
        full_name = $1,
        email = $2,
        phone = $3,
        designation = $4,
        department = $5,
        timezone = $6,
        work_location = $7,
        avatar_url = COALESCE($8, avatar_url),
        updated_at = NOW()
      WHERE id = 1`,
      [
        fullName,
        email,
        phone || '',
        designation || 'HR Manager',
        department || 'Human Resources',
        timezone || 'Asia/Kolkata (IST)',
        workLocation || 'Jaipur HQ',
        avatarUrl !== undefined ? avatarUrl : null,
      ]
    );
    res.json({ success: true, message: 'Profile updated successfully' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update profile' });
  }
});

// PUT /api/v1/account/preferences
router.put('/preferences', async (req, res) => {
  try {
    await ensureDefaultAccount();
    const { twoFactorEnabled, emailNotifications, slackNotifications, leaveAlerts } = req.body;
    await pool.query(
      `UPDATE account_settings SET
        two_factor_enabled = COALESCE($1, two_factor_enabled),
        email_notifications = COALESCE($2, email_notifications),
        slack_notifications = COALESCE($3, slack_notifications),
        leave_alerts = COALESCE($4, leave_alerts),
        updated_at = NOW()
      WHERE id = 1`,
      [
        typeof twoFactorEnabled === 'boolean' ? twoFactorEnabled : null,
        typeof emailNotifications === 'boolean' ? emailNotifications : null,
        typeof slackNotifications === 'boolean' ? slackNotifications : null,
        typeof leaveAlerts === 'boolean' ? leaveAlerts : null,
      ]
    );
    res.json({ success: true, message: 'Preferences updated successfully' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update preferences' });
  }
});

// PUT /api/v1/account/password
router.put('/password', async (req, res) => {
  try {
    await ensureDefaultAccount();
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || String(newPassword).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password (min 6 chars) are required',
      });
    }
    const existing = await pool.query(`SELECT password_hash FROM account_settings WHERE id = 1`);
    const currentHash = existing.rows[0]?.password_hash || hashPassword('password123');
    if (hashPassword(currentPassword) !== currentHash) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }
    await pool.query(
      `UPDATE account_settings SET password_hash = $1, password_updated_at = NOW(), updated_at = NOW() WHERE id = 1`,
      [hashPassword(newPassword)]
    );
    res.json({ success: true, message: 'Password updated successfully' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update password' });
  }
});

// POST /api/v1/account/login
router.post('/login', async (req, res) => {
  try {
    await ensureDefaultAccount();
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }
    const result = await pool.query(`SELECT * FROM account_settings WHERE id = 1`);
    const row = result.rows[0];
    if (
      row.email.toLowerCase() !== String(email).trim().toLowerCase() ||
      hashPassword(password) !== row.password_hash
    ) {
      return res.status(401).json({ success: false, message: 'Invalid work email or password' });
    }
    res.json({
      success: true,
      token: `hr-session-${Date.now()}`,
      user: {
        fullName: row.full_name,
        email: row.email,
        designation: row.designation || 'HR Manager',
        avatarUrl: row.avatar_url || '',
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Login failed' });
  }
});

// In-memory 2FA login challenges (60s expiry, single-use, rate-limited)
const twoFaChallenges = new Map<
  string,
  { employeeCode: string; otp: string; expiresAt: number; attempts: number }
>();

// In-memory Active Sessions & Login History
const activeSessions: Array<{
  id: string;
  employeeCode: string;
  deviceName: string;
  ipAddress: string;
  createdAt: string;
  lastActiveAt: string;
  revokedAt?: string;
}> = [];

const loginHistory: Array<{
  id: string;
  employeeCode: string;
  deviceInfo: string;
  ipAddress: string;
  eventType: string;
  status: 'Success' | 'Failed';
  createdAt: string;
}> = [];

const employeeNotifications: Array<{
  id: string;
  employeeCode: string;
  title: string;
  message: string;
  category: string;
  read: boolean;
  targetScreen?: string;
  createdAt: string;
}> = [];

// POST /api/v1/account/employee-login
router.post('/employee-login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }
    const result = await pool.query(
      `SELECT employee_code, full_name, email, department, designation, profile_data
       FROM employees
       WHERE LOWER(email) = LOWER($1) OR LOWER(employee_code) = LOWER($1)
       LIMIT 1`,
      [String(email).trim()]
    );
    if (!result.rows.length) {
      return res.status(401).json({ success: false, message: 'Invalid work email or password' });
    }
    const emp = result.rows[0];
    const storedHash =
      emp.profile_data?.passwordHash ||
      (emp.profile_data?.systemPassword ? hashPassword(emp.profile_data.systemPassword) : hashPassword('password123'));
    if (hashPassword(password) !== storedHash) {
      loginHistory.unshift({
        id: `lh-${Date.now()}`,
        employeeCode: emp.employee_code,
        deviceInfo: String(req.headers['user-agent'] || 'Unknown Device').slice(0, 60),
        ipAddress: req.ip || '127.0.0.1',
        eventType: 'Login (Wrong Password)',
        status: 'Failed',
        createdAt: new Date().toISOString(),
      });
      return res.status(401).json({ success: false, message: 'Invalid work email or password' });
    }

    const sessionId = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const deviceName = String(req.headers['user-agent'] || 'Mobile / Web App').slice(0, 60);
    const nowIso = new Date().toISOString();
    activeSessions.unshift({
      id: sessionId,
      employeeCode: emp.employee_code,
      deviceName,
      ipAddress: req.ip || '127.0.0.1',
      createdAt: nowIso,
      lastActiveAt: nowIso,
    });
    loginHistory.unshift({
      id: `lh-${Date.now()}`,
      employeeCode: emp.employee_code,
      deviceInfo: deviceName,
      ipAddress: req.ip || '127.0.0.1',
      eventType: 'Successful Login',
      status: 'Success',
      createdAt: nowIso,
    });

    res.json({
      success: true,
      sessionId,
      token: `emp-session-${Date.now()}`,
      user: {
        employeeCode: emp.employee_code,
        fullName: emp.full_name,
        email: emp.email,
        department: emp.department || emp.profile_data?.department || '',
        designation: emp.designation || emp.profile_data?.designation || '',
        avatarUrl: emp.profile_data?.avatarUrl || '',
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Employee login failed' });
  }
});

// GET /api/v1/account/notifications
router.get('/notifications', (req, res) => {
  const employeeCode = String(req.query.employeeCode || '').trim();
  const list = employeeNotifications.filter(
    (n) => !employeeCode || n.employeeCode === employeeCode || n.employeeCode === 'ALL'
  );
  res.json({ success: true, notifications: list });
});

// PATCH /api/v1/account/notifications/:id/read
router.patch('/notifications/:id/read', (req, res) => {
  const item = employeeNotifications.find((n) => n.id === req.params.id);
  if (item) item.read = true;
  res.json({ success: true });
});

// POST /api/v1/account/notifications/read-all
router.post('/notifications/read-all', (req, res) => {
  const employeeCode = String(req.body.employeeCode || '').trim();
  employeeNotifications.forEach((n) => {
    if (!employeeCode || n.employeeCode === employeeCode || n.employeeCode === 'ALL') {
      n.read = true;
    }
  });
  res.json({ success: true });
});

// DELETE /api/v1/account/notifications/:id
router.delete('/notifications/:id', (req, res) => {
  const idx = employeeNotifications.findIndex((n) => n.id === req.params.id);
  if (idx !== -1) employeeNotifications.splice(idx, 1);
  res.json({ success: true });
});

// GET /api/v1/account/sessions
router.get('/sessions', (req, res) => {
  const employeeCode = String(req.query.employeeCode || '').trim();
  const sessions = activeSessions.filter(
    (s) => !s.revokedAt && (!employeeCode || s.employeeCode === employeeCode)
  );
  const history = loginHistory
    .filter((h) => !employeeCode || h.employeeCode === employeeCode)
    .slice(0, 15);
  res.json({ success: true, sessions, history });
});

// DELETE /api/v1/account/sessions/:id
router.delete('/sessions/:id', (req, res) => {
  const s = activeSessions.find((item) => item.id === req.params.id);
  if (s) s.revokedAt = new Date().toISOString();
  res.json({ success: true });
});

// POST /api/v1/account/sessions/logout-others
router.post('/sessions/logout-others', (req, res) => {
  const { employeeCode, currentSessionId } = req.body;
  const nowIso = new Date().toISOString();
  activeSessions.forEach((s) => {
    if (s.employeeCode === employeeCode && s.id !== currentSessionId && !s.revokedAt) {
      s.revokedAt = nowIso;
    }
  });
  res.json({ success: true });
});

// POST /api/v1/account/send-2fa-otp
router.post('/send-2fa-otp', async (req, res) => {
  try {
    const { employeeCode } = req.body;
    if (!employeeCode) {
      return res.status(400).json({ success: false, message: 'employeeCode is required' });
    }
    const result = await pool.query(
      `SELECT employee_code, full_name, email FROM employees WHERE employee_code = $1 LIMIT 1`,
      [employeeCode]
    );
    if (!result.rows.length || !result.rows[0].email) {
      return res.status(404).json({ success: false, message: 'Verified employee email not found' });
    }
    const emp = result.rows[0];
    const challengeId = `2fa-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    twoFaChallenges.set(challengeId, {
      employeeCode: emp.employee_code,
      otp,
      expiresAt: Date.now() + 60_000,
      attempts: 0,
    });

    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: Number(process.env.SMTP_PORT || 587),
        secure: false,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
      await transporter.sendMail({
        from: process.env.SMTP_USER,
        to: emp.email,
        subject: 'Your 2FA Verification OTP - EMS',
        text: `Hello ${emp.full_name || 'Employee'}, your 2FA verification OTP is ${otp}. It expires in 60 seconds.`,
      });
    }

    res.json({ success: true, challengeId, email: emp.email });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to send 2FA OTP' });
  }
});

// POST /api/v1/account/verify-2fa
router.post('/verify-2fa', async (req, res) => {
  try {
    const { challengeId, otp } = req.body;
    if (!challengeId || !otp) {
      return res.status(400).json({ success: false, message: 'challengeId and otp are required' });
    }
    const challenge = twoFaChallenges.get(String(challengeId));
    if (!challenge) {
      return res.status(400).json({ success: false, message: 'Invalid or already used 2FA challenge' });
    }
    if (Date.now() > challenge.expiresAt) {
      twoFaChallenges.delete(String(challengeId));
      return res.status(400).json({ success: false, message: '2FA OTP expired. Please login again.' });
    }
    if (challenge.attempts >= 5) {
      twoFaChallenges.delete(String(challengeId));
      return res.status(429).json({ success: false, message: 'Too many wrong attempts. Please login again.' });
    }
    if (String(otp).trim() !== challenge.otp) {
      challenge.attempts += 1;
      return res.status(401).json({ success: false, message: 'Invalid 2FA OTP' });
    }

    twoFaChallenges.delete(String(challengeId));
    const result = await pool.query(
      `SELECT employee_code, full_name, email, department, designation, profile_data
       FROM employees WHERE employee_code = $1 LIMIT 1`,
      [challenge.employeeCode]
    );
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }
    const emp = result.rows[0];
    res.json({
      success: true,
      token: `emp-session-${Date.now()}`,
      user: {
        employeeCode: emp.employee_code,
        fullName: emp.full_name,
        email: emp.email,
        department: emp.department || emp.profile_data?.department || '',
        designation: emp.designation || emp.profile_data?.designation || '',
        avatarUrl: emp.profile_data?.avatarUrl || '',
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || '2FA verification failed' });
  }
});

// GET /api/v1/account/employee-profile
router.get('/employee-profile', async (req, res) => {
  try {
    const { employeeCode, email } = req.query;
    const result = await pool.query(
      `SELECT employee_code, full_name, email, department, designation,
              TO_CHAR(joining_date, 'YYYY-MM-DD') AS joining_date, status, profile_data
       FROM employees
       WHERE ($1::text IS NOT NULL AND employee_code = $1)
          OR ($2::text IS NOT NULL AND LOWER(email) = LOWER($2))
       LIMIT 1`,
      [employeeCode || null, email || null]
    );
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }
    const emp = result.rows[0];
    res.json({
      success: true,
      user: {
        employeeCode: emp.employee_code,
        fullName: emp.full_name,
        email: emp.email,
        department: emp.department || emp.profile_data?.department || '',
        designation: emp.designation || emp.profile_data?.designation || '',
        joiningDate: emp.joining_date || emp.profile_data?.joiningDate || '',
        status: emp.status || emp.profile_data?.status || 'Active',
        phone: emp.profile_data?.phone || emp.profile_data?.mobile || '',
        avatarUrl: emp.profile_data?.avatarUrl || emp.profile_data?.profilePhoto || '',
        profileData: emp.profile_data || {},
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load employee profile' });
  }
});

// PATCH /api/v1/account/employee-settings
router.patch('/employee-settings', async (req, res) => {
  try {
    const { employeeCode, settings } = req.body;
    if (!employeeCode || !settings || typeof settings !== 'object') {
      return res.status(400).json({ success: false, message: 'employeeCode and settings are required' });
    }
    const existing = await pool.query(
      `SELECT profile_data FROM employees WHERE employee_code = $1 LIMIT 1`,
      [employeeCode]
    );
    if (!existing.rows.length) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }
    const profileData = {
      ...(existing.rows[0].profile_data || {}),
      settings: {
        ...(existing.rows[0].profile_data?.settings || {}),
        ...settings,
      },
    };
    await pool.query(`UPDATE employees SET profile_data = $1 WHERE employee_code = $2`, [
      JSON.stringify(profileData),
      employeeCode,
    ]);
    res.json({ success: true, settings: profileData.settings });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update settings' });
  }
});

// PUT /api/v1/account/employee-profile
router.put('/employee-profile', async (req, res) => {
  try {
    const { employeeCode, fullName, email, phone, avatarUrl, profileData: incomingProfileData } = req.body;
    if (!employeeCode || !fullName || !email) {
      return res.status(400).json({ success: false, message: 'Employee Code, Full Name, and Email are required' });
    }
    const existing = await pool.query(
      `SELECT profile_data FROM employees WHERE employee_code = $1 LIMIT 1`,
      [employeeCode]
    );
    if (!existing.rows.length) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }
    const prevData = existing.rows[0].profile_data || {};
    const profileData = {
      ...prevData,
      ...(incomingProfileData && typeof incomingProfileData === 'object' ? incomingProfileData : {}),
      phone: phone !== undefined ? phone : (prevData.phone || ''),
      mobile: phone !== undefined ? phone : (prevData.mobile || ''),
      avatarUrl: avatarUrl !== undefined ? avatarUrl : (prevData.avatarUrl || prevData.profilePhoto || ''),
      profilePhoto: avatarUrl !== undefined ? avatarUrl : (prevData.profilePhoto || ''),
    };
    await pool.query(
      `UPDATE employees SET full_name = $1, email = $2, profile_data = $3 WHERE employee_code = $4`,
      [fullName, email, JSON.stringify(profileData), employeeCode]
    );
    res.json({
      success: true,
      user: {
        employeeCode,
        fullName,
        email,
        avatarUrl: profileData.avatarUrl,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update employee profile' });
  }
});

// PUT /api/v1/account/employee-password
router.put('/employee-password', async (req, res) => {
  try {
    const { employeeCode, currentPassword, newPassword } = req.body;
    if (!employeeCode || !currentPassword || !newPassword || String(newPassword).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Employee Code, current password, and new password (min 6 chars) are required',
      });
    }
    const existing = await pool.query(
      `SELECT profile_data FROM employees WHERE employee_code = $1 LIMIT 1`,
      [employeeCode]
    );
    if (!existing.rows.length) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }
    const profileData = existing.rows[0].profile_data || {};
    const currentHash = profileData.passwordHash || hashPassword('password123');
    if (hashPassword(currentPassword) !== currentHash) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }
    const updatedData = {
      ...profileData,
      passwordHash: hashPassword(newPassword),
    };
    await pool.query(`UPDATE employees SET profile_data = $1 WHERE employee_code = $2`, [
      JSON.stringify(updatedData),
      employeeCode,
    ]);
    res.json({ success: true, message: 'Password updated successfully' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update password' });
  }
});

// PUT /api/v1/account/employee-preferences
router.put('/employee-preferences', async (req, res) => {
  try {
    const { employeeCode, preferences } = req.body;
    if (!employeeCode) {
      return res.status(400).json({ success: false, message: 'Employee Code is required' });
    }
    const existing = await pool.query(
      `SELECT profile_data FROM employees WHERE employee_code = $1 LIMIT 1`,
      [employeeCode]
    );
    if (!existing.rows.length) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }
    const profileData = existing.rows[0].profile_data || {};
    const updatedData = {
      ...profileData,
      preferences: { ...(profileData.preferences || {}), ...(preferences || {}) },
    };
    await pool.query(`UPDATE employees SET profile_data = $1 WHERE employee_code = $2`, [
      JSON.stringify(updatedData),
      employeeCode,
    ]);
    res.json({ success: true, message: 'Preferences updated successfully' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update preferences' });
  }
});

// GET /api/v1/account/profile-edit-requests
router.get('/profile-edit-requests', async (req, res) => {
  try {
    const { employeeCode } = req.query;
    const result = await pool.query(
      `SELECT id, request_code AS "requestCode", employee_code AS "employeeCode",
              employee_name AS "employeeName", field_name AS "fieldName",
              current_value AS "currentValue", requested_value AS "requestedValue",
              reason, proof_doc AS "proofDoc", hr_remarks AS "hrRemarks",
              status, TO_CHAR(created_at, 'YYYY-MM-DD') AS "createdAt"
       FROM profile_edit_requests
       WHERE ($1::text IS NULL OR employee_code = $1)
       ORDER BY created_at DESC`,
      [employeeCode || null]
    );
    res.json({ success: true, data: result.rows });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load profile edit requests' });
  }
});

// POST /api/v1/account/profile-edit-request
router.post('/profile-edit-request', async (req, res) => {
  try {
    const { employeeCode, employeeName, fieldName, currentValue, requestedValue, reason, proofDoc } = req.body;
    if (!employeeCode || !fieldName || !requestedValue) {
      return res.status(400).json({
        success: false,
        message: 'Employee Code, Field Name, and Requested Value are required',
      });
    }
    const code = `PER-${Date.now().toString().slice(-6)}`;
    const result = await pool.query(
      `INSERT INTO profile_edit_requests (
        request_code, employee_code, employee_name, field_name, current_value, requested_value, reason, proof_doc
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      RETURNING id, request_code AS "requestCode", employee_code AS "employeeCode",
                employee_name AS "employeeName", field_name AS "fieldName",
                current_value AS "currentValue", requested_value AS "requestedValue",
                reason, proof_doc AS "proofDoc", hr_remarks AS "hrRemarks",
                status, TO_CHAR(created_at, 'YYYY-MM-DD') AS "createdAt"`,
      [
        code,
        employeeCode,
        employeeName || employeeCode,
        fieldName,
        currentValue || '',
        requestedValue,
        reason || '',
        proofDoc || '',
      ]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to submit profile edit request' });
  }
});

// PATCH /api/v1/account/profile-edit-requests/:id
router.patch('/profile-edit-requests/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, hrRemarks } = req.body;
    const result = await pool.query(
      `UPDATE profile_edit_requests
       SET status = COALESCE($2, status),
           hr_remarks = COALESCE($3, hr_remarks)
       WHERE id::text = $1 OR request_code = $1
       RETURNING id, request_code AS "requestCode", employee_code AS "employeeCode",
                 field_name AS "fieldName", requested_value AS "requestedValue",
                 status, hr_remarks AS "hrRemarks"`,
      [id, status || null, hrRemarks !== undefined ? hrRemarks : null]
    );
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    const updatedReq = result.rows[0];
    if (status === 'Approved' && updatedReq.employeeCode && updatedReq.requestedValue) {
      const fieldMap: Record<string, string> = {
        'Mobile Number': 'mobile',
        'Alternate Mobile': 'altMobile',
        'Current Address': 'currentAddress',
        'Permanent Address': 'permanentAddress',
        'Bank Account Number': 'accountNumber',
        'IFSC Code': 'ifscCode',
        'Emergency Contact': 'emergencyMobile',
        'PAN / Aadhaar Details': 'panNumber',
        'Skills / Qualification': 'skills',
      };
      const targetKey = fieldMap[updatedReq.fieldName];
      if (targetKey) {
        await pool.query(
          `UPDATE employees
           SET profile_data = jsonb_set(COALESCE(profile_data, '{}'::jsonb), $1, to_jsonb($2::text), true)
           WHERE employee_code = $3`,
          [[targetKey], updatedReq.requestedValue, updatedReq.employeeCode]
        );
      }
    }

    res.json({ success: true, data: updatedReq });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update request' });
  }
});

const otpStore = new Map<string, { otp: string; expiresAt: number }>();

// POST /api/v1/account/employee-forgot-password
router.post('/employee-forgot-password', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ success: false, message: 'Work email is required' });
    }
    const result = await pool.query(
      `SELECT employee_code, full_name, email FROM employees WHERE LOWER(email) = $1 LIMIT 1`,
      [email]
    );
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'No employee found with this email' });
    }
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    otpStore.set(email, { otp, expiresAt: Date.now() + 10 * 60 * 1000 });

    let emailSent = false;
    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT || 587) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
      await transporter.sendMail({
        from: `"EMS Employee Portal" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
        to: email,
        subject: 'Your EMS Password Reset Verification Code',
        text: `Your 6-digit EMS verification code is: ${otp}. It expires in 10 minutes.`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f3f6fa; padding: 32px 16px;">
            <div style="max-width: 480px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden;">
              <div style="background: #0f172a; padding: 24px; text-align: center;">
                <h1 style="margin: 0; color: #ffffff; font-size: 20px; font-weight: 800; letter-spacing: 0.5px;">EMS Employee Portal</h1>
                <p style="margin: 6px 0 0; color: #94a3b8; font-size: 13px;">Password Reset Verification</p>
              </div>
              <div style="padding: 28px 24px; text-align: center;">
                <p style="margin: 0 0 16px; color: #334155; font-size: 14px; line-height: 1.6;">
                  We received a request to reset your password. Use the 6-digit verification code below to continue:
                </p>
                <div style="display: inline-block; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 12px; padding: 14px 28px; margin: 8px 0 20px;">
                  <span style="font-size: 28px; font-weight: 900; letter-spacing: 8px; color: #2563eb;">${otp}</span>
                </div>
                <p style="margin: 0; color: #64748b; font-size: 12px;">
                  This code expires in <strong>10 minutes</strong>. If you didn&apos;t request this, you can safely ignore this email.
                </p>
              </div>
              <div style="background: #f8fafc; padding: 14px 24px; text-align: center; border-top: 1px solid #e2e8f0;">
                <p style="margin: 0; color: #94a3b8; font-size: 11px;">&copy; ${new Date().getFullYear()} EMS Enterprise Workspace</p>
              </div>
            </div>
          </div>
        `,
      });
      emailSent = true;
    }

    res.json({
      success: true,
      message: emailSent ? '6-digit verification code sent to your email' : '6-digit verification code generated',
      emailSent,
      ...(emailSent ? {} : { devOtp: otp }),
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to send OTP' });
  }
});

// POST /api/v1/account/employee-verify-otp
router.post('/employee-verify-otp', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const otp = String(req.body?.otp || '').trim();
    const entry = otpStore.get(email);
    if (!entry || entry.expiresAt < Date.now() || entry.otp !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP code' });
    }
    res.json({ success: true, message: 'OTP verified' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to verify OTP' });
  }
});

// POST /api/v1/account/employee-reset-password
router.post('/employee-reset-password', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const newPassword = String(req.body?.newPassword || '');
    if (!email || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Email and new password (min 6 chars) are required',
      });
    }
    const existing = await pool.query(
      `SELECT profile_data FROM employees WHERE LOWER(email) = $1 LIMIT 1`,
      [email]
    );
    if (!existing.rows.length) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }
    const pd = existing.rows[0].profile_data || {};
    const updatedPd = {
      ...pd,
      passwordHash: hashPassword(newPassword),
      systemPassword: newPassword,
    };
    await pool.query(
      `UPDATE employees SET profile_data = $1::jsonb WHERE LOWER(email) = $2`,
      [JSON.stringify(updatedPd), email]
    );
    otpStore.delete(email);
    res.json({ success: true, message: 'Password reset successfully' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to reset password' });
  }
});

export default router;
