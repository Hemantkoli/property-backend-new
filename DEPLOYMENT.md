# 🚀 Deployment Guide for Render

This guide will help you deploy the PropertySuite Backend to Render (free tier).

## Prerequisites

1. ✅ GitHub repository: `https://github.com/AishD130/property-backend`
2. ✅ MongoDB Atlas account (free tier available)
3. ✅ Render account (sign up at https://render.com)

---

## Step 1: Set Up MongoDB Atlas

1. **Create MongoDB Atlas Account**
   - Go to https://www.mongodb.com/cloud/atlas
   - Sign up for free (M0 Sandbox cluster is free)

2. **Create a Cluster**
   - Choose a cloud provider (AWS, Google Cloud, or Azure)
   - Select a region closest to you
   - Choose "M0 Sandbox" (Free tier)
   - Click "Create Cluster"

3. **Create Database User**
   - Go to "Database Access" → "Add New Database User"
   - Choose "Password" authentication
   - Username: `property-admin` (or your choice)
   - Password: Generate a strong password (save it!)
   - Database User Privileges: "Atlas admin" or "Read and write to any database"
   - Click "Add User"

4. **Whitelist IP Address**
   - Go to "Network Access" → "Add IP Address"
   - Click "Allow Access from Anywhere" (adds `0.0.0.0/0`)
   - This allows Render to connect to your database

5. **Get Connection String**
   - Go to "Database" → "Connect"
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database user password
   - Replace `<dbname>` with `property_suite`
   - Example: `mongodb+srv://property-admin:YourPassword@cluster0.xxxxx.mongodb.net/property_suite?retryWrites=true&w=majority`

---

## Step 2: Deploy on Render

### Option A: Using Blueprint (render.yaml) - Recommended

1. **Push Code to GitHub**
   ```bash
   git add .
   git commit -m "Add Render deployment configuration"
   git push origin main
   ```

2. **Create Blueprint on Render**
   - Go to https://dashboard.render.com
   - Click "New +" → "Blueprint"
   - Connect your GitHub account if not already connected
   - Select repository: `AishD130/property-backend`
   - Click "Apply"

3. **Configure Environment Variables**
   - In the Render dashboard, go to your service
   - Navigate to "Environment" tab
   - Add these variables:
     ```
     NODE_ENV=production
     MONGODB_URI=mongodb+srv://property-admin:YourPassword@cluster0.xxxxx.mongodb.net/property_suite?retryWrites=true&w=majority
     JWT_SECRET=your-very-strong-random-secret-key-here
     FRONTEND_URL=https://your-frontend-url.com
     COMPANY_NAME=SOMANING KOLI
     ```
   - **Generate JWT_SECRET**: Use a strong random string
     - Online: https://randomkeygen.com/
     - Or command: `openssl rand -base64 32`

4. **Deploy**
   - Click "Save Changes"
   - Render will automatically build and deploy
   - Wait for deployment to complete (5-10 minutes)

### Option B: Manual Setup

1. **Create Web Service**
   - Go to https://dashboard.render.com
   - Click "New +" → "Web Service"
   - Connect GitHub repository: `AishD130/property-backend`

2. **Configure Service**
   - **Name:** `property-backend`
   - **Environment:** `Node`
   - **Region:** Choose closest to you
   - **Branch:** `main` (or your default branch)
   - **Root Directory:** Leave empty (root of repo)
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Plan:** `Free`

3. **Add Environment Variables**
   - Click "Advanced" → "Add Environment Variable"
   - Add all variables from Option A above

4. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment (5-10 minutes)

---

## Step 3: Verify Deployment

1. **Check Deployment Status**
   - In Render dashboard, wait for "Live" status
   - Your service URL: `https://property-backend.onrender.com`

2. **Test Health Endpoint**
   ```bash
   curl https://property-backend.onrender.com/api/health
   ```
   Should return:
   ```json
   {
     "status": "OK",
     "message": "PropertySuite Backend API is running",
     "company": "SOMANING KOLI",
     "database": "MongoDB",
     "timestamp": "..."
   }
   ```

3. **Test API Endpoint**
   ```bash
   curl https://property-backend.onrender.com/api/test
   ```

---

## Step 4: Update Frontend

Update your frontend API base URL to:
```
https://property-backend.onrender.com
```

Make sure to add your frontend URL to `FRONTEND_URL` environment variable in Render for CORS to work.

---

## Troubleshooting

### Service Won't Start
- Check Render logs: Dashboard → Your Service → "Logs"
- Common issues:
  - Missing environment variables
  - MongoDB connection string incorrect
  - Port configuration (should use `process.env.PORT`)

### Database Connection Failed
- Verify MongoDB Atlas IP whitelist includes `0.0.0.0/0`
- Check connection string format
- Verify database user credentials

### CORS Errors
- Add your frontend URL to `FRONTEND_URL` environment variable
- Format: `https://your-frontend.com` or comma-separated for multiple

### Service Spins Down (Free Tier)
- Free tier services spin down after 15 minutes of inactivity
- First request after spin-down takes 30-60 seconds
- This is normal for free tier

---

## Environment Variables Reference

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `NODE_ENV` | Yes | Environment | `production` |
| `PORT` | No | Server port | Auto-set by Render |
| `MONGODB_URI` | Yes | MongoDB connection | `mongodb+srv://...` |
| `JWT_SECRET` | Yes | JWT signing key | Random string |
| `FRONTEND_URL` | Yes | Frontend URL(s) | `https://app.com` |
| `COMPANY_NAME` | No | Company name | `SOMANING KOLI` |

---

## Next Steps

1. ✅ Set up custom domain (optional, paid feature)
2. ✅ Configure SSL (automatic on Render)
3. ✅ Set up monitoring and alerts
4. ✅ Consider upgrading to paid plan for production

---

## Support

- Render Docs: https://render.com/docs
- MongoDB Atlas Docs: https://docs.atlas.mongodb.com
- Backend Issues: Check server logs in Render dashboard

---

**Your Backend URL:** `https://property-backend.onrender.com`  
**Health Check:** `https://property-backend.onrender.com/api/health`
