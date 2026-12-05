import { Router } from 'express';
import { pool } from '../config/db';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT document_code AS id, person_id, person_name, category, doc_type, doc_name, doc_number, issue_date, expiry_date, issued_by, status, file_data, notes, created_at
       FROM employee_documents
       ORDER BY created_at DESC`
    );
    res.json({ documents: result.rows });
  } catch {
    res.json({ documents: [] });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT document_code AS id, person_id, person_name, category, doc_type, doc_name, doc_number, issue_date, expiry_date, issued_by, status, file_data, notes, created_at
       FROM employee_documents
       WHERE document_code = $1
       LIMIT 1`,
      [req.params.id]
    );
    if (result.rows.length > 0) {
      res.json({ document: result.rows[0] });
      return;
    }
  } catch {
    // ignore
  }
  res.status(404).json({ error: 'Document not found' });
});

router.post('/', async (req, res) => {
  const {
    personId,
    personName,
    category,
    docType,
    docName,
    docNumber,
    issueDate,
    expiryDate,
    issuedBy,
    status,
    fileData,
    notes,
  } = req.body as Record<string, string | undefined>;

  if (!personName || !category || !docType) {
    res.status(400).json({ error: 'Person Name, Document Category, and Document Type are required' });
    return;
  }

  let docCode = `DOC-${String(Date.now()).slice(-4)}`;
  try {
    const countRes = await pool.query('SELECT COUNT(*)::int AS cnt FROM employee_documents');
    const nextNum = Number(countRes.rows[0]?.cnt ?? 0) + 1;
    docCode = `DOC-${String(nextNum).padStart(3, '0')}`;

    await pool.query(
      `INSERT INTO employee_documents (document_code, person_id, person_name, category, doc_type, doc_name, doc_number, issue_date, expiry_date, issued_by, status, file_data, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      [
        docCode,
        personId || '',
        personName.trim(),
        category,
        docType,
        docName || docType,
        docNumber || '',
        issueDate || null,
        expiryDate || null,
        issuedBy || '',
        status || 'Submitted',
        fileData || '',
        notes || '',
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to save document to database' });
    return;
  }

  res.status(201).json({
    success: true,
    message: 'Document uploaded',
    document: { id: docCode, personName, docType },
  });
});

router.put('/:id', async (req, res) => {
  const {
    personId,
    personName,
    category,
    docType,
    docName,
    docNumber,
    issueDate,
    expiryDate,
    issuedBy,
    status,
    fileData,
    notes,
  } = req.body as Record<string, string | undefined>;

  try {
    await pool.query(
      `UPDATE employee_documents
       SET person_id = $1, person_name = $2, category = $3, doc_type = $4, doc_name = $5, doc_number = $6, issue_date = $7, expiry_date = $8, issued_by = $9, status = $10, file_data = $11, notes = $12
       WHERE document_code = $13`,
      [
        personId || '',
        personName || '',
        category || '',
        docType || '',
        docName || '',
        docNumber || '',
        issueDate || null,
        expiryDate || null,
        issuedBy || '',
        status || 'Submitted',
        fileData || '',
        notes || '',
        req.params.id,
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to update document' });
    return;
  }
  res.json({ success: true, message: 'Document updated', document: { id: req.params.id } });
});

router.patch('/:id/status', async (req, res) => {
  const { status } = req.body as { status?: string };
  try {
    await pool.query('UPDATE employee_documents SET status = $1 WHERE document_code = $2', [
      status || 'Verified',
      req.params.id,
    ]);
  } catch {
    // ignore
  }
  res.json({ success: true, id: req.params.id, status });
});

router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM employee_documents WHERE document_code = $1', [req.params.id]);
  } catch {
    // ignore
  }
  res.json({ success: true, message: 'Document deleted', id: req.params.id });
});

export default router;
