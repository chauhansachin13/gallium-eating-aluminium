import db from './db.js';

// ─── Complaint Model (Data Access Layer) ─────────────────────────────────────

export const ComplaintModel = {
  // Get all complaints with optional filters
  findAll({ block, floor, status, priority, search } = {}) {
    let query = 'SELECT * FROM complaints WHERE 1=1';
    const params = [];

    if (block)    { query += ' AND block = ?';              params.push(block); }
    if (floor !== undefined && floor !== '') {
                    query += ' AND floor = ?';              params.push(Number(floor)); }
    if (status)   { query += ' AND status = ?';             params.push(status); }
    if (priority) { query += ' AND priority = ?';           params.push(priority); }
    if (search)   {
      query += ' AND (title LIKE ? OR description LIKE ? OR student_name LIKE ? OR room_number LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s, s);
    }

    query += ' ORDER BY created_at DESC';
    const rows = db.prepare(query).all(...params);
    return rows.map(r => ({ ...r, photos: JSON.parse(r.photos || '[]') }));
  },

  // Find by ID
  findById(id) {
    const row = db.prepare('SELECT * FROM complaints WHERE id = ?').get(id);
    if (!row) return null;
    return { ...row, photos: JSON.parse(row.photos || '[]') };
  },

  // Find by student name or room
  findByStudent(query) {
    const s = `%${query}%`;
    const rows = db.prepare(
      'SELECT * FROM complaints WHERE student_name LIKE ? OR room_number LIKE ? ORDER BY created_at DESC'
    ).all(s, s);
    return rows.map(r => ({ ...r, photos: JSON.parse(r.photos || '[]') }));
  },

  // Create new complaint
  create(data) {
    const stmt = db.prepare(`
      INSERT INTO complaints (id, student_name, room_number, block, floor, category, priority, title, description, photos)
      VALUES (@id, @student_name, @room_number, @block, @floor, @category, @priority, @title, @description, @photos)
    `);
    stmt.run({
      ...data,
      photos: JSON.stringify(data.photos || [])
    });
    return this.findById(data.id);
  },

  // Update status
  updateStatus(id, { status, admin_note }) {
    const old = this.findById(id);
    if (!old) return null;

    db.prepare(`
      UPDATE complaints SET status = ?, admin_note = ? WHERE id = ?
    `).run(status, admin_note || null, id);

    // Log status history
    db.prepare(`
      INSERT INTO status_history (complaint_id, old_status, new_status, note)
      VALUES (?, ?, ?, ?)
    `).run(id, old.status, status, admin_note || null);

    return this.findById(id);
  },

  // Add photos to an existing complaint
  addPhotos(id, photoPaths) {
    const complaint = this.findById(id);
    if (!complaint) return null;
    const updated = [...complaint.photos, ...photoPaths];
    db.prepare('UPDATE complaints SET photos = ? WHERE id = ?').run(JSON.stringify(updated), id);
    return this.findById(id);
  },

  // Dashboard statistics
  getStats() {
    const total      = db.prepare('SELECT COUNT(*) as c FROM complaints').get().c;
    const pending    = db.prepare("SELECT COUNT(*) as c FROM complaints WHERE status = 'Pending'").get().c;
    const inProgress = db.prepare("SELECT COUNT(*) as c FROM complaints WHERE status = 'In Progress'").get().c;
    const resolved   = db.prepare("SELECT COUNT(*) as c FROM complaints WHERE status = 'Resolved'").get().c;
    const rejected   = db.prepare("SELECT COUNT(*) as c FROM complaints WHERE status = 'Rejected'").get().c;
    const blockA     = db.prepare("SELECT COUNT(*) as c FROM complaints WHERE block = 'A'").get().c;
    const blockB     = db.prepare("SELECT COUNT(*) as c FROM complaints WHERE block = 'B'").get().c;
    const critical   = db.prepare("SELECT COUNT(*) as c FROM complaints WHERE priority = 'Critical'").get().c;

    const byCategory = db.prepare(`
      SELECT category, COUNT(*) as count FROM complaints GROUP BY category ORDER BY count DESC
    `).all();

    const byFloor = db.prepare(`
      SELECT floor, COUNT(*) as count FROM complaints GROUP BY floor ORDER BY floor
    `).all();

    const recent = db.prepare(
      'SELECT * FROM complaints ORDER BY created_at DESC LIMIT 5'
    ).all().map(r => ({ ...r, photos: JSON.parse(r.photos || '[]') }));

    return { total, pending, inProgress, resolved, rejected, blockA, blockB, critical, byCategory, byFloor, recent };
  },

  // Status history for a complaint
  getHistory(id) {
    return db.prepare('SELECT * FROM status_history WHERE complaint_id = ? ORDER BY changed_at ASC').all(id);
  },

  delete(id) {
    db.prepare('DELETE FROM complaints WHERE id = ?').run(id);
  }
};
