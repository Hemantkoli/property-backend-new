# ⚡ Quick Start: Deploy to Render

## 🎯 Quick Checklist

- [ ] Push code to GitHub: `https://github.com/AishD130/property-backend`
- [ ] Set up MongoDB Atlas (get connection string)
- [ ] Deploy on Render
- [ ] Add environment variables
- [ ] Test your API

---

## 📋 Environment Variables to Set in Render

Go to Render Dashboard → Your Service → Environment → Add:

```
NODE_ENV=production
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/property_suite?retryWrites=true&w=majority
JWT_SECRET=<generate-strong-random-string>
FRONTEND_URL=https://your-frontend-url.com
COMPANY_NAME=SOMANING KOLI
```

**Generate JWT_SECRET:** https://randomkeygen.com/ (use CodeIgniter Encryption Keys)

---

## 🚀 Deployment Steps

### 1. GitHub Setup
```bash
# Make sure all files are committed
git add .
git commit -m "Ready for Render deployment"
git push origin main
```

### 2. Render Setup

**Method 1: Blueprint (Easiest)**
1. Go to https://dashboard.render.com
2. Click "New +" → "Blueprint"
3. Connect repo: `AishD130/property-backend`
4. Add environment variables (see above)
5. Click "Apply"

**Method 2: Manual**
1. Go to https://dashboard.render.com
2. Click "New +" → "Web Service"
3. Connect repo: `AishD130/property-backend`
4. Settings:
   - Build: `npm install`
   - Start: `npm start`
   - Plan: Free
5. Add environment variables
6. Deploy

### 3. MongoDB Atlas Setup
1. Create cluster at https://www.mongodb.com/cloud/atlas
2. Create database user
3. Whitelist IP: `0.0.0.0/0` (allows Render)
4. Get connection string
5. Add to Render as `MONGODB_URI`

---

## ✅ Test Your Deployment

After deployment completes:

```bash
# Health check
curl https://property-backend.onrender.com/api/health

# Test endpoint
curl https://property-backend.onrender.com/api/test
```

---

## 🔗 Your URLs

- **Backend:** `https://property-backend.onrender.com`
- **Health:** `https://property-backend.onrender.com/api/health`
- **API Base:** `https://property-backend.onrender.com/api`

---

## ⚠️ Important Notes

1. **Free Tier Limitations:**
   - Service spins down after 15 min inactivity
   - First request after spin-down: 30-60 sec delay
   - Consider paid plan for production

2. **File Uploads:**
   - `/uploads` directory is ephemeral on free tier
   - Files are lost on restart
   - Consider cloud storage (AWS S3, Cloudinary) for production

3. **CORS:**
   - Add your frontend URL to `FRONTEND_URL` env var
   - Multiple URLs: comma-separated

---

## 📚 Full Documentation

See `DEPLOYMENT.md` for detailed instructions.

---

## 🆘 Need Help?

- Check Render logs: Dashboard → Service → Logs
- Check MongoDB Atlas connection
- Verify all environment variables are set
- See `DEPLOYMENT.md` for troubleshooting
