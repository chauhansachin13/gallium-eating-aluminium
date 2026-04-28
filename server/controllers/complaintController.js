import { ComplaintModel } from '../models/Complaint.js';
import { v4 as uuidv4 } from 'uuid';
import { verifyToken } from '../middleware/auth.js';

// ─── Complaint Controller ─────────────────────────────────────────────────────

// POST /api/complaints — Submit a new complaint
export const submitComplaint = (req, res) => {
  try {
    const { student_name, room_number, block, floor, category, priority, title, description, lift_number, is_anonymous } = req.body;
    const anon = is_anonymous === 'true' || is_anonymous === true || is_anonymous === 1;

    // Validation
    if (!anon && (!student_name || !room_number)) {
      return res.status(400).json({ error: 'Student name and room number are required for non-anonymous complaints' });
    }
    if (!block || floor === undefined || !category || !title || !description) {
      return res.status(400).json({ error: 'All required fields must be filled' });
    }
    if (!['A', 'B'].includes(block)) {
      return res.status(400).json({ error: 'Block must be A or B' });
    }
    if (Number(floor) < 0 || Number(floor) > 9) {
      return res.status(400).json({ error: 'Floor must be between 0 and 9' });
    }

    const photos = (req.files || []).map(f => `/uploads/${f.filename}`);

    // Capture user_id from JWT if logged in and not anonymous
    let user_id = null;
    const authHeader = req.headers.authorization;
    if (!anon && authHeader?.startsWith('Bearer ')) {
      try {
        const decoded = verifyToken(authHeader.slice(7));
        user_id = decoded?.id || null;
      } catch (_) { /* invalid token, just skip */ }
    }

    const complaint = ComplaintModel.create({
      id: uuidv4(),
      student_name: anon ? 'Anonymous' : student_name.trim(),
      room_number:  anon ? '—'         : room_number.trim().toUpperCase(),
      block,
      floor: Number(floor),
      category,
      lift_number: lift_number || null,
      priority: priority || 'Medium',
      title: title.trim(),
      description: description.trim(),
      photos,
      is_anonymous: anon,
      user_id,
    });

    res.status(201).json({ success: true, data: complaint });
  } catch (err) {
    console.error('submitComplaint error:', err);
    res.status(500).json({ error: 'Failed to submit complaint' });
  }
};

// GET /api/complaints — List complaints (with filters)
export const listComplaints = (req, res) => {
  try {
    const { block, floor, status, priority, search, isAdmin } = req.query;
    const complaints = ComplaintModel.findAll({ block, floor, status, priority, search });
    // Mask anonymous identity unless the caller is an admin
    const masked = isAdmin === 'true'
      ? complaints
      : complaints.map(c => ComplaintModel.maskIfAnonymous(c));
    res.json({ success: true, data: masked, total: masked.length });
  } catch (err) {
    console.error('listComplaints error:', err);
    res.status(500).json({ error: 'Failed to fetch complaints' });
  }
};

// GET /api/complaints/:id — Get single complaint
export const getComplaint = (req, res) => {
  try {
    const complaint = ComplaintModel.findById(req.params.id);
    if (!complaint) return res.status(404).json({ error: 'Complaint not found' });
    const history = ComplaintModel.getHistory(req.params.id);
    const isAdmin = req.query.isAdmin === 'true';
    const data = isAdmin ? { ...complaint, history } : { ...ComplaintModel.maskIfAnonymous(complaint), history };
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch complaint' });
  }
};

// GET /api/complaints/student/:query — Find by student name or room
export const findByStudent = (req, res) => {
  try {
    const complaints = ComplaintModel.findByStudent(req.params.query);
    res.json({ success: true, data: complaints, total: complaints.length });
  } catch (err) {
    res.status(500).json({ error: 'Failed to search' });
  }
};

// DELETE /api/complaints/:id
export const deleteComplaint = (req, res) => {
  try {
    const complaint = ComplaintModel.findById(req.params.id);
    if (!complaint) return res.status(404).json({ error: 'Not found' });
    ComplaintModel.delete(req.params.id);
    res.json({ success: true, message: 'Complaint deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete' });
  }
};

// PATCH /api/complaints/:id/feedback — Submit rating after resolution
export const submitFeedback = (req, res) => {
  try {
    const { rating, comment } = req.body;
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }
    const complaint = ComplaintModel.findById(req.params.id);
    if (!complaint) return res.status(404).json({ error: 'Complaint not found' });
    if (complaint.status !== 'Resolved') {
      return res.status(400).json({ error: 'Feedback can only be submitted for resolved complaints' });
    }
    if (complaint.feedback_rating) {
      return res.status(409).json({ error: 'Feedback already submitted' });
    }
    const updated = ComplaintModel.submitFeedback(req.params.id, { rating: Number(rating), comment });
    res.json({ success: true, data: updated });
  } catch (err) {
    console.error('submitFeedback error:', err);
    res.status(500).json({ error: 'Failed to submit feedback' });
  }
};
