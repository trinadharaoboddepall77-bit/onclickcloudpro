import clientPromise from './lib/mongodb';
import { ObjectId } from 'mongodb';

export default async function handler(req, res) {
  try {
    const client = await clientPromise;
    const db = client.db('cloudClipboard');
    const usersCollection = db.collection('users');

    if (req.method === 'POST') {
      const { action, email, password, name } = req.body;

      if (action === 'signin') {
        // Sign in
        const user = await usersCollection.findOne({ email });
        
        if (!user || user.password !== password) {
          return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        res.status(200).json({
          success: true,
          user: {
            id: user._id.toString(),
            name: user.name,
            email: user.email
          }
        });
        
      } else if (action === 'signup') {
        // Sign up
        const existingUser = await usersCollection.findOne({ email });
        
        if (existingUser) {
          return res.status(400).json({ error: 'Email already exists' });
        }
        
        const newUser = {
          name,
          email,
          password,
          createdAt: new Date()
        };
        
        const result = await usersCollection.insertOne(newUser);
        
        res.status(201).json({
          success: true,
          user: {
            id: result.insertedId.toString(),
            name: newUser.name,
            email: newUser.email
          }
        });
        
      } else {
        res.status(400).json({ error: 'Invalid action' });
      }
    } else {
      res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Auth error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
