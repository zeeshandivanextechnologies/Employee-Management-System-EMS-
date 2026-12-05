import { Router } from 'express';
import { pool } from '../config/db';

const router = Router();

let tableInitialized = false;

async function ensureMeetingsTable() {
  if (tableInitialized) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS meetings (
      id SERIAL PRIMARY KEY,
      meeting_code VARCHAR(50) UNIQUE NOT NULL,
      title VARCHAR(255) NOT NULL,
      meeting_type VARCHAR(50) DEFAULT 'Team Standup',
      meeting_date DATE NOT NULL,
      start_time VARCHAR(20) NOT NULL,
      end_time VARCHAR(20) DEFAULT '',
      meeting_link TEXT DEFAULT '',
      location VARCHAR(255) DEFAULT 'Online',
      organizer_id INTEGER,
      organizer_name VARCHAR(150) DEFAULT 'HR / Manager',
      department VARCHAR(100) DEFAULT 'All',
      attendees JSONB DEFAULT '[]'::jsonb,
      agenda TEXT DEFAULT '',
      mom_notes TEXT DEFAULT '',
      status VARCHAR(30) DEFAULT 'Scheduled',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  tableInitialized = true;
}

function formatDate(d: any) {
  if (!d) return '';
  if (typeof d === 'string') return d.slice(0, 10);
  return new Date(d).toISOString().slice(0, 10);
}

function mapMeeting(row: any) {
  return {
    id: row.id,
    meetingCode: row.meeting_code,
    title: row.title,
    meetingType: row.meeting_type || 'Team Standup',
    meetingDate: formatDate(row.meeting_date),
    startTime: row.start_time,
    endTime: row.end_time || '',
    meetingLink: row.meeting_link || '',
    location: row.location || 'Online',
    organizerId: row.organizer_id,
    organizerName: row.organizer_name || 'HR / Manager',
    department: row.department || 'All',
    attendees: Array.isArray(row.attendees) ? row.attendees : [],
    agenda: row.agenda || '',
    momNotes: row.mom_notes || '',
    status: row.status || 'Scheduled',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// GET /api/v1/meetings
router.get('/', async (req, res) => {
  try {
    await ensureMeetingsTable();
    const { status, department, employeeId } = req.query;

    const result = await pool.query(
      `SELECT * FROM meetings ORDER BY meeting_date DESC, start_time ASC, created_at DESC`
    );

    let meetings = result.rows.map(mapMeeting);

    if (status && status !== 'All') {
      meetings = meetings.filter((m) => m.status === status);
    }

    if (department && department !== 'All') {
      meetings = meetings.filter(
        (m) => m.department === 'All' || m.department === department
      );
    }

    if (employeeId) {
      const empIdNum = Number(employeeId);
      meetings = meetings.filter((m) => {
        if (m.organizerId === empIdNum) return true;
        if (!m.attendees || m.attendees.length === 0) return true; // Company-wide / All
        return m.attendees.some(
          (a: any) => Number(a.employeeId || a.id) === empIdNum
        );
      });
    }

    res.json({ success: true, data: meetings });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load meetings' });
  }
});

// POST /api/v1/meetings
router.post('/', async (req, res) => {
  try {
    await ensureMeetingsTable();
    const {
      title,
      meetingType,
      meetingDate,
      startTime,
      endTime,
      meetingLink,
      location,
      organizerId,
      organizerName,
      department,
      attendees,
      agenda,
      momNotes,
      status,
    } = req.body;

    if (!title || !meetingDate || !startTime) {
      return res.status(400).json({
        success: false,
        message: 'Title, Meeting Date, and Start Time are required',
      });
    }

    const code = `MTG-${Date.now().toString().slice(-6)}`;

    const result = await pool.query(
      `INSERT INTO meetings (
        meeting_code, title, meeting_type, meeting_date, start_time, end_time,
        meeting_link, location, organizer_id, organizer_name, department,
        attendees, agenda, mom_notes, status
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13,$14,$15)
      RETURNING *`,
      [
        code,
        title.trim(),
        meetingType || 'Team Standup',
        meetingDate,
        startTime,
        endTime || '',
        meetingLink || '',
        location || 'Online',
        organizerId || null,
        organizerName || 'HR / Manager',
        department || 'All',
        JSON.stringify(Array.isArray(attendees) ? attendees : []),
        agenda || '',
        momNotes || '',
        status || 'Scheduled',
      ]
    );

    res.status(201).json({ success: true, data: mapMeeting(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to create meeting' });
  }
});

// PATCH /api/v1/meetings/:id
router.patch('/:id', async (req, res) => {
  try {
    await ensureMeetingsTable();
    const { id } = req.params;
    const {
      title,
      meetingType,
      meetingDate,
      startTime,
      endTime,
      meetingLink,
      location,
      department,
      attendees,
      agenda,
      momNotes,
      status,
    } = req.body;

    const existing = await pool.query(`SELECT * FROM meetings WHERE id = $1`, [id]);
    if (!existing.rows.length) {
      return res.status(404).json({ success: false, message: 'Meeting not found' });
    }

    const current = existing.rows[0];

    const result = await pool.query(
      `UPDATE meetings SET
        title = $1,
        meeting_type = $2,
        meeting_date = $3,
        start_time = $4,
        end_time = $5,
        meeting_link = $6,
        location = $7,
        department = $8,
        attendees = $9::jsonb,
        agenda = $10,
        mom_notes = $11,
        status = $12,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $13
      RETURNING *`,
      [
        title !== undefined ? title : current.title,
        meetingType !== undefined ? meetingType : current.meeting_type,
        meetingDate !== undefined ? meetingDate : current.meeting_date,
        startTime !== undefined ? startTime : current.start_time,
        endTime !== undefined ? endTime : current.end_time,
        meetingLink !== undefined ? meetingLink : current.meeting_link,
        location !== undefined ? location : current.location,
        department !== undefined ? department : current.department,
        JSON.stringify(attendees !== undefined ? attendees : current.attendees),
        agenda !== undefined ? agenda : current.agenda,
        momNotes !== undefined ? momNotes : current.mom_notes,
        status !== undefined ? status : current.status,
        id,
      ]
    );

    res.json({ success: true, data: mapMeeting(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update meeting' });
  }
});

// DELETE /api/v1/meetings/:id
router.delete('/:id', async (req, res) => {
  try {
    await ensureMeetingsTable();
    const { id } = req.params;
    const result = await pool.query(`DELETE FROM meetings WHERE id = $1 RETURNING id`, [id]);
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Meeting not found' });
    }
    res.json({ success: true, message: 'Meeting deleted' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to delete meeting' });
  }
});

export default router;
