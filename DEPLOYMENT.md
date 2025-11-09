# Cloud Clipboard - MongoDB & Vercel Deployment Guide

## 📋 Prerequisites

1. MongoDB Atlas account
2. Vercel account
3. Git repository (GitHub, GitLab, or Bitbucket)

## 🗄️ Step 1: Set Up MongoDB Atlas

### 1.1 Create a MongoDB Cluster

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign in or create an account
3. Click "Build a Database"
4. Choose **FREE** tier (M0 Sandbox)
5. Select your preferred **Cloud Provider** and **Region**
6. Name your cluster (e.g., `cloudclipboard`)
7. Click "Create"

### 1.2 Configure Database Access

1. In the left sidebar, click **Database Access**
2. Click **Add New Database User**
3. Choose **Password** authentication
4. Set username and password (save these!)
5. Set privileges to **Read and write to any database**
6. Click **Add User**

### 1.3 Configure Network Access

1. In the left sidebar, click **Network Access**
2. Click **Add IP Address**
3. Click **Allow Access from Anywhere** (0.0.0.0/0)
   - For production, restrict to Vercel IPs
4. Click **Confirm**

### 1.4 Get Connection String

1. Click **Database** in the left sidebar
2. Click **Connect** on your cluster
3. Choose **Connect your application**
4. Copy the connection string:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
5. Replace `<username>` and `<password>` with your credentials
6. Add database name: `cloudClipboard`
   ```
   mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/cloudClipboard?retryWrites=true&w=majority
   ```

## 🚀 Step 2: Deploy to Vercel

### 2.1 Push Code to Git

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit with MongoDB integration"

# Add remote repository
git remote add origin https://github.com/trinadharaoboddepall77-bit/cloud-clipboard.git

# Push to GitHub
git push -u origin main
```

### 2.2 Deploy on Vercel

1. Go to [Vercel](https://vercel.com)
2. Click **Add New** → **Project**
3. Import your Git repository
4. Configure project:
   - **Framework Preset:** Vite
   - **Root Directory:** `./`
   - **Build Command:** `cd frontend && npm install && npm run build`
   - **Output Directory:** `frontend/dist`

### 2.3 Add Environment Variables

1. In Vercel project settings, go to **Environment Variables**
2. Add the following:
   ```
   Name: MONGODB_URI
   Value: mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/cloudClipboard?retryWrites=true&w=majority
   ```
3. Select all environments (Production, Preview, Development)
4. Click **Save**

### 2.4 Deploy

1. Click **Deploy**
2. Wait for deployment to complete
3. Your app will be live at: `https://your-project.vercel.app`

## 🔧 Local Development with MongoDB

### 3.1 Create .env File

```bash
# In project root
cp .env.example .env
```

Edit `.env` and add your MongoDB connection string:
```
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/cloudClipboard?retryWrites=true&w=majority
```

### 3.2 Install Dependencies

```bash
# Install root dependencies (MongoDB driver)
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### 3.3 Run Development Server

```bash
# Start frontend dev server
npm run dev
```

For local API testing, you'll need to run Vercel dev:
```bash
npm install -g vercel
vercel dev
```

## 📊 Database Collections

The app creates these collections automatically:

1. **users** - User accounts
   ```javascript
   {
     _id: ObjectId,
     name: String,
     email: String,
     password: String,
     createdAt: Date
   }
   ```

2. **clips** - User clips
   ```javascript
   {
     _id: ObjectId,
     userId: String,
     content: String,
     type: String, // 'text' | 'url' | 'code' | 'image'
     category: String,
     favorite: Boolean,
     timestamp: String,
     createdAt: Date
   }
   ```

3. **sharedClips** - Shared clips
   ```javascript
   {
     _id: ObjectId,
     clipId: String,
     shareCode: String,
     content: String,
     type: String,
     category: String,
     sharedBy: String,
     expiresAt: Date | null,
     createdAt: Date
   }
   ```

## 🔒 Security Best Practices

1. **Never commit .env file** - Already in .gitignore
2. **Use strong passwords** for MongoDB users
3. **Restrict IP addresses** in production (not 0.0.0.0/0)
4. **Enable 2FA** on MongoDB Atlas
5. **Rotate credentials** regularly
6. **Use environment variables** for all secrets

## 🐛 Troubleshooting

### MongoDB Connection Issues

```
Error: Could not connect to MongoDB
```
**Solution:** Check connection string, username, password, and network access

### Vercel Deployment Fails

```
Error: Build failed
```
**Solution:** Check build logs, ensure all dependencies are in package.json

### API Routes Not Working

```
Error: 404 on /api/*
```
**Solution:** Verify vercel.json routing configuration

## 📱 Testing Your Deployment

1. Visit your Vercel URL
2. Create a new account
3. Add a clip
4. Share a clip and test the share code
5. Try accessing shared clip

## 🎉 Success!

Your Cloud Clipboard is now live with MongoDB and Vercel!

**Live URL:** `https://your-project.vercel.app`
**Database:** MongoDB Atlas
**API:** Vercel Serverless Functions

## 📞 Support

- MongoDB Atlas Docs: https://docs.atlas.mongodb.com
- Vercel Docs: https://vercel.com/docs
- Issues: Create an issue in your GitHub repo
