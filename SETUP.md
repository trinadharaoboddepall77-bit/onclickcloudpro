# Cloud Clipboard - Setup Guide

## Project Structure

```
├── api/              (Vercel serverless functions)
│   ├── index.js      (API health check)
│   └── clips.js      (Clips endpoint)
│
├── backend/          (Original Express code - kept for reference)
│   ├── index-original.html  (Original single-file app)
│   └── README.md
│
├── frontend/         (React app)
│   ├── src/
│   │   ├── components/
│   │   │   ├── Auth.jsx         (Authentication component)
│   │   │   ├── MainApp.jsx      (Main application)
│   │   │   ├── ThemeToggle.jsx  (Dark/Light theme switcher)
│   │   │   └── Notification.jsx (Toast notifications)
│   │   ├── styles/
│   │   │   ├── variables.css    (CSS variables & theme)
│   │   │   └── index.css        (Global styles)
│   │   ├── App.jsx              (Root component)
│   │   └── main.jsx             (Entry point)
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── package.json      (Root package file)
├── vercel.json       (Vercel deployment config)
├── .gitignore
└── README.md

## Quick Start

### 1. Install Dependencies

```bash
# Install root dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### 2. Development

```bash
# Start development server (runs from frontend directory)
npm run dev
```

The app will be available at `http://localhost:5173`

### 3. Build for Production

```bash
# Build frontend
cd frontend
npm run build
```

### 4. Deploy to Vercel

```bash
# Install Vercel CLI (if not already installed)
npm install -g vercel

# Deploy
vercel
```

## Features

- ✅ React 18 + Vite
- ✅ Dark/Light theme with system preference detection
- ✅ Component-based architecture
- ✅ CSS variables for theming
- ✅ Responsive design
- ✅ Ready for Vercel deployment
- ✅ Serverless API functions

## Demo Credentials

- **Email:** demo@example.com
- **Password:** demo123

## Next Steps

To add full functionality from the original app, you can:
1. Add clip creation modal
2. Implement image upload
3. Add share functionality
4. Connect to a real backend/database
5. Add authentication with a service like Auth0 or Firebase

## Tech Stack

- **Frontend:** React 18, Vite
- **Styling:** CSS Variables, Custom CSS
- **API:** Vercel Serverless Functions
- **Deployment:** Vercel

## Author

tarun (trinadharaoboddepall77-bit)
