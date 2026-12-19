import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db/connection.js';
import { authenticateToken, getJwtSecret } from '../middleware/auth.js';

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { email, password, name, age, height_cm, weight_kg, activity_level, dietary_preferences } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const db = await getDb();
    const existing = await db.get('SELECT id FROM users WHERE email = $email', { $email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const userId = uuidv4();

    await db.run(
      'INSERT INTO users (id, email, password_hash, name) VALUES ($id, $email, $hash, $name)',
      {
        $id: userId,
        $email: normalizedEmail,
        $hash: passwordHash,
        $name: name
      }
    );

    await db.run(
      `INSERT INTO user_profiles (id, user_id, age, height_cm, weight_kg, activity_level)
       VALUES ($id, $user_id, $age, $height_cm, $weight_kg, $activity_level)`,
      {
        $id: uuidv4(),
        $user_id: userId,
        $age: age || 28,
        $height_cm: height_cm || 175,
        $weight_kg: weight_kg || 70,
        $activity_level: activity_level || 'moderate'
      }
    );

    await db.run(
      `INSERT INTO nutrition_goals (id, user_id, daily_calories, protein_g, carbs_g, fat_g, water_ml)
       VALUES ($id, $user_id, 2150, 110, 240, 65, 2750)`,
      {
        $id: uuidv4(),
        $user_id: userId
      }
    );

    await db.run(
      'INSERT INTO user_settings (id, user_id) VALUES ($id, $user_id)',
      { $id: uuidv4(), $user_id: userId }
    );

    if (Array.isArray(dietary_preferences)) {
      for (const pref of dietary_preferences) {
        await db.run('INSERT INTO dietary_preferences (id, user_id, preference) VALUES ($id, $user_id, $pref)', {
          $id: uuidv4(),
          $user_id: userId,
          $pref: pref
        });
      }
    }

    const token = jwt.sign({ id: userId, email: normalizedEmail, name }, getJwtSecret(), { expiresIn: '7d' });

    res.status(201).json({
      token,
      user: { id: userId, email: normalizedEmail, name }
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Internal server error during registration' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const db = await getDb();
    const user = await db.get('SELECT * FROM users WHERE email = $email', { $email: normalizedEmail });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, getJwtSecret(), { expiresIn: '7d' });

    res.json({
      token,
      user: { id: user.id, email: user.email, name: user.name }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error during login' });
  }
});

// Current User info
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const db = await getDb();
    const user = await db.get('SELECT id, email, name, created_at FROM users WHERE id = $id', { $id: req.user.id });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const profile = (await db.get('SELECT * FROM user_profiles WHERE user_id = $id', { $id: req.user.id })) || {};
    const goals = (await db.get('SELECT * FROM nutrition_goals WHERE user_id = $id', { $id: req.user.id })) || {};
    const prefs = await db.query('SELECT preference FROM dietary_preferences WHERE user_id = $id', { $id: req.user.id });
    const allergens = await db.query('SELECT allergen, severity FROM allergens WHERE user_id = $id', { $id: req.user.id });

    res.json({
      user,
      profile,
      goals,
      dietary_preferences: prefs.map(p => p.preference),
      allergens
    });
  } catch (err) {
    console.error('Me error:', err);
    res.status(500).json({ error: 'Failed to retrieve profile' });
  }
});

// Delete authenticated user account (cascades profile, goals, meals, hydration, fasting, etc.)
router.delete('/account', authenticateToken, async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token || token === 'null' || token === 'undefined') {
      return res.status(401).json({ error: 'Authentication token required to delete account' });
    }

    const db = await getDb();
    const existing = await db.get('SELECT id FROM users WHERE id = $id', { $id: req.user.id });
    if (!existing) {
      return res.status(404).json({ error: 'User account not found' });
    }

    await db.run('DELETE FROM users WHERE id = $id', { $id: req.user.id });
    res.json({ message: 'User account deleted successfully' });
  } catch (err) {
    console.error('Delete account error:', err);
    res.status(500).json({ error: 'Failed to delete user account' });
  }
});

export default router;
