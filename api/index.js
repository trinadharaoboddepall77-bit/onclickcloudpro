// Example Vercel Serverless Function
export default function handler(req, res) {
  res.status(200).json({ 
    message: 'Cloud Clipboard API',
    version: '1.0.0',
    status: 'active'
  });
}
