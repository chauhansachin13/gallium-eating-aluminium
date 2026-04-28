import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { UserModel } from '../models/User.js';
import { ComplaintModel } from '../models/Complaint.js';
import { signToken } from '../middleware/auth.js';

// Secret code required to register as admin
const ADMIN_CODE = process.env.ADMIN_CODE || 'ADMIN@GEA2024';

// POST /api/auth/register
export const register = async (req, res) => {
  try {
    const { name, email, password, role, room_number, block, floor, admin_code } = req.body;

    if (!name?.trim() || !email?.trim() || !password || !role) {
      return res.status(400).json({ error: 'Name, email, password and role are required' });
    }
    if (!['student', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Role must be student or admin' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    if (role === 'admin') {
      if (!admin_code || admin_code !== ADMIN_CODE) {
        return res.status(403).json({ error: 'Invalid admin registration code' });
      }
    }
    if (role === 'student' && (!room_number?.trim() || !block || floor === undefined || floor === '')) {
      return res.status(400).json({ error: 'Room number, block and floor are required for students' });
    }
    if (UserModel.emailExists(email)) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const password_hash = await bcrypt.hash(password, 12);
    const user = UserModel.create({
      id: uuidv4(), name: name.trim(), email, password_hash, role,
      room_number: room_number?.trim() || null,
      block: block || null,
      floor: floor !== undefined && floor !== '' ? floor : null
    });

    const token = signToken({ id: user.id, role: user.role, name: user.name });
    res.status(201).json({ success: true, token, user });
  } catch (err) {
    console.error('register error:', err);
    res.status(500).json({ error: 'Registration failed' });
  }
};

// POST /api/auth/login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email?.trim() || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const userRow = UserModel.findByEmail(email);
    if (!userRow) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const valid = await bcrypt.compare(password, userRow.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const { password_hash, ...user } = userRow;
    const token = signToken({ id: user.id, role: user.role, name: user.name });
    res.json({ success: true, token, user });
  } catch (err) {
    console.error('login error:', err);
    res.status(500).json({ error: 'Login failed' });
  }
};

// GET /api/auth/me
export const getMe = (req, res) => {
  const user = UserModel.findById(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ success: true, user });
};

// GET /api/auth/my-complaints — All complaints for the logged-in student
export const getMyComplaints = (req, res) => {
  try {
    const complaints = ComplaintModel.findByUserId(req.user.id);
    res.json({ success: true, data: complaints, total: complaints.length });
  } catch (err) {
    console.error('getMyComplaints error:', err);
    res.status(500).json({ error: 'Failed to fetch your complaints' });
  }
};
