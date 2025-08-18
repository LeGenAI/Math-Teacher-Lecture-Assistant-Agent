# 🚀 Railway Deployment Guide

Math Teacher Lecture Assistant Agent deployment instructions for Railway.

## 📋 Prerequisites

1. **Railway Account**: Sign up at [railway.app](https://railway.app)
2. **Railway CLI**: Install via `npm install -g @railway/cli`
3. **Git Repository**: Ensure your code is committed to Git
4. **Environment Variables**: Prepare your production environment variables

## 🔧 Pre-Deployment Setup

### 1. Install Railway CLI
```bash
npm install -g @railway/cli
railway login
```

### 2. Environment Variables Setup
Copy `.env.example` to create your production environment:

**Required Variables:**
- `TEACHER_AUTH_SECRET`: Secure JWT secret (use a strong, random string)
- `TEACHER_USERNAME`: Teacher login username
- `TEACHER_PASSWORD`: Secure teacher password
- `NODE_ENV`: Set to "production"
- `NEXT_TELEMETRY_DISABLED`: Set to "1"

**Optional AI API Keys:**
- `OPENAI_API_KEY`: For GPT-4 content generation
- `UPSTAGE_API_KEY`: For alternative AI models
- `HF_TOKEN`: Hugging Face token
- `STABILITY_API_KEY`: For image generation
- `AAI_API_KEY`: Assembly AI for transcription

## 🚀 Deployment Steps

### Method 1: Deploy from GitHub Repository

1. **Connect Repository to Railway:**
   ```bash
   railway login
   railway link
   ```

2. **Set Environment Variables:**
   ```bash
   railway variables set TEACHER_AUTH_SECRET="your-super-secure-jwt-secret-change-this"
   railway variables set TEACHER_USERNAME="teacher"
   railway variables set TEACHER_PASSWORD="your-secure-password"
   railway variables set NODE_ENV="production"
   railway variables set NEXT_TELEMETRY_DISABLED="1"
   ```

3. **Deploy:**
   ```bash
   railway up
   ```

### Method 2: Deploy from Local Directory

1. **Initialize Railway Project:**
   ```bash
   railway login
   railway init
   ```

2. **Set Environment Variables:**
   ```bash
   railway variables set TEACHER_AUTH_SECRET="your-super-secure-jwt-secret"
   railway variables set TEACHER_USERNAME="teacher"
   railway variables set TEACHER_PASSWORD="your-secure-password"
   railway variables set NODE_ENV="production"
   railway variables set NEXT_TELEMETRY_DISABLED="1"
   ```

3. **Deploy:**
   ```bash
   railway up
   ```

## 🔒 Security Configuration

### JWT Secret Generation
Generate a secure JWT secret:
```bash
# Option 1: OpenSSL
openssl rand -base64 32

# Option 2: Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### Strong Password Guidelines
- Minimum 12 characters
- Include uppercase, lowercase, numbers, and symbols
- Avoid common passwords or personal information

## 📁 File Storage Configuration

### SQLite Database
- Database files are stored in `/data/` directory (gitignored)
- Railway provides persistent storage for databases
- Automatic backup recommended for production

### PDF File Storage
- PDFs stored in `/public/pdfs/` directory
- Files uploaded through the app will persist
- Consider using Railway volumes for large file storage

## 🛠️ Production Optimizations

### Build Optimizations
The app includes several production optimizations:
- Next.js App Router for optimal performance
- Automatic static optimization
- Built-in image optimization
- Code splitting and lazy loading

### Performance Monitoring
- Health check endpoint: `/api/health`
- Memory and uptime monitoring included
- Railway provides built-in metrics dashboard

## 🚨 Troubleshooting

### Common Issues

1. **Build Failures:**
   ```bash
   # Check build logs
   railway logs --follow
   
   # Rebuild with verbose output
   railway up --verbose
   ```

2. **Environment Variable Issues:**
   ```bash
   # List all variables
   railway variables
   
   # Update specific variable
   railway variables set VARIABLE_NAME="new-value"
   ```

3. **Database Connection Issues:**
   - Ensure SQLite permissions are correct
   - Check `/data/` directory creation
   - Verify file system write permissions

4. **Authentication Issues:**
   - Verify JWT secret is set correctly
   - Check teacher credentials
   - Ensure secure cookie settings work with HTTPS

### Logs and Debugging
```bash
# View application logs
railway logs

# Follow logs in real-time
railway logs --follow

# View build logs
railway logs --deployment

# Connect to Railway shell
railway shell
```

## 🔄 Updates and Maintenance

### Deploying Updates
```bash
# Pull latest code
git pull origin main

# Deploy updates
railway up
```

### Database Backups
```bash
# Export database (if needed)
railway shell
sqlite3 /data/mathpedia.sqlite ".backup backup.db"
```

### Monitoring
- Use Railway dashboard for resource monitoring
- Set up alerts for downtime or performance issues
- Monitor health check endpoint regularly

## 📊 Post-Deployment Checklist

- [ ] Verify application is accessible via Railway URL
- [ ] Test teacher login functionality
- [ ] Check PDF upload and management features
- [ ] Verify lecture material selection works
- [ ] Test classroom navigation
- [ ] Confirm database persistence
- [ ] Check health endpoint (`/api/health`)
- [ ] Verify environment variables are secure
- [ ] Test file upload limits and security
- [ ] Confirm authentication flow works end-to-end

## 🌐 Custom Domain (Optional)

To use a custom domain:
1. Add domain in Railway dashboard
2. Update DNS records to point to Railway
3. Railway automatically handles SSL certificates

## 💡 Additional Resources

- [Railway Documentation](https://docs.railway.app/)
- [Next.js Deployment Guide](https://nextjs.org/docs/deployment)
- [SQLite in Production](https://sqlite.org/whentouse.html)

---

**🔥 Success!** Your Math Teacher Lecture Assistant should now be live on Railway!

Access your app at: `https://your-app-name.up.railway.app`