import { ComplaintModel } from '../models/Complaint.js';

// ─── Admin Controller ─────────────────────────────────────────────────────────

// GET /api/admin/stats
export const getDashboardStats = (req, res) => {
  try {
    const stats = ComplaintModel.getStats();
    res.json({ success: true, data: stats });
  } catch (err) {
    console.error('getDashboardStats error:', err);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
};

// PATCH /api/admin/complaints/:id/status
export const updateComplaintStatus = (req, res) => {
  try {
    const { status, admin_note } = req.body;
    const validStatuses = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ error: `Status must be one of: ${validStatuses.join(', ')}` });
    }

    const updated = ComplaintModel.updateStatus(req.params.id, { status, admin_note });
    if (!updated) return res.status(404).json({ error: 'Complaint not found' });

    res.json({ success: true, data: updated });
  } catch (err) {
    console.error('updateComplaintStatus error:', err);
    res.status(500).json({ error: 'Failed to update status' });
  }
};
