import crypto from 'crypto';
import { Router, Request, Response } from 'express';
import { pool } from '../config/db';

const router = Router();
const query = (text: string, params?: any[]) => pool.query(text, params);

let digitalIdTablesReady = false;

async function ensureDigitalIdTables() {
  if (digitalIdTablesReady) return;
  await query(`
    CREATE TABLE IF NOT EXISTS employee_digital_ids (
      id SERIAL PRIMARY KEY,
      employee_id VARCHAR(64) UNIQUE NOT NULL,
      card_number VARCHAR(64) NOT NULL,
      qr_token VARCHAR(128) NOT NULL,
      card_status VARCHAR(32) DEFAULT 'Active',
      valid_until DATE DEFAULT (CURRENT_DATE + INTERVAL '2 years'),
      blood_group VARCHAR(16),
      location VARCHAR(120) DEFAULT 'Head Office',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await query(`
    CREATE TABLE IF NOT EXISTS employee_id_requests (
      id SERIAL PRIMARY KEY,
      employee_id VARCHAR(64) NOT NULL,
      request_type VARCHAR(64) NOT NULL DEFAULT 'Replacement',
      reason TEXT NOT NULL,
      status VARCHAR(32) DEFAULT 'Pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await query(`
    CREATE TABLE IF NOT EXISTS employee_id_history (
      id SERIAL PRIMARY KEY,
      employee_id VARCHAR(64) NOT NULL,
      action VARCHAR(120) NOT NULL,
      details TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  digitalIdTablesReady = true;
}

router.get('/my-id', async (req: Request, res: Response) => {
  try {
    await ensureDigitalIdTables();
    const employeeId = String(req.query.employeeId || '').trim();
    if (!employeeId) {
      return res.status(400).json({ success: false, message: 'employeeId is required' });
    }

    const existing = await query(`SELECT * FROM employee_digital_ids WHERE employee_id = $1`, [employeeId]);
    if (existing.rows.length === 0) {
      const token = crypto.randomBytes(16).toString('hex');
      const cardNo = `ID-${new Date().getFullYear()}-${employeeId}`;
      await query(
        `INSERT INTO employee_digital_ids (employee_id, card_number, qr_token) VALUES ($1, $2, $3)`,
        [employeeId, cardNo, token]
      );
      await query(
        `INSERT INTO employee_id_history (employee_id, action, details) VALUES ($1, 'Card Issued', $2)`,
        [employeeId, `Digital ID ${cardNo} generated`]
      );
    }

    const [cardRes, empRes, reqRes, histRes] = await Promise.all([
      query(`SELECT * FROM employee_digital_ids WHERE employee_id = $1`, [employeeId]),
      query(
        `SELECT *
         FROM employees
         WHERE employee_code = $1 OR CAST(id AS TEXT) = $1
         LIMIT 1`,
        [employeeId]
      ),
      query(`SELECT * FROM employee_id_requests WHERE employee_id = $1 ORDER BY created_at DESC LIMIT 10`, [employeeId]),
      query(`SELECT * FROM employee_id_history WHERE employee_id = $1 ORDER BY created_at DESC LIMIT 15`, [employeeId]),
    ]);

    res.json({
      success: true,
      data: {
        card: cardRes.rows[0] || null,
        employee: empRes.rows[0] || null,
        requests: reqRes.rows || [],
        history: histRes.rows || [],
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to load digital ID' });
  }
});

router.post('/replacement-request', async (req: Request, res: Response) => {
  try {
    await ensureDigitalIdTables();
    const { employeeId, reason } = req.body || {};
    if (!employeeId || !String(reason || '').trim()) {
      return res.status(400).json({ success: false, message: 'employeeId and reason are required' });
    }
    const result = await query(
      `INSERT INTO employee_id_requests (employee_id, request_type, reason, status)
       VALUES ($1, 'Replacement', $2, 'Pending') RETURNING *`,
      [String(employeeId), String(reason).trim()]
    );
    await query(
      `INSERT INTO employee_id_history (employee_id, action, details)
       VALUES ($1, 'Replacement Requested', $2)`,
      [String(employeeId), String(reason).trim()]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to submit replacement request' });
  }
});

router.get('/verify/:token', async (req: Request, res: Response) => {
  try {
    await ensureDigitalIdTables();
    const token = String(req.params.token || '').trim();
    if (!token) {
      return res.status(400).json({ success: false, valid: false, message: 'QR token is required' });
    }
    const cardRes = await query(`SELECT * FROM employee_digital_ids WHERE qr_token = $1 LIMIT 1`, [token]);
    if (cardRes.rows.length === 0) {
      return res.status(404).json({ success: false, valid: false, message: 'Invalid or unknown Digital ID' });
    }
    const card = cardRes.rows[0];
    const empRes = await query(
      `SELECT employee_code, full_name, department, designation, joining_date, status, profile_data
       FROM employees WHERE employee_code = $1 OR CAST(id AS TEXT) = $1 LIMIT 1`,
      [card.employee_id]
    );
    const emp = empRes.rows[0] || {};
    const isValid = card.card_status === 'Active' && (!card.valid_until || new Date(card.valid_until) >= new Date());
    const payload = {
      cardNumber: card.card_number,
      cardStatus: card.card_status,
      validUntil: card.valid_until,
      employeeCode: emp.employee_code || card.employee_id,
      fullName: emp.full_name || emp.profile_data?.fullName || card.employee_id,
      department: emp.department || '—',
      designation: emp.designation || 'Employee',
      location: emp.profile_data?.branch || card.location || 'Head Office',
    };

    const wantsHtml = req.query.format !== 'json';
    if (wantsHtml) {
      const photo = emp.profile_photo || emp.avatar || emp.profile_data?.profilePhoto || '';
      const initials = String(payload.fullName)
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((s: string) => s[0]?.toUpperCase() || '')
        .join('') || 'EM';
      const joiningDate = emp.joining_date ? String(emp.joining_date).slice(0, 10) : emp.profile_data?.joiningDate || '—';
      const bloodGroup = card.blood_group || emp.profile_data?.bloodGroup || '—';
      const workShift = emp.profile_data?.workShift || 'General';
      const reportingManager = emp.profile_data?.reportingManager || '—';
      const email = emp.profile_data?.email || '—';
      const mobile = emp.profile_data?.mobile || emp.profile_data?.phone || '—';
      const empType = emp.profile_data?.employeeType || 'Full-Time';
      const emergencyContact = card.emergency_contact || emp.profile_data?.emergencyContact || '—';
      const validUntilStr = payload.validUntil ? String(payload.validUntil).slice(0, 10) : '—';
      const badgeBg = isValid ? '#DCFCE7' : '#FEE2E2';
      const badgeColor = isValid ? '#166534' : '#991B1B';
      const badgeText = isValid ? 'VERIFIED ACTIVE ID' : 'INACTIVE / EXPIRED ID';
      res.removeHeader('Content-Security-Policy');
      return res.status(200).send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Digital ID - ${payload.fullName}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    body { min-height: 100vh; background: linear-gradient(135deg, #0F172A 0%, #1E293B 100%); display: flex; align-items: center; justify-content: center; padding: 20px; }
    .card { width: 100%; max-width: 380px; background: #FFFFFF; border-radius: 22px; overflow: hidden; box-shadow: 0 24px 48px rgba(0,0,0,0.35); border: 1.5px solid #CBD5E1; }
    .header { background: linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%); padding: 24px 20px 44px; text-align: center; color: #FFFFFF; position: relative; }
    .org { font-size: 12px; font-weight: 700; letter-spacing: 1.4px; text-transform: uppercase; opacity: 0.85; }
    .badge { display: inline-block; margin-top: 10px; padding: 5px 12px; border-radius: 999px; font-size: 11px; font-weight: 800; letter-spacing: 0.6px; background: ${badgeBg}; color: ${badgeColor}; }
    .avatar-wrap { margin: -36px auto 12px; width: 84px; height: 84px; border-radius: 42px; border: 4px solid #FFFFFF; background: #EEF2FF; display: flex; align-items: center; justify-content: center; overflow: hidden; box-shadow: 0 8px 20px rgba(0,0,0,0.15); position: relative; z-index: 2; }
    .avatar-wrap img { width: 100%; height: 100%; object-fit: cover; }
    .initials { font-size: 28px; font-weight: 800; color: #4F46E5; }
    .body { padding: 0 22px 24px; text-align: center; }
    .name { font-size: 21px; font-weight: 800; color: #0F172A; }
    .role { font-size: 14px; color: #64748B; margin-top: 4px; font-weight: 500; }
    .code { display: inline-block; margin-top: 8px; padding: 4px 10px; border-radius: 8px; background: #F1F5F9; color: #334155; font-size: 12px; font-weight: 700; }
    .grid { margin-top: 20px; border-top: 1px solid #E2E8F0; padding-top: 16px; display: grid; grid-template-columns: 1fr 1fr; gap: 14px; text-align: left; }
    .item-label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color: #94A3B8; font-weight: 700; }
    .item-val { font-size: 13px; color: #1E293B; font-weight: 700; margin-top: 3px; word-break: break-word; }
    .footer { background: #F8FAFC; padding: 12px 20px; text-align: center; font-size: 11px; color: #64748B; border-top: 1px solid #E2E8F0; }
    .actions { padding: 14px 20px 18px; background: #F8FAFC; text-align: center; }
    .pdf-btn { width: 100%; padding: 12px 16px; border: none; border-radius: 12px; background: linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%); color: #FFFFFF; font-size: 14px; font-weight: 700; cursor: pointer; box-shadow: 0 6px 16px rgba(79,70,229,0.28); }
    .pdf-btn:active { transform: scale(0.98); }
    @media print {
      body { background: #FFFFFF !important; padding: 0 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .card { box-shadow: none !important; border: 1px solid #E2E8F0; max-width: 100%; }
      .actions { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div class="org">Employee Digital ID</div>
      <div class="badge">${badgeText}</div>
    </div>
    <div class="avatar-wrap">
      ${photo ? `<img src="${photo}" alt="${payload.fullName}" />` : `<div class="initials">${initials}</div>`}
    </div>
    <div class="body">
      <div class="name">${payload.fullName}</div>
      <div class="role">${payload.designation}</div>
      <div class="code">${payload.employeeCode}</div>
      <div class="grid">
        <div><div class="item-label">Card Number</div><div class="item-val">${payload.cardNumber || '—'}</div></div>
        <div><div class="item-label">Status</div><div class="item-val">${payload.cardStatus || '—'}</div></div>
        <div><div class="item-label">Department</div><div class="item-val">${payload.department}</div></div>
        <div><div class="item-label">Location</div><div class="item-val">${payload.location}</div></div>
        <div><div class="item-label">Employment Type</div><div class="item-val">${empType}</div></div>
        <div><div class="item-label">Work Shift</div><div class="item-val">${workShift}</div></div>
        <div><div class="item-label">Joining Date</div><div class="item-val">${joiningDate}</div></div>
        <div><div class="item-label">Valid Until</div><div class="item-val">${validUntilStr}</div></div>
        <div><div class="item-label">Blood Group</div><div class="item-val">${bloodGroup}</div></div>
        <div><div class="item-label">Reporting Manager</div><div class="item-val">${reportingManager}</div></div>
        <div><div class="item-label">Phone</div><div class="item-val">${mobile}</div></div>
        <div><div class="item-label">Emergency Contact</div><div class="item-val">${emergencyContact}</div></div>
        <div style="grid-column: 1 / -1;"><div class="item-label">Email</div><div class="item-val">${email}</div></div>
      </div>
    </div>
    <div class="footer">Verified via EMS Digital ID System</div>
    <div class="actions">
      <button class="pdf-btn" id="pdfBtn" onclick="downloadPdf()">Download / Save as PDF</button>
    </div>
  </div>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
  <script>
    async function downloadPdf() {
      var btn = document.getElementById('pdfBtn');
      var actions = document.querySelector('.actions');
      var card = document.querySelector('.card');
      if (!window.html2canvas || !window.jspdf) {
        window.print();
        return;
      }
      try {
        btn.disabled = true;
        btn.textContent = 'Generating PDF...';
        actions.style.display = 'none';
        var canvas = await window.html2canvas(card, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
        var imgData = canvas.toDataURL('image/png');
        var pdf = new window.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
        var pageWidth = pdf.internal.pageSize.getWidth();
        var imgWidth = Math.min(120, pageWidth - 20);
        var imgHeight = (canvas.height * imgWidth) / canvas.width;
        var x = (pageWidth - imgWidth) / 2;
        pdf.addImage(imgData, 'PNG', x, 15, imgWidth, imgHeight);
        pdf.save('${payload.employeeCode}_Digital_ID.pdf');
        try {
          var blobUrl = pdf.output('bloburl');
          if (blobUrl) window.open(blobUrl, '_blank');
        } catch (_) {}
      } catch (e) {
        window.print();
      } finally {
        actions.style.display = 'block';
        btn.disabled = false;
        btn.textContent = 'Download / Save as PDF';
      }
    }
  </script>
</body>
</html>`);
    }

    res.json({
      success: true,
      valid: isValid,
      data: payload,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, valid: false, message: err?.message || 'Verification failed' });
  }
});

router.get('/print/:employeeId', async (req: Request, res: Response) => {
  try {
    await ensureDigitalIdTables();
    const employeeId = String(req.params.employeeId || '').trim();
    const [cardRes, empRes] = await Promise.all([
      query(`SELECT * FROM employee_digital_ids WHERE employee_id = $1 LIMIT 1`, [employeeId]),
      query(`SELECT * FROM employees WHERE employee_code = $1 OR CAST(id AS TEXT) = $1 LIMIT 1`, [employeeId]),
    ]);
    const card = cardRes.rows[0] || {};
    const emp = empRes.rows[0] || {};
    const p = emp.profile_data || {};
    const fullName = emp.full_name || p.fullName || employeeId;
    const designation = emp.designation || 'Employee';
    const empCode = emp.employee_code || employeeId;
    const empType = emp.employment_type || p.employeeType || 'Full-Time';
    const department = emp.department || '—';
    const joiningDate = emp.joining_date ? String(emp.joining_date).slice(0, 10) : p.joiningDate || '—';
    const location = emp.work_location || p.branch || card.location || 'Head Office';
    const bloodGroup = card.blood_group || p.bloodGroup || '—';
    const manager = emp.reporting_manager || p.reportingManager || '—';
    const dob = emp.dob || p.dob || '—';
    const gender = emp.gender || p.gender || '—';
    const mobile = emp.mobile || emp.phone || p.mobile || '—';
    const email = emp.email || p.email || '—';
    const workShift = p.workShift || 'General';
    const empStatus = emp.status || p.status || 'Active';
    const validUntil = card.valid_until ? String(card.valid_until).slice(0, 10) : '—';
    const photo = emp.profile_photo || emp.avatar || p.profilePhoto || '';
    const initials = String(fullName).split(' ').filter(Boolean).slice(0, 2).map((s: string) => s[0]?.toUpperCase() || '').join('') || 'EM';
    const verifyUrl = `${req.protocol}://${req.get('host')}/api/v1/digital-id/verify/${card.qr_token || ''}`;
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(verifyUrl)}`;
    let qrSrc = qrUrl;
    try {
      const qrResp = await fetch(qrUrl);
      if (qrResp.ok) {
        const buf = Buffer.from(await qrResp.arrayBuffer());
        qrSrc = `data:image/png;base64,${buf.toString('base64')}`;
      }
    } catch {
      // fallback to URL
    }

    const bodyAttr = req.query.noPrint === '1' ? '' : ' onload="window.print()"';
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Digital ID - ${fullName}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; font-family: 'Poppins', sans-serif; }
    body { font-family: 'Poppins', sans-serif; background: #f1f5f9; display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-start; gap: 24px; min-height: 100vh; margin: 0; padding: 28px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .card { width: 310px; height: 410px; display: flex; flex-direction: column; background: #fff; border-radius: 18px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 12px 30px rgba(15,23,42,0.10); padding-bottom: 12px; page-break-inside: avoid; }
    .banner { background: #0f172a; padding: 10px 14px 38px; color: #fff; }
    .back-banner { background: #0f172a; padding: 10px 14px 12px; color: #fff; }
    .slot { width: 40px; height: 5px; border-radius: 3px; background: rgba(255,255,255,0.24); margin: 0 auto 8px; }
    .btop { display: flex; justify-content: space-between; align-items: center; font-size: 10px; font-weight: 800; letter-spacing: 0.7px; color: #fff; }
    .status { display: inline-flex; align-items: center; gap: 4px; background: rgba(16,185,129,0.2); color: #6ee7b7; padding: 3px 8px; border-radius: 999px; font-size: 10px; font-weight: 700; }
    .dot { width: 6px; height: 6px; border-radius: 3px; background: #34d399; }
    .avatar-wrap { display: flex; justify-content: center; margin-top: -36px; }
    .avatar { width: 74px; height: 74px; border-radius: 37px; background: #2563eb; border: 3px solid #fff; display: flex; align-items: center; justify-content: center; color: #fff; font-size: 24px; font-weight: 800; overflow: hidden; box-shadow: 0 4px 10px rgba(0,0,0,0.15); }
    .avatar img { width: 100%; height: 100%; object-fit: cover; }
    .center { text-align: center; padding: 8px 16px 10px; }
    .name { font-size: 20px; font-weight: 800; color: #0f172a; margin: 0; }
    .role { font-size: 13px; color: #64748b; font-weight: 600; margin: 2px 0 8px; }
    .pill { display: inline-block; background: #eff6ff; color: #2563eb; padding: 4px 12px; border-radius: 999px; font-size: 11px; font-weight: 700; }
    .grid { margin: 4px 18px 12px; }
    .cell { display: flex; justify-content: space-between; align-items: center; padding: 5px 0; border-bottom: 1px solid #f1f5f9; gap: 10px; }
    .cell:last-child { border-bottom: none; }
    .lbl { font-size: 11px; font-weight: 600; color: #64748b; }
    .val { font-size: 11px; font-weight: 700; color: #0f172a; text-align: right; }
    .qr { display: flex; align-items: center; gap: 10px; margin: 0 14px 8px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 7px 9px; }
    .qr img { width: 58px; height: 58px; border-radius: 6px; border: 1px solid #e2e8f0; background: #fff; padding: 2px; }
    .qrb { font-size: 10px; font-weight: 800; color: #10b981; letter-spacing: 0.5px; }
    .qrd { font-size: 11px; color: #64748b; margin: 3px 0; }
    .qrid { font-size: 11px; font-weight: 700; color: #0f172a; font-family: monospace; }
    .terms { margin: 0 16px 8px; background: #fffbeb; border: 1px solid #fde68a; border-radius: 10px; padding: 8px 12px; }
    .terms-t { font-size: 10px; font-weight: 800; color: #b45309; letter-spacing: 0.5px; margin-bottom: 4px; }
    .terms-p { font-size: 11px; color: #78350f; line-height: 1.45; margin: 2px 0; }
    .sign { display: flex; justify-content: space-between; margin: auto 16px 0; padding-top: 8px; border-top: 1px solid #e2e8f0; }
    .foot { text-align: center; font-size: 10px; color: #64748b; padding: 0 16px; margin-top: auto; }
    @media print { body { background: #fff; padding: 12px; } .card { box-shadow: none; } }
  </style>
</head>
<body${bodyAttr}>
  <div class="card">
    <div class="banner">
      <div class="slot"></div>
      <div class="btop"><span>OFFICIAL EMPLOYEE ID</span><span class="status"><span class="dot"></span>${card.card_status || 'Active'}</span></div>
    </div>
    <div class="avatar-wrap"><div class="avatar">${photo ? `<img src="${photo}" />` : initials}</div></div>
    <div class="center">
      <h2 class="name">${fullName}</h2>
      <div class="role">${designation}</div>
      <span class="pill">${empCode} • ${empType}</span>
    </div>
    <div class="grid">
      <div class="cell"><div class="lbl">Department</div><div class="val">${department}</div></div>
      <div class="cell"><div class="lbl">Joining Date</div><div class="val">${joiningDate}</div></div>
      <div class="cell"><div class="lbl">Location</div><div class="val">${location}</div></div>
      <div class="cell"><div class="lbl">Blood Group</div><div class="val">${bloodGroup}</div></div>
      <div class="cell"><div class="lbl">Mobile Number</div><div class="val">${mobile}</div></div>
      <div class="cell"><div class="lbl">Valid Until</div><div class="val">${validUntil}</div></div>
    </div>
    <div class="foot">This digital card is company property • Official EMS ID</div>
  </div>

  <div class="card">
    <div class="back-banner">
      <div class="slot"></div>
      <div class="btop"><span>EMERGENCY & CARD INFO</span><span>${card.card_number || empCode}</span></div>
    </div>
    <div class="grid">
      <div class="cell"><div class="lbl">Date of Birth</div><div class="val">${dob}</div></div>
      <div class="cell"><div class="lbl">Gender</div><div class="val">${gender}</div></div>
      <div class="cell"><div class="lbl">Email Address</div><div class="val">${email}</div></div>
      <div class="cell"><div class="lbl">Reporting Manager</div><div class="val">${manager}</div></div>
      <div class="cell"><div class="lbl">Work Shift</div><div class="val">${workShift}</div></div>
      <div class="cell"><div class="lbl">Employee Status</div><div class="val">${empStatus}</div></div>
    </div>
    <div class="qr">
      <img src="${qrSrc}" />
      <div>
        <div class="qrb">VERIFIED DIGITAL PASS</div>
        <div class="qrd">Scan at reception or security gates for instant verification.</div>
        <div class="qrid">${card.card_number || empCode}</div>
      </div>
    </div>
    
    <div class="sign">
      <div><div class="lbl">ISSUED BY</div><div class="val" style="text-align:left">HR & Administration</div></div>
      <div><div class="lbl" style="text-align:right">AUTHORIZED</div><div class="val" style="color:#2563eb">EMS Digital Sign</div></div>
    </div>
  </div>
</body>
</html>`);
  } catch (err: any) {
    res.status(500).send('Failed to generate printable ID');
  }
});

export default router;
