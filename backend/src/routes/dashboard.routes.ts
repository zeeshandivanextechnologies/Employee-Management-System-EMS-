import { Router } from 'express';
import { pool } from '../config/db';

const router = Router();

async function safeQuery(sql: string, params: any[] = []) {
  try {
    const res = await pool.query(sql, params);
    return res.rows;
  } catch {
    return [];
  }
}

// GET /api/v1/dashboard/hr-layout
router.get('/hr-layout', async (_req, res) => {
  try {
    // Pull display name/email from account settings when available, but never fail layout.
    const accountRows = await safeQuery(`SELECT full_name, email, avatar_url, designation, department FROM account_settings WHERE id = 1 LIMIT 1`);
    const account = accountRows[0] || {};

    res.json({
      success: true,
      data: {
        brand: {
          shortName: 'EM',
          name: 'EMS People',
          panelLabel: 'HR Panel',
        },
        headerTitle: 'Human Resources & People Operations',
        defaultAccount: {
          fullName: account.full_name || 'HR Manager',
          email: account.email || 'hr@company.com',
          avatarUrl: account.avatar_url || '',
          designation: account.designation || 'HR Manager',
        },
        navItems: [
          { label: 'Dashboard', path: '/', icon: 'LayoutDashboard' },
          { label: 'Add Employee', path: '/add-employee', icon: 'UserPlus' },
          { label: 'Employee List', path: '/employees', icon: 'Users' },
          { label: 'Recruitment', path: '/recruitment', icon: 'Briefcase' },
          { label: 'Candidates', path: '/candidates', icon: 'UserSearch' },
          { label: 'Interviews', path: '/interviews', icon: 'CalendarClock' },
          { label: 'Onboarding', path: '/onboarding', icon: 'ClipboardCheck' },
          { label: 'Employee Documents', path: '/documents', icon: 'FolderOpen' },
          { label: 'Attendance', path: '/attendance', icon: 'Clock' },
          { label: 'Attendance Corrections', path: '/attendance-corrections', icon: 'FileWarning' },
          { label: 'Leave Requests', path: '/leave-requests', icon: 'CalendarDays' },
          { label: 'Leave Policies', path: '/leave-policies', icon: 'ShieldCheck' },
          { label: 'Shift Management', path: '/shifts', icon: 'Clock4' },
          { label: 'Holiday Calendar', path: '/holidays', icon: 'Calendar' },
          { label: 'Payroll Preparation', path: '/payroll-prep', icon: 'Wallet' },
          { label: 'Performance Reviews', path: '/performance', icon: 'Award' },
          { label: 'Appraisals', path: '/appraisals', icon: 'TrendingUp' },
          { label: 'Training', path: '/training', icon: 'GraduationCap' },
          { label: 'Tasks', path: '/tasks', icon: 'CheckSquare' },
          { label: 'Projects', path: '/projects', icon: 'FolderKanban' },
          { label: 'Salary', path: '/salary', icon: 'Wallet' },
          { label: 'Announcements', path: '/announcements', icon: 'Megaphone' },
          { label: 'Meetings', path: '/meetings', icon: 'Video' },
          { label: 'Helpdesk', path: '/helpdesk', icon: 'ShieldCheck' },
          { label: 'Assets', path: '/assets', icon: 'FolderKanban' },
          { label: 'Expenses', path: '/expenses', icon: 'Wallet' },
          { label: 'Travel', path: '/travel', icon: 'CalendarDays' },
          { label: 'Resignation Requests', path: '/resignations', icon: 'UserMinus' },
          { label: 'Exit Management', path: '/exit-management', icon: 'DoorOpen' },
          { label: 'HR Reports', path: '/reports', icon: 'BarChart3' },
        ],
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load HR layout' });
  }
});

// GET /api/v1/dashboard/hr-summary
router.get('/hr-summary', async (_req, res) => {
  try {
    const [
      empCounts,
      deptRows,
      recentEmployees,
      candCounts,
      candStages,
      recentCandidates,
      leaveRows,
      trainingRows,
      resignationRows,
      recentNotices,
    ] = await Promise.all([
      safeQuery(`
        SELECT
          COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE status = 'Active')::int AS active,
          COUNT(*) FILTER (WHERE date_trunc('month', joining_date) = date_trunc('month', CURRENT_DATE))::int AS new_joinings
        FROM employees
      `),
      safeQuery(`
        SELECT COALESCE(NULLIF(department, ''), 'Unassigned') AS department, COUNT(*)::int AS count
        FROM employees
        GROUP BY 1
        ORDER BY count DESC
        LIMIT 6
      `),
      safeQuery(`
        SELECT employee_code AS id, full_name AS name, department, designation,
               TO_CHAR(joining_date, 'YYYY-MM-DD') AS joining_date, status
        FROM employees
        ORDER BY created_at DESC
        LIMIT 5
      `),
      safeQuery(`
        SELECT
          COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE status ILIKE '%interview%' OR stage ILIKE '%interview%')::int AS interviews
        FROM candidates
      `),
      safeQuery(`
        SELECT COALESCE(NULLIF(stage, ''), NULLIF(status, ''), 'Applied') AS stage, COUNT(*)::int AS count
        FROM candidates
        GROUP BY 1
        ORDER BY count DESC
        LIMIT 6
      `),
      safeQuery(`
        SELECT id, full_name AS name, role, stage, status
        FROM candidates
        ORDER BY created_at DESC
        LIMIT 5
      `),
      safeQuery(`
        SELECT COUNT(*) FILTER (WHERE status = 'Pending')::int AS pending
        FROM leave_requests
      `),
      safeQuery(`
        SELECT COUNT(*) FILTER (WHERE status IN ('Upcoming', 'Ongoing'))::int AS active_trainings
        FROM trainings
      `),
      safeQuery(`
        SELECT COUNT(*) FILTER (WHERE status NOT IN ('Completed', 'Withdrawn'))::int AS open_resignations
        FROM resignations
      `),
      safeQuery(`
        SELECT notice_code AS "noticeCode", title, category, TO_CHAR(publish_date, 'YYYY-MM-DD') AS "publishDate"
        FROM announcements
        WHERE status = 'Published'
        ORDER BY is_pinned DESC, publish_date DESC
        LIMIT 4
      `),
    ]);

    const emp = empCounts[0] || { total: 0, active: 0, new_joinings: 0 };
    const cand = candCounts[0] || { total: 0, interviews: 0 };
    const leaves = leaveRows[0] || { pending: 0 };
    const trainings = trainingRows[0] || { active_trainings: 0 };
    const resignations = resignationRows[0] || { open_resignations: 0 };

    res.json({
      success: true,
      data: {
        kpis: {
          totalEmployees: emp.total,
          activeEmployees: emp.active,
          newJoinings: emp.new_joinings,
          totalCandidates: cand.total,
          interviewsScheduled: cand.interviews,
          pendingLeaves: leaves.pending,
          activeTrainings: trainings.active_trainings,
          openResignations: resignations.open_resignations,
        },
        departmentBreakdown: deptRows,
        recruitmentFunnel: candStages,
        recentEmployees,
        recentCandidates,
        recentNotices,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load dashboard summary' });
  }
});

// GET /api/v1/dashboard/notifications
router.get('/notifications', async (_req, res) => {
  try {
    const [leaves, resignations, notices, trainings] = await Promise.all([
      safeQuery(`
        SELECT id, employee_name, leave_type, TO_CHAR(created_at, 'DD Mon') AS dt
        FROM leave_requests
        WHERE status = 'Pending'
        ORDER BY created_at DESC
        LIMIT 3
      `),
      safeQuery(`
        SELECT resignation_code, employee_name, status, TO_CHAR(created_at, 'DD Mon') AS dt
        FROM resignations
        WHERE status NOT IN ('Completed', 'Withdrawn')
        ORDER BY created_at DESC
        LIMIT 3
      `),
      safeQuery(`
        SELECT notice_code, title, category, TO_CHAR(publish_date, 'DD Mon') AS dt
        FROM announcements
        WHERE status = 'Published'
        ORDER BY is_pinned DESC, publish_date DESC
        LIMIT 3
      `),
      safeQuery(`
        SELECT training_code, title, TO_CHAR(start_date, 'DD Mon') AS dt
        FROM trainings
        WHERE status = 'Upcoming'
        ORDER BY start_date ASC
        LIMIT 2
      `),
    ]);

    const items: any[] = [];
    leaves.forEach((l: any) =>
      items.push({
        id: `leave-${l.id}`,
        title: 'Pending Leave Approval',
        message: `${l.employee_name} requested ${l.leave_type || 'Leave'}`,
        time: l.dt || 'Today',
        type: 'leave',
        to: '/leaves',
      })
    );
    resignations.forEach((r: any) =>
      items.push({
        id: `res-${r.resignation_code}`,
        title: 'Resignation Update',
        message: `${r.employee_name} (${r.status})`,
        time: r.dt || 'Recent',
        type: 'resignation',
        to: '/resignations',
      })
    );
    notices.forEach((n: any) =>
      items.push({
        id: `ntc-${n.notice_code}`,
        title: n.category || 'Announcement',
        message: n.title,
        time: n.dt || 'Recent',
        type: 'notice',
        to: '/announcements',
      })
    );
    trainings.forEach((t: any) =>
      items.push({
        id: `trn-${t.training_code}`,
        title: 'Upcoming Training',
        message: t.title,
        time: t.dt || 'Upcoming',
        type: 'training',
        to: '/training',
      })
    );

    res.json({ success: true, data: items });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load notifications' });
  }
});

// GET /api/v1/dashboard/employee-notifications
router.get('/employee-notifications', async (req, res) => {
  try {
    const employeeId = String(req.query.employeeId || '').trim();
    const [tasks, leaves, notices, trainings] = await Promise.all([
      safeQuery(
        `SELECT task_code, title, status, TO_CHAR(created_at, 'DD Mon YYYY') AS dt
         FROM tasks
         WHERE ($1 = '' OR assigned_to_id = $1)
         ORDER BY created_at DESC LIMIT 4`,
        [employeeId]
      ),
      safeQuery(
        `SELECT leave_code, leave_type, status, TO_CHAR(created_at, 'DD Mon YYYY') AS dt
         FROM leave_requests
         WHERE ($1 = '' OR employee_code = $1)
         ORDER BY created_at DESC LIMIT 4`,
        [employeeId]
      ),
      safeQuery(
        `SELECT notice_code, title, category, TO_CHAR(publish_date, 'DD Mon YYYY') AS dt
         FROM announcements
         WHERE status = 'Published'
         ORDER BY is_pinned DESC, publish_date DESC LIMIT 4`
      ),
      safeQuery(
        `SELECT training_code, title, TO_CHAR(start_date, 'DD Mon YYYY') AS dt
         FROM trainings
         WHERE status = 'Upcoming'
         ORDER BY start_date ASC LIMIT 3`
      ),
    ]);

    const items: any[] = [];
    tasks.forEach((t: any) =>
      items.push({
        id: `tsk-${t.task_code}`,
        type: 'Task',
        message: `Task "${t.title}" (${t.status})`,
        date: t.dt || 'Recent',
        to: '/tasks',
      })
    );
    leaves.forEach((l: any) =>
      items.push({
        id: `lv-${l.leave_code}`,
        type: 'Leave',
        message: `${l.leave_type || 'Leave'} request is ${l.status}`,
        date: l.dt || 'Recent',
        to: '/leaves',
      })
    );
    notices.forEach((n: any) =>
      items.push({
        id: `ntc-${n.notice_code}`,
        type: n.category || 'Announcement',
        message: n.title,
        date: n.dt || 'Recent',
        to: '/announcements',
      })
    );
    trainings.forEach((tr: any) =>
      items.push({
        id: `trn-${tr.training_code}`,
        type: 'Training',
        message: `Upcoming training: ${tr.title}`,
        date: tr.dt || 'Upcoming',
        to: '/training',
      })
    );

    res.json({ success: true, data: items });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load employee notifications' });
  }
});

export default router;


