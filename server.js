const express = require('express');
const cors = require('cors');
const { MongoClient, ObjectId } = require('mongodb');
require('dotenv').config();

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// MongoDB connection
let db;
const mongoClient = new MongoClient(process.env.MONGODB_URI);

async function connectDB() {
  try {
    await mongoClient.connect();
    db = mongoClient.db('cloudClipboard');
    console.log('✅ Connected to MongoDB Atlas!');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  }
}

// Auth routes
app.post('/api/auth', async (req, res) => {
  try {
    const { action, email, password, name } = req.body;
    const usersCollection = db.collection('users');

    if (action === 'signin') {
      const user = await usersCollection.findOne({ email });
      if (!user || user.password !== password) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
      res.json({
        success: true,
        user: { id: user._id.toString(), name: user.name, email: user.email }
      });
    } else if (action === 'signup') {
      const existingUser = await usersCollection.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ error: 'Email already exists' });
      }
      const result = await usersCollection.insertOne({
        name, email, password, createdAt: new Date()
      });
      res.status(201).json({
        success: true,
        user: { id: result.insertedId.toString(), name, email }
      });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Clips routes
app.get('/api/clips', async (req, res) => {
  try {
    const userId = req.headers['x-user-id'];
    const clips = await db.collection('clips')
      .find({ userId })
      .sort({ timestamp: -1 })
      .toArray();
    res.json({ clips });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/clips', async (req, res) => {
  try {
    const { userId, content, type, category } = req.body;
    const newClip = {
      userId, content, type, category,
      timestamp: new Date().toISOString(),
      favorite: false,
      createdAt: new Date()
    };
    const result = await db.collection('clips').insertOne(newClip);
    res.status(201).json({ success: true, clip: { ...newClip, _id: result.insertedId } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/clips', async (req, res) => {
  try {
    const { id, content, type, category, favorite } = req.body;
    const userId = req.headers['x-user-id'];
    
    const updateData = {};
    if (content !== undefined) updateData.content = content;
    if (type !== undefined) updateData.type = type;
    if (category !== undefined) updateData.category = category;
    if (favorite !== undefined) updateData.favorite = favorite;
    
    await db.collection('clips').updateOne(
      { _id: new ObjectId(id), userId },
      { $set: updateData }
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/clips', async (req, res) => {
  try {
    const { id } = req.query;
    const userId = req.headers['x-user-id'];
    await db.collection('clips').deleteOne({ _id: new ObjectId(id), userId });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Share routes
app.post('/api/share', async (req, res) => {
  try {
    const { clipId, content, type, category, shareCode, sharedBy, expiresAt } = req.body;
    await db.collection('sharedClips').insertOne({
      clipId, content, type, category, shareCode, sharedBy,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      createdAt: new Date()
    });
    res.status(201).json({ success: true, shareCode });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/share', async (req, res) => {
  try {
    const { code } = req.query;
    const sharedClip = await db.collection('sharedClips').findOne({ shareCode: code.toUpperCase() });
    
    if (!sharedClip) {
      return res.status(404).json({ error: 'Invalid share code' });
    }
    if (sharedClip.expiresAt && new Date(sharedClip.expiresAt) < new Date()) {
      return res.status(410).json({ error: 'Share code has expired' });
    }
    
    res.json({
      success: true,
      clip: {
        content: sharedClip.content,
        type: sharedClip.type,
        category: sharedClip.category,
        sharedBy: sharedClip.sharedBy,
        expiresAt: sharedClip.expiresAt
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📡 API available at http://localhost:${PORT}/api`);
  });
});
