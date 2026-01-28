# PropertySuite Backend API

## SOMANING KOLI - Samarth Developers Pro Pvt. Ltd.
### Property Management System Backend

---

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm

### Installation
```bash
cd property-suite-backend
npm install
```

### Start Server
```bash
npm start
# or
node server.js
```

The server will start on `http://localhost:5000`

---

## 🔐 Default Admin Account

- **Username:** `admin`
- **Password:** `admin@123`
- **Role:** Admin
- **Name:** Somaning Pirappa Koli
- **Mobile:** 8421203314

---

## 📡 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user

### Dashboard
- `GET /api/dashboard/stats` - Dashboard statistics
- `GET /api/dashboard/revenue` - Revenue analytics
- `GET /api/dashboard/agents` - Agent performance

### Plot Management
- `GET /api/plots` - Get all plots
- `POST /api/plots` - Create new plot
- `GET /api/plots/:id` - Get plot by ID
- `PUT /api/plots/:id` - Update plot
- `DELETE /api/plots/:id` - Delete plot
- `POST /api/plots/:id/memo` - Generate PDF memo

### Agents
- `GET /api/agents` - Get all agents
- `POST /api/agents` - Create new agent
- `PUT /api/agents/:id` - Update agent
- `DELETE /api/agents/:id` - Delete agent

### GST Bills
- `GET /api/gst` - Get all GST bills
- `POST /api/gst` - Create new GST bill
- `PUT /api/gst/:id` - Update GST bill

### Reminders
- `GET /api/reminders` - Get all reminders
- `POST /api/reminders` - Create new reminder
- `PUT /api/reminders/:id` - Update reminder

### Messages
- `GET /api/messages` - Get all messages
- `POST /api/messages` - Create new message
- `POST /api/messages/:id/send` - Send message

### Reports
- `GET /api/reports/sales` - Sales reports
- `GET /api/reports/agent-commission` - Agent commission reports
- `GET /api/reports/profit-loss` - Profit/Loss reports

### Users (Admin only)
- `GET /api/users` - Get all users
- `POST /api/users` - Create new user
- `PUT /api/users/:id/status` - Update user status

---

## 🗄️ Database Schema

### Tables
- **users** - System users (Admin, Accountant, Agent)
- **plots** - Plot/property information
- **agents** - Agent details and commission info
- **agent_plots** - Agent-plot relationships
- **gst_bills** - GST billing information
- **reminders** - Customer reminders
- **messages** - Bulk messaging system

---

## 📁 File Structure

```
property-suite-backend/
├── server.js              # Main server file
├── package.json           # Dependencies
├── database/
│   ├── init.js            # Database initialization
│   └── property_suite.db  # SQLite database
├── routes/
│   ├── auth.js           # Authentication routes
│   ├── dashboard.js      # Dashboard routes
│   ├── plots.js          # Plot management routes
│   ├── agents.js         # Agent management routes
│   ├── gst.js           # GST billing routes
│   ├── reminders.js     # Reminders routes
│   ├── messages.js      # Messaging routes
│   ├── reports.js       # Reports routes
│   └── users.js         # User management routes
├── middleware/
│   └── auth.js          # Authentication middleware
├── uploads/             # File uploads directory
└── pdfs/               # Generated PDF memos
```

---

## 🔒 Security Features

- JWT Authentication
- Password hashing with bcryptjs
- Rate limiting
- CORS protection
- Helmet security headers
- Input validation
- File upload restrictions

---

## 📄 PDF Generation

The system generates bilingual (English/Marathi) PDF memos for:
- Plot purchase transactions
- Plot sale transactions
- Agent commission slips

Features:
- Company branding
- Digital signatures
- Photo attachments
- Profit/loss calculations

---

## 🌐 Environment Variables

Create `.env` file:
```
NODE_ENV=development
PORT=5000
JWT_SECRET=your-super-secret-jwt-key
COMPANY_NAME=SOMANING KOLI
MONGODB_URI=mongodb://localhost:27017/property_suite
FRONTEND_URL=http://localhost:3000,http://localhost:3001
```

### Required Environment Variables for Production:
- `NODE_ENV` - Set to `production`
- `PORT` - Server port (Render sets this automatically)
- `MONGODB_URI` - MongoDB connection string (use MongoDB Atlas for production)
- `JWT_SECRET` - Strong random string for JWT token signing
- `COMPANY_NAME` - Your company name
- `FRONTEND_URL` - Comma-separated list of allowed frontend URLs for CORS

---

## 🚀 Deployment on Render

### Prerequisites
1. GitHub account with your code pushed to: `https://github.com/AishD130/property-backend`
2. MongoDB Atlas account (free tier available) or MongoDB connection string
3. Render account (free tier available)

### Step-by-Step Deployment

#### 1. Set up MongoDB Atlas (if not already done)
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Create a database user
4. Whitelist IP address `0.0.0.0/0` (allows all IPs - for Render)
5. Get your connection string: `mongodb+srv://username:password@cluster.mongodb.net/property_suite?retryWrites=true&w=majority`

#### 2. Deploy on Render

**Option A: Using render.yaml (Recommended)**
1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click "New +" → "Blueprint"
3. Connect your GitHub repository: `AishD130/property-backend`
4. Render will automatically detect `render.yaml` and configure the service
5. Add environment variables in Render dashboard:
   - `MONGODB_URI` - Your MongoDB Atlas connection string
   - `JWT_SECRET` - Generate a strong random string (e.g., use `openssl rand -base64 32`)
   - `FRONTEND_URL` - Your frontend URL(s), comma-separated
   - `COMPANY_NAME` - SOMANING KOLI (or your company name)
6. Click "Apply" to deploy

**Option B: Manual Setup**
1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click "New +" → "Web Service"
3. Connect your GitHub repository: `AishD130/property-backend`
4. Configure:
   - **Name:** property-backend
   - **Environment:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Plan:** Free
5. Add environment variables:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = Your MongoDB Atlas connection string
   - `JWT_SECRET` = Strong random string
   - `FRONTEND_URL` = Your frontend URL(s)
   - `COMPANY_NAME` = SOMANING KOLI
6. Click "Create Web Service"

#### 3. After Deployment
- Your backend will be available at: `https://property-backend.onrender.com` (or your custom domain)
- Health check: `https://property-backend.onrender.com/api/health`
- Test endpoint: `https://property-backend.onrender.com/api/test`

### Important Notes for Render Free Tier:
- ⚠️ Services on free tier spin down after 15 minutes of inactivity
- First request after spin-down may take 30-60 seconds (cold start)
- Consider upgrading to paid plan for production use
- File uploads are stored in `/uploads` directory (ephemeral on free tier - consider using cloud storage)

### Environment Variables for Render:
```
NODE_ENV=production
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/property_suite?retryWrites=true&w=majority
JWT_SECRET=your-strong-random-secret-key-here
FRONTEND_URL=https://your-frontend.onrender.com
COMPANY_NAME=SOMANING KOLI
```

---

## 🧪 Testing

Health check: `http://localhost:5000/api/health`

Test all endpoints:
```bash
node test-api.js
```

---

## 📝 Notes

- Database is automatically initialized on first run
- File uploads are stored in `/uploads` directory
- Generated PDFs are stored in `/pdfs` directory
- All dates are in ISO format
- Currency amounts are in INR (Indian Rupees)

---

## 🆘 Support

For technical support contact: **8421203314**

**Company:** SOMANING KOLI – Samarth Developers Pro Pvt. Ltd.