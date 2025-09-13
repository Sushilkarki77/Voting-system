const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware
app.use(cors());
app.use(express.json());

// Database file paths
const DB_PATH = path.join(__dirname, 'data');
const USERS_FILE = path.join(DB_PATH, 'users.json');
const FEATURES_FILE = path.join(DB_PATH, 'features.json');

// Initialize database
async function initDB() {
  try {
    await fs.mkdir(DB_PATH, { recursive: true });
    
    // Initialize users.json if it doesn't exist
    try {
      await fs.access(USERS_FILE);
    } catch {
      await fs.writeFile(USERS_FILE, JSON.stringify([]));
    }
    
    // Initialize features.json if it doesn't exist
    try {
      await fs.access(FEATURES_FILE);
    } catch {
      const initialFeatures = [
        {
          id: 1,
          title: "Dark Mode Support",
          description: "Add a dark theme option for better user experience in low light",
          authorId: "system",
          authorUsername: "system",
          votes: 5,
          voters: ["demo_user1", "demo_user2"],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 2,
          title: "Mobile App",
          description: "Create a native mobile application for iOS and Android",
          authorId: "system",
          authorUsername: "system",
          votes: 8,
          voters: ["demo_user1", "demo_user3"],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];
      await fs.writeFile(FEATURES_FILE, JSON.stringify(initialFeatures, null, 2));
    }
    
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Failed to initialize database:', error);
    process.exit(1);
  }
}

// Database helper functions
async function readUsers() {
  try {
    const data = await fs.readFile(USERS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading users:', error);
    return [];
  }
}

async function writeUsers(users) {
  try {
    await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
  } catch (error) {
    console.error('Error writing users:', error);
    throw error;
  }
}

async function readFeatures() {
  try {
    const data = await fs.readFile(FEATURES_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading features:', error);
    return [];
  }
}

async function writeFeatures(features) {
  try {
    await fs.writeFile(FEATURES_FILE, JSON.stringify(features, null, 2));
  } catch (error) {
    console.error('Error writing features:', error);
    throw error;
  }
}

// Authentication middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
}

// Auth Routes

// Register user
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validation
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Username, email, and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    const users = await readUsers();
    
    // Check if user already exists
    if (users.find(user => user.email === email || user.username === username)) {
      return res.status(400).json({ error: 'User with this email or username already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = {
      id: Date.now().toString(),
      username,
      email,
      password: hashedPassword,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    await writeUsers(users);

    // Generate JWT token
    const token = jwt.sign(
      { userId: newUser.id, username: newUser.username, email: newUser.email },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Login user
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const users = await readUsers();
    const user = users.find(u => u.email === email);

    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, username: user.username, email: user.email },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Verify token
app.get('/api/auth/verify', authenticateToken, (req, res) => {
  res.json({
    message: 'Token is valid',
    user: {
      id: req.user.userId,
      username: req.user.username,
      email: req.user.email
    }
  });
});

// Feature Routes

// Get all features
app.get('/api/features', async (req, res) => {
  try {
    const features = await readFeatures();
    
    // Sort by votes (descending) and then by creation date (newest first)
    const sortedFeatures = features.sort((a, b) => {
      if (b.votes !== a.votes) {
        return b.votes - a.votes;
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    res.json({
      message: 'Features retrieved successfully',
      features: sortedFeatures
    });
  } catch (error) {
    console.error('Error fetching features:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create new feature
app.post('/api/features', authenticateToken, async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Feature title is required' });
    }

    const features = await readFeatures();
    
    // Check if feature with same title already exists (case-insensitive)
    const existingFeature = features.find(f => 
      f.title.toLowerCase() === title.trim().toLowerCase()
    );
    
    if (existingFeature) {
      return res.status(400).json({ error: 'A feature with this title already exists' });
    }

    const newFeature = {
      id: Math.max(...features.map(f => f.id), 0) + 1,
      title: title.trim(),
      description: description ? description.trim() : '',
      authorId: req.user.userId,
      authorUsername: req.user.username,
      votes: 0,
      voters: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    features.push(newFeature);
    await writeFeatures(features);

    res.status(201).json({
      message: 'Feature created successfully',
      feature: newFeature
    });
  } catch (error) {
    console.error('Error creating feature:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Upvote/downvote feature
app.post('/api/features/:id/vote', authenticateToken, async (req, res) => {
  try {
    const featureId = parseInt(req.params.id);
    const userId = req.user.userId;

    if (isNaN(featureId)) {
      return res.status(400).json({ error: 'Invalid feature ID' });
    }

    const features = await readFeatures();
    const featureIndex = features.findIndex(f => f.id === featureId);

    if (featureIndex === -1) {
      return res.status(404).json({ error: 'Feature not found' });
    }

    const feature = features[featureIndex];

    // ✅ Prevent self-upvote
    if (feature.ownerId === userId) {
      return res.status(403).json({ error: "You cannot upvote your own feature" });
    }
    
    // Check if user has already voted
    const hasVoted = feature.voters.includes(userId);

    if (hasVoted) {
      // Remove vote
      feature.voters = feature.voters.filter(id => id !== userId);
      feature.votes = Math.max(0, feature.votes - 1);
    } else {
      // Add vote
      feature.voters.push(userId);
      feature.votes += 1;
    }

    feature.updatedAt = new Date().toISOString();
    features[featureIndex] = feature;
    
    await writeFeatures(features);

    res.json({
      message: hasVoted ? 'Vote removed successfully' : 'Vote added successfully',
      feature: feature,
      hasVoted: !hasVoted
    });
  } catch (error) {
    console.error('Error voting on feature:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single feature
app.get('/api/features/:id', async (req, res) => {
  try {
    const featureId = parseInt(req.params.id);

    if (isNaN(featureId)) {
      return res.status(400).json({ error: 'Invalid feature ID' });
    }

    const features = await readFeatures();
    const feature = features.find(f => f.id === featureId);

    if (!feature) {
      return res.status(404).json({ error: 'Feature not found' });
    }

    res.json({
      message: 'Feature retrieved successfully',
      feature: feature
    });
  } catch (error) {
    console.error('Error fetching feature:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    message: 'Feature Voting API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
async function startServer() {
  try {
    await initDB();
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📚 API Documentation:`);
      console.log(`   Health Check: GET /api/health`);
      console.log(`   Register: POST /api/auth/register`);
      console.log(`   Login: POST /api/auth/login`);
      console.log(`   Verify Token: GET /api/auth/verify`);
      console.log(`   Get Features: GET /api/features`);
      console.log(`   Create Feature: POST /api/features`);
      console.log(`   Vote on Feature: POST /api/features/:id/vote`);
      console.log(`   Get Single Feature: GET /api/features/:id`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();