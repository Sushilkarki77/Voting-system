const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { readUsers, writeUsers } = require('../config/db');
const { JWT_SECRET } = require('../middleware/authMiddleware');

async function register(req, res) {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) return res.status(400).json({ error: 'All fields required' });

    const users = await readUsers();
    if (users.find(u => u.email === email || u.username === username)) return res.status(400).json({ error: 'User exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = { id: Date.now().toString(), username, email, password: hashedPassword, createdAt: new Date().toISOString() };
    users.push(newUser);
    await writeUsers(users);

    const token = jwt.sign({ userId: newUser.id, username }, JWT_SECRET, { expiresIn: '24h' });
    res.status(201).json({ message: 'User registered', token, user: { id: newUser.id, username, email } });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    const users = await readUsers();
    const user = users.find(u => u.email === email);
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(400).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ message: 'Login successful', token, user: { id: user.id, username: user.username, email: user.email } });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
}

function verify(req, res) {
  res.json({ message: 'Token valid', user: req.user });
}

module.exports = { register, login, verify };
