import clientPromise from './lib/mongodb';
import { ObjectId } from 'mongodb';

export default async function handler(req, res) {
  try {
    const client = await clientPromise;
    const db = client.db('cloudClipboard');
    const clipsCollection = db.collection('clips');
    
    // Get user from headers or body
    const userId = req.headers['x-user-id'] || req.body?.userId;
    
    if (!userId) {
      return res.status(401).json({ error: 'User ID required' });
    }

    if (req.method === 'GET') {
      // Get all clips for user
      const clips = await clipsCollection
        .find({ userId })
        .sort({ timestamp: -1 })
        .toArray();
      
      res.status(200).json({ clips });
      
    } else if (req.method === 'POST') {
      // Create new clip
      const { content, type, category } = req.body;
      
      const newClip = {
        userId,
        content,
        type,
        category,
        timestamp: new Date().toISOString(),
        favorite: false,
        createdAt: new Date()
      };
      
      const result = await clipsCollection.insertOne(newClip);
      
      res.status(201).json({ 
        success: true,
        clip: { ...newClip, _id: result.insertedId }
      });
      
    } else if (req.method === 'PUT') {
      // Update clip
      const { id, content, type, category, favorite } = req.body;
      
      const updateData = {};
      if (content !== undefined) updateData.content = content;
      if (type !== undefined) updateData.type = type;
      if (category !== undefined) updateData.category = category;
      if (favorite !== undefined) updateData.favorite = favorite;
      
      const result = await clipsCollection.updateOne(
        { _id: new ObjectId(id), userId },
        { $set: updateData }
      );
      
      if (result.matchedCount === 0) {
        return res.status(404).json({ error: 'Clip not found' });
      }
      
      res.status(200).json({ success: true });
      
    } else if (req.method === 'DELETE') {
      // Delete clip
      const { id } = req.query;
      
      const result = await clipsCollection.deleteOne({
        _id: new ObjectId(id),
        userId
      });
      
      if (result.deletedCount === 0) {
        return res.status(404).json({ error: 'Clip not found' });
      }
      
      res.status(200).json({ success: true });
      
    } else {
      res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
