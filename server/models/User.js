import db from './db.js';

export const UserModel = {
  findByEmail(email) {
    return db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase().trim());
  },

  findById(id) {
    const u = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    if (!u) return null;
    const { password_hash, ...safe } = u;
    return safe;
  },

  create({ id, name, email, password_hash, role, room_number, block, floor }) {
    db.prepare(`
      INSERT INTO users (id, name, email, password_hash, role, room_number, block, floor)
      VALUES (@id, @name, @email, @password_hash, @role, @room_number, @block, @floor)
    `).run({ id, name, email: email.toLowerCase().trim(), password_hash, role, room_number: room_number || null, block: block || null, floor: floor !== undefined && floor !== '' ? Number(floor) : null });
    return this.findById(id);
  },

  emailExists(email) {
    return !!db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase().trim());
  }
};
