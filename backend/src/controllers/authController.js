import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { env } from '../config/env.js';
import { loginSchema } from '../utils/validators.js';

export const login = async (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const { rows } = await pool.query('SELECT id, full_name, email, role, password_hash, is_active FROM users WHERE email = $1', [email]);

    const user = rows[0];
    if (!user || !user.is_active) return res.status(401).json({ message: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ sub: user.id, role: user.role, email: user.email }, env.jwtSecret, { expiresIn: '10h' });
    return res.json({ token, user: { id: user.id, fullName: user.full_name, role: user.role, email: user.email } });
  } catch (error) {
    return next(error);
  }
};
