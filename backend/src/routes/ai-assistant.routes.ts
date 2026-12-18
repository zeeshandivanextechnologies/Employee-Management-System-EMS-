import { Router, Request, Response } from 'express';
import { pool } from '../config/db';

const router = Router();
const query = (text: string, params?: any[]) => pool.query(text, params);

let aiTablesReady = false;

async function ensureAiTables() {
  if (aiTablesReady) return;
  await query(`
    CREATE TABLE IF NOT EXISTS ai_conversations (
      id SERIAL PRIMARY KEY,
      employee_id VARCHAR(64) NOT NULL,
      title VARCHAR(200) NOT NULL DEFAULT 'New Chat',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await query(`
    CREATE TABLE IF NOT EXISTS ai_messages (
      id SERIAL PRIMARY KEY,
      conversation_id INTEGER NOT NULL REFERENCES ai_conversations(id) ON DELETE CASCADE,
      employee_id VARCHAR(64) NOT NULL,
      role VARCHAR(16) NOT NULL,
      content TEXT NOT NULL,
      intent VARCHAR(64),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await query(`
    CREATE TABLE IF NOT EXISTS ai_chat_feedback (
      id SERIAL PRIMARY KEY,
      message_id INTEGER NOT NULL REFERENCES ai_messages(id) ON DELETE CASCADE,
      employee_id VARCHAR(64) NOT NULL,
      rating VARCHAR(24) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(message_id, employee_id)
    );
  `);
  aiTablesReady = true;
}

async function generateAuthorizedReply(employeeId: string, text: string): Promise<{ intent: string; reply: string }> {
  const q = text.toLowerCase();

  // 1. Attendance
  if (q.includes('attendance') || q.includes('check in') || q.includes('check-in') || q.includes('absent') || q.includes('late')) {
    try {
      const res = await query(
        `SELECT attendance_date, attendance_type, check_in, check_out, total_hours
         FROM attendance WHERE employee_id = $1 ORDER BY attendance_date DESC LIMIT 5`,
        [employeeId]
      );
      if (res.rows.length === 0) {
        return { intent: 'attendance', reply: 'No attendance records found for your account yet.' };
      }
      const latest = res.rows[0];
      const lines = res.rows.map(
        (r: any) => `• ${String(r.attendance_date || '').slice(0, 10)}: ${r.attendance_type || 'Present'} (In: ${r.check_in || '—'}, Out: ${r.check_out || '—'})`
      );
      return {
        intent: 'attendance',
        reply: `Here is your recent attendance (latest: ${String(latest.attendance_date || '').slice(0, 10)}):\n${lines.join('\n')}`,
      };
    } catch {
      return { intent: 'attendance', reply: 'Unable to fetch attendance records right now.' };
    }
  }

  // 2. Leave
  if (q.includes('leave') || q.includes('holiday')) {
    try {
      const [leavesRes, holRes] = await Promise.all([
        query(`SELECT leave_type, from_date, to_date, status FROM leaves WHERE employee_id = $1 ORDER BY created_at DESC LIMIT 5`, [employeeId]),
        query(`SELECT holiday_name, holiday_date FROM holidays WHERE holiday_date >= CURRENT_DATE ORDER BY holiday_date ASC LIMIT 3`),
      ]);
      const leaveLines = leavesRes.rows.length
        ? leavesRes.rows.map((l: any) => `• ${l.leave_type}: ${String(l.from_date || '').slice(0, 10)} → ${String(l.to_date || '').slice(0, 10)} (${l.status})`).join('\n')
        : '• No recent leave requests.';
      const holLines = holRes.rows.length
        ? holRes.rows.map((h: any) => `• ${h.holiday_name} (${String(h.holiday_date || '').slice(0, 10)})`).join('\n')
        : '• No upcoming holidays.';
      return {
        intent: 'leave',
        reply: `Your recent leaves:\n${leaveLines}\n\nUpcoming holidays:\n${holLines}\n\nTo apply for leave, open My Attendance → Apply Leave.`,
      };
    } catch {
      return { intent: 'leave', reply: 'You can check your leave balance and apply for leave from the Leave section.' };
    }
  }

  // 3. Tasks & Projects
  if (q.includes('task') || q.includes('project') || q.includes('deadline')) {
    try {
      const res = await query(
        `SELECT title, status, priority, due_date FROM tasks WHERE assigned_to = $1 OR employee_id = $1 ORDER BY due_date ASC NULLS LAST LIMIT 5`,
        [employeeId]
      );
      if (res.rows.length === 0) {
        return { intent: 'tasks', reply: 'You have no assigned tasks right now.' };
      }
      const lines = res.rows.map(
        (t: any) => `• ${t.title} [${t.status || 'Pending'}]${t.due_date ? ` • Due: ${String(t.due_date).slice(0, 10)}` : ''}`
      );
      return { intent: 'tasks', reply: `Here are your tasks:\n${lines.join('\n')}` };
    } catch {
      return { intent: 'tasks', reply: 'Open My Tasks from the Work tab to view all your assigned tasks and deadlines.' };
    }
  }

  // 4. Meetings
  if (q.includes('meeting') || q.includes('schedule')) {
    try {
      const res = await query(
        `SELECT title, meeting_date, start_time, location FROM meetings WHERE meeting_date >= CURRENT_DATE ORDER BY meeting_date ASC LIMIT 5`
      );
      if (res.rows.length === 0) {
        return { intent: 'meetings', reply: 'No upcoming meetings scheduled.' };
      }
      const lines = res.rows.map(
        (m: any) => `• ${m.title} — ${String(m.meeting_date || '').slice(0, 10)} ${m.start_time || ''}`
      );
      return { intent: 'meetings', reply: `Upcoming meetings:\n${lines.join('\n')}` };
    } catch {
      return { intent: 'meetings', reply: 'You can view all scheduled meetings in the Meetings section.' };
    }
  }

  // 5. Payroll / Salary
  if (q.includes('salary') || q.includes('payroll') || q.includes('payslip') || q.includes('reimbursement')) {
    return {
      intent: 'payroll',
      reply: 'Your salary structure, monthly payslips, and tax deductions are available in My Salary & Payroll. For reimbursement claims, check My Digital Wallet.',
    };
  }

  // 6. Policies / Documents / Training / Performance
  if (q.includes('policy') || q.includes('policies') || q.includes('handbook')) {
    return {
      intent: 'policy',
      reply: 'Approved company policies (WFH, Leave, Attendance, IT Security, Code of Conduct) are available in My Policies & Company Handbook.',
    };
  }
  if (q.includes('document') || q.includes('offer') || q.includes('appointment')) {
    return {
      intent: 'documents',
      reply: 'You can view and upload your verified documents (Aadhaar, PAN, Offer Letter, Appointment Letter) in My Documents.',
    };
  }
  if (q.includes('training') || q.includes('course')) {
    return {
      intent: 'training',
      reply: 'Your assigned courses, assessments, and certificates are available in My Training & Development.',
    };
  }
  if (q.includes('performance') || q.includes('kpi') || q.includes('appraisal')) {
    return {
      intent: 'performance',
      reply: 'You can track your goals, KPIs, and self-assessment in My Performance & Appraisal.',
    };
  }

  // Default HR Assistant
  const empRes = await query(`SELECT full_name, department, designation FROM employees WHERE employee_code = $1 OR CAST(id AS TEXT) = $1 LIMIT 1`, [employeeId]);
  const emp = empRes.rows[0];
  const greeting = emp ? `Hi ${emp.full_name} (${emp.designation || emp.department || employeeId})!` : 'Hello!';
  return {
    intent: 'general',
    reply: `${greeting} I can help you with Attendance, Leaves, Payroll, Tasks, Meetings, Company Policies, Documents, Training, and Performance. Try tapping one of the quick suggestions below!`,
  };
}

router.get('/conversations', async (req: Request, res: Response) => {
  try {
    await ensureAiTables();
    const employeeId = String(req.query.employeeId || '').trim();
    if (!employeeId) return res.status(400).json({ success: false, message: 'employeeId is required' });
    const result = await query(
      `SELECT id, title, created_at, updated_at FROM ai_conversations WHERE employee_id = $1 ORDER BY updated_at DESC LIMIT 20`,
      [employeeId]
    );
    res.json({ success: true, data: result.rows || [] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to load conversations' });
  }
});

router.delete('/conversations/:id', async (req: Request, res: Response) => {
  try {
    await ensureAiTables();
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: 'Invalid conversation id' });
    await query(`DELETE FROM ai_conversations WHERE id = $1`, [id]);
    res.json({ success: true, message: 'Conversation deleted' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to delete conversation' });
  }
});

router.get('/messages/:conversationId', async (req: Request, res: Response) => {
  try {
    await ensureAiTables();
    const conversationId = Number(req.params.conversationId);
    const employeeId = String(req.query.employeeId || '').trim();
    const result = await query(
      `SELECT id, role, content, intent, created_at FROM ai_messages WHERE conversation_id = $1 AND employee_id = $2 ORDER BY id ASC`,
      [conversationId, employeeId]
    );
    res.json({ success: true, data: result.rows || [] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to load messages' });
  }
});

router.post('/chat', async (req: Request, res: Response) => {
  try {
    await ensureAiTables();
    const { employeeId, conversationId, message } = req.body || {};
    if (!employeeId || !String(message || '').trim()) {
      return res.status(400).json({ success: false, message: 'employeeId and message are required' });
    }
    const empId = String(employeeId).trim();
    const userText = String(message).trim();

    let convId = Number(conversationId || 0);
    if (!convId) {
      const convRes = await query(
        `INSERT INTO ai_conversations (employee_id, title) VALUES ($1, $2) RETURNING id`,
        [empId, userText.slice(0, 60)]
      );
      convId = convRes.rows[0].id;
    } else {
      await query(`UPDATE ai_conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = $1`, [convId]);
    }

    const userMsgRes = await query(
      `INSERT INTO ai_messages (conversation_id, employee_id, role, content) VALUES ($1, $2, 'user', $3) RETURNING *`,
      [convId, empId, userText]
    );

    const { intent, reply } = await generateAuthorizedReply(empId, userText);
    const aiMsgRes = await query(
      `INSERT INTO ai_messages (conversation_id, employee_id, role, content, intent) VALUES ($1, $2, 'assistant', $3, $4) RETURNING *`,
      [convId, empId, reply, intent]
    );

    res.json({
      success: true,
      data: {
        conversationId: convId,
        userMessage: userMsgRes.rows[0],
        assistantMessage: aiMsgRes.rows[0],
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to process AI chat' });
  }
});

router.post('/feedback', async (req: Request, res: Response) => {
  try {
    await ensureAiTables();
    const { messageId, employeeId, rating } = req.body || {};
    if (!messageId || !employeeId || !rating) {
      return res.status(400).json({ success: false, message: 'messageId, employeeId, and rating are required' });
    }
    await query(
      `INSERT INTO ai_chat_feedback (message_id, employee_id, rating) VALUES ($1, $2, $3)
       ON CONFLICT (message_id, employee_id) DO UPDATE SET rating = EXCLUDED.rating`,
      [Number(messageId), String(employeeId), String(rating)]
    );
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to save feedback' });
  }
});

export default router;
