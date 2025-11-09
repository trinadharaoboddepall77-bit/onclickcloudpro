import clientPromise from './lib/mongodb';

export default async function handler(req, res) {
  try {
    const client = await clientPromise;
    const db = client.db('cloudClipboard');
    const sharedClipsCollection = db.collection('sharedClips');

    if (req.method === 'POST') {
      // Create share code
      const { clipId, content, type, category, shareCode, sharedBy, expiresAt } = req.body;
      
      const sharedClip = {
        clipId,
        content,
        type,
        category,
        shareCode,
        sharedBy,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        createdAt: new Date()
      };
      
      await sharedClipsCollection.insertOne(sharedClip);
      
      res.status(201).json({ success: true, shareCode });
      
    } else if (req.method === 'GET') {
      // Access shared clip
      const { code } = req.query;
      
      if (!code) {
        return res.status(400).json({ error: 'Share code required' });
      }
      
      const sharedClip = await sharedClipsCollection.findOne({ shareCode: code.toUpperCase() });
      
      if (!sharedClip) {
        return res.status(404).json({ error: 'Invalid share code' });
      }
      
      // Check expiration
      if (sharedClip.expiresAt && new Date(sharedClip.expiresAt) < new Date()) {
        return res.status(410).json({ error: 'Share code has expired' });
      }
      
      res.status(200).json({
        success: true,
        clip: {
          content: sharedClip.content,
          type: sharedClip.type,
          category: sharedClip.category,
          sharedBy: sharedClip.sharedBy,
          expiresAt: sharedClip.expiresAt
        }
      });
      
    } else {
      res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Share error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
