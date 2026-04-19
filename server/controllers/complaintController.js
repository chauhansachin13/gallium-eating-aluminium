import { ComplaintModel } from '../models/Complaint.js';
import { v4 as uuidv4 } from 'uuid';

// ─── Complaint Controller ─────────────────────────────────────────────────────

// POST /api/complaints — Submit a new complaint
export const submitComplaint = (req, res) => {
  try {
    const { student_name, room_number, block, floor, category, priority, title, description } = req.body;

    // Validation
    if (!student_name || !room_number || !block || floor === undefined || !category || !title || !description) {
      return res.status(400).json({ error: 'All required fields must be filled' });
    }
    if (!['A', 'B'].includes(block)) {
      return res.status(400).json({ error: 'Block must be A or B' });
    }
    if (Number(floor) < 0 || Number(floor) > 9) {
      return res.status(400).json({ error: 'Floor must be between 0 and 9' });
    }

    const photos = (req.files || []).map(f => `/uploads/${f.filename}`);

    const complaint = ComplaintModel.create({
      id: uuidv4(),
      student_name: student_name.trim(),
      room_number: room_number.trim().toUpperCase(),
      block,
      floor: Number(floor),
      category,
      priority: priority || 'Medium',
      title: title.trim(),
      description: description.trim(),
      photos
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
    const { block, floor, status, priority, search } = req.query;
    const complaints = ComplaintModel.findAll({ block, floor, status, priority, search });
    res.json({ success: true, data: complaints, total: complaints.length });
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
    res.json({ success: true, data: { ...complaint, history } });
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
