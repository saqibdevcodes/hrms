# GitHub Actions Workflows

This directory contains automated CI/CD workflows for deploying your frontend to Hostinger VPS.

## 📁 File Structure

```
.github/
├── workflows/
│   └── frontend-deploy.yml    # Main deployment workflow
├── HOSTINGER_SETUP.md          # Complete setup guide
└── README.md                   # This file
```

## 🚀 Quick Start

### 1. Add Required Secrets

Go to: **GitHub Repository → Settings → Secrets and variables → Actions**

Add these 5 secrets:

| Secret Name | Example Value | Description |
|------------|---------------|-------------|
| `VPS_HOST` | `185.128.42.100` | Your VPS IP address |
| `VPS_USERNAME` | `root` or `myapp` | SSH username |
| `VPS_PASSWORD` | `YourPassword123!` | SSH password |
| `VPS_PORT` | `22` | SSH port (usually 22) |
| `WEB_DIRECTORY` | `/home/myapp/public_html` | Web root directory |

### 2. Test SSH Connection

```bash
ssh your-username@your-vps-ip
cd /home/your-username/public_html
```

### 3. Push to Deploy

```bash
git add .
git commit -m "Deploy frontend"
git push origin main
```

## 📖 Detailed Setup Guide

See [HOSTINGER_SETUP.md](../HOSTINGER_SETUP.md) for:
- Step-by-step instructions
- How to find your VPS details
- Troubleshooting common issues
- Security best practices

## 🔍 Monitoring Deployments

1. Go to your GitHub repository
2. Click **Actions** tab
3. Select the latest workflow run
4. View logs and deployment status

## ⚙️ How It Works

The workflow:
1. ✅ Triggers on push to `main`/`master` (when frontend files change)
2. ✅ Installs Node.js 22 and dependencies
3. ✅ Runs type checking
4. ✅ Builds your Vue.js app
5. ✅ Creates a compressed package
6. ✅ Backs up current deployment
7. ✅ Transfers files to your VPS via SSH
8. ✅ Extracts files and sets permissions
9. ✅ Creates .htaccess for Vue Router
10. ✅ Notifies success/failure

## 🔄 Manual Deployment

You can trigger deployment manually:

1. Go to **Actions** tab
2. Click on "Deploy Frontend to Hostinger VPS"
3. Click **Run workflow**
4. Select branch and click **Run workflow**

## 📝 What Gets Deployed

The workflow deploys the contents of `frontend/dist/` directory:
- `index.html`
- `assets/` (JS, CSS, images)
- `.htaccess` (auto-created for routing)

## 🌐 After Deployment

Your site will be live at:
- `http://your-domain.com` (if deploying to public_html root)
- `http://your-domain.com/subfolder` (if deploying to subfolder)

Make sure your domain is configured in Webuzo to point to the deployment directory.

---

Need help? Check [HOSTINGER_SETUP.md](../HOSTINGER_SETUP.md) for detailed instructions!
