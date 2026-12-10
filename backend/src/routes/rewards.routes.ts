import { Router, Request, Response } from 'express';
import { pool } from '../config/db';

const query = (text: string, params?: any[]) => pool.query(text, params);

const router = Router();

let tablesReady = false;

async function ensureRewardsTables() {
  if (tablesReady) return;
  await query(`
    CREATE TABLE IF NOT EXISTS reward_points (
      id SERIAL PRIMARY KEY,
      employee_id VARCHAR(64) NOT NULL,
      points INTEGER NOT NULL DEFAULT 0,
      reason TEXT NOT NULL,
      category VARCHAR(64) DEFAULT 'Recognition',
      awarded_by VARCHAR(64),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await query(`
    CREATE TABLE IF NOT EXISTS reward_badges (
      id SERIAL PRIMARY KEY,
      employee_id VARCHAR(64) NOT NULL,
      badge_name VARCHAR(120) NOT NULL,
      badge_icon VARCHAR(64) DEFAULT 'ribbon-outline',
      description TEXT,
      earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await query(`
    CREATE TABLE IF NOT EXISTS reward_kudos (
      id SERIAL PRIMARY KEY,
      from_employee_id VARCHAR(64) NOT NULL,
      to_employee_id VARCHAR(64) NOT NULL,
      badge_name VARCHAR(120) NOT NULL DEFAULT 'Team Player',
      message TEXT NOT NULL,
      points INTEGER NOT NULL DEFAULT 25,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await query(`
    CREATE TABLE IF NOT EXISTS engagement_polls (
      id SERIAL PRIMARY KEY,
      question TEXT NOT NULL,
      options JSONB NOT NULL DEFAULT '[]'::jsonb,
      status VARCHAR(32) DEFAULT 'Active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await query(`
    CREATE TABLE IF NOT EXISTS engagement_poll_votes (
      id SERIAL PRIMARY KEY,
      poll_id INTEGER NOT NULL REFERENCES engagement_polls(id) ON DELETE CASCADE,
      employee_id VARCHAR(64) NOT NULL,
      option_index INTEGER NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(poll_id, employee_id)
    );
  `);
  tablesReady = true;
}

router.get('/overview', async (req: Request, res: Response) => {
  try {
    await ensureRewardsTables();
    const employeeId = String(req.query.employeeId || '').trim();

    const [
      pointsSumRes,
      leaderboardRes,
      badgesRes,
      kudosRes,
      pollsRes,
      votesRes,
      historyRes,
      employeesRes,
    ] = await Promise.all([
      query(
        `SELECT COALESCE(SUM(points), 0)::int AS total_points FROM reward_points WHERE employee_id = $1`,
        [employeeId]
      ),
      query(`
        SELECT
          rp.employee_id,
          COALESCE(e.full_name, rp.employee_id) AS employee_name,
          COALESCE(e.department, '') AS department,
          COALESCE(e.designation, '') AS designation,
          SUM(rp.points)::int AS total_points
        FROM reward_points rp
        LEFT JOIN employees e ON e.employee_code = rp.employee_id OR CAST(e.id AS TEXT) = rp.employee_id
        GROUP BY rp.employee_id, e.full_name, e.department, e.designation
        ORDER BY total_points DESC
        LIMIT 10
      `),
      query(
        `SELECT id, badge_name, badge_icon, description, earned_at
         FROM reward_badges
         WHERE employee_id = $1
         ORDER BY earned_at DESC`,
        [employeeId]
      ),
      query(`
        SELECT
          k.id,
          k.from_employee_id,
          k.to_employee_id,
          COALESCE(ef.full_name, k.from_employee_id) AS from_name,
          COALESCE(et.full_name, k.to_employee_id) AS to_name,
          k.badge_name,
          k.message,
          k.points,
          k.created_at
        FROM reward_kudos k
        LEFT JOIN employees ef ON ef.employee_code = k.from_employee_id OR CAST(ef.id AS TEXT) = k.from_employee_id
        LEFT JOIN employees et ON et.employee_code = k.to_employee_id OR CAST(et.id AS TEXT) = k.to_employee_id
        ORDER BY k.created_at DESC
        LIMIT 20
      `),
      query(`SELECT id, question, options, status, created_at FROM engagement_polls WHERE status = 'Active' ORDER BY created_at DESC LIMIT 10`),
      query(`SELECT poll_id, employee_id, option_index FROM engagement_poll_votes`),
      query(
        `SELECT id, points, reason, category, awarded_by, created_at
         FROM reward_points
         WHERE employee_id = $1
         ORDER BY created_at DESC
         LIMIT 20`,
        [employeeId]
      ),
      query(`
        SELECT
          COALESCE(employee_code, CAST(id AS TEXT)) AS employee_id,
          COALESCE(full_name, employee_code) AS name,
          COALESCE(department, '') AS department
        FROM employees
        ORDER BY name ASC
        LIMIT 100
      `),
    ]);

    const leaderboard = leaderboardRes.rows || [];
    const rankIndex = leaderboard.findIndex((r: any) => r.employee_id === employeeId);
    const totalPoints = pointsSumRes.rows[0]?.total_points || 0;
    const badges = badgesRes.rows || [];
    const employeeOfTheMonth = leaderboard[0] || null;

    const allVotes = votesRes.rows || [];
    const polls = (pollsRes.rows || []).map((p: any) => {
      const opts: string[] = Array.isArray(p.options) ? p.options : [];
      const pollVotes = allVotes.filter((v: any) => Number(v.poll_id) === Number(p.id));
      const myVote = pollVotes.find((v: any) => v.employee_id === employeeId);
      const counts = opts.map((_, idx) => pollVotes.filter((v: any) => Number(v.option_index) === idx).length);
      return {
        id: p.id,
        question: p.question,
        options: opts,
        counts,
        totalVotes: pollVotes.length,
        myVoteIndex: myVote ? Number(myVote.option_index) : null,
      };
    });

    res.json({
      success: true,
      data: {
        summary: {
          totalPoints,
          rank: rankIndex >= 0 ? rankIndex + 1 : null,
          badgesCount: badges.length,
        },
        employeeOfTheMonth,
        badges,
        kudos: kudosRes.rows || [],
        leaderboard,
        polls,
        history: historyRes.rows || [],
        employees: employeesRes.rows || [],
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to load rewards overview' });
  }
});

router.post('/kudos', async (req: Request, res: Response) => {
  try {
    await ensureRewardsTables();
    const { fromEmployeeId, toEmployeeId, badgeName, message, points } = req.body || {};
    if (!fromEmployeeId || !toEmployeeId || !String(message || '').trim()) {
      return res.status(400).json({ success: false, message: 'fromEmployeeId, toEmployeeId, and message are required' });
    }
    const pts = Math.max(5, Math.min(100, Number(points) || 25));
    const badge = String(badgeName || 'Team Player').trim();

    const kudosRes = await query(
      `INSERT INTO reward_kudos (from_employee_id, to_employee_id, badge_name, message, points)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [String(fromEmployeeId), String(toEmployeeId), badge, String(message).trim(), pts]
    );

    await query(
      `INSERT INTO reward_points (employee_id, points, reason, category, awarded_by)
       VALUES ($1, $2, $3, 'Peer Kudos', $4)`,
      [String(toEmployeeId), pts, `Kudos (${badge}): ${String(message).trim()}`, String(fromEmployeeId)]
    );

    res.status(201).json({ success: true, data: kudosRes.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to send kudos' });
  }
});

router.post('/polls/:id/vote', async (req: Request, res: Response) => {
  try {
    await ensureRewardsTables();
    const pollId = Number(req.params.id);
    const { employeeId, optionIndex } = req.body || {};
    if (!pollId || !employeeId || optionIndex === undefined) {
      return res.status(400).json({ success: false, message: 'pollId, employeeId, and optionIndex are required' });
    }

    await query(
      `INSERT INTO engagement_poll_votes (poll_id, employee_id, option_index)
       VALUES ($1, $2, $3)
       ON CONFLICT (poll_id, employee_id)
       DO UPDATE SET option_index = EXCLUDED.option_index`,
      [pollId, String(employeeId), Number(optionIndex)]
    );

    res.json({ success: true, message: 'Vote recorded' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to record vote' });
  }
});

export default router;
