# Hostinger VPS Deployment Setup Guide

Complete guide to deploy your Vue.js frontend to Hostinger VPS with Webuzo using GitHub Actions.

---

## 🔐 Required GitHub Secrets

You need to add these secrets to your GitHub repository. Here's what each one means with examples:

### 1. VPS_HOST
**What it is:** Your Hostinger VPS IP address or domain name

**Example values:**
```
123.456.789.012
vps.yourdomain.com
server.hostinger.com
```

**How to find it:**
- Login to your Hostinger panel
- Go to VPS section
- Your IP address is displayed there
- Or use the hostname if you have one configured

---

### 2. VPS_USERNAME
**What it is:** Your SSH username for the VPS

**Common examples:**
```
root
admin
your-webuzo-username
ubuntu
```

**How to find it:**
- Usually it's `root` for Hostinger VPS
- Or the username you created in Webuzo
- Check your Hostinger welcome email

---

### 3. VPS_PASSWORD
**What it is:** Your SSH password

**Example:** (Your actual password)
```
YourStrongPassword123!
```

**⚠️ Security Note:**
- This is your actual SSH password
- Never share it or commit it to code
- Consider using SSH keys instead (see alternative setup below)

**How to find it:**
- It's the password you set when creating the VPS
- Or reset it from Hostinger control panel if forgotten

---

### 4. VPS_PORT
**What it is:** SSH port number

**Common values:**
```
22          (default SSH port)
2222        (some providers use this)
```

**Default for Hostinger:** Usually `22`

**How to verify:**
1. Try connecting via SSH:
   ```bash
   ssh username@your-vps-ip
   ```
2. If it works, you're using port 22
3. Or check your Hostinger documentation

---

### 5. WEB_DIRECTORY
**What it is:** The full path where your website files should go

**For Webuzo, common paths:**
```
/home/username/public_html
/home/username/public_html/subdomain
/var/www/html
/usr/local/apache/htdocs
```

**How to find it for Webuzo:**

1. **Via Webuzo Panel:**
   - Login to Webuzo
   - Go to "Domain Manager" or "Website"
   - Check your document root path

2. **Via SSH:**
   ```bash
   ssh username@your-vps-ip
   pwd  # Shows current directory
   cd ~/public_html
   pwd  # This is likely your web directory
   ```

3. **Most common for Webuzo:**
   ```
   /home/your-webuzo-username/public_html
   ```

**Real Example:**
If your Webuzo username is `johnsmith` and you want to deploy to the main domain:
```
/home/johnsmith/public_html
```

For a subdomain or subfolder:
```
/home/johnsmith/public_html/app
/home/johnsmith/public_html/hrms
```

---

## 📝 How to Add Secrets to GitHub

1. **Go to your GitHub repository**
2. Click **Settings** (top menu)
3. Click **Secrets and variables** → **Actions** (left sidebar)
4. Click **New repository secret** button
5. Add each secret one by one:

### Example: Adding VPS_HOST

```
Name: VPS_HOST
Secret: 123.456.789.012
```
Click "Add secret"

### Example: Adding VPS_USERNAME

```
Name: VPS_USERNAME
Secret: root
```
Click "Add secret"

### Example: Adding VPS_PASSWORD

```
Name: VPS_PASSWORD
Secret: YourActualPassword123!
```
Click "Add secret"

### Example: Adding VPS_PORT

```
Name: VPS_PORT
Secret: 22
```
Click "Add secret"

### Example: Adding WEB_DIRECTORY

```
Name: WEB_DIRECTORY
Secret: /home/johnsmith/public_html
```
Click "Add secret"

---

## 🧪 Testing Your Setup

### Step 1: Test SSH Connection Manually

Before using GitHub Actions, test if you can connect:

```bash
# Test SSH connection
ssh username@your-vps-ip

# If it works, test the directory
cd /home/your-username/public_html
ls -la
```

If this works, your secrets should work too!

### Step 2: Find Your Web Directory

While connected via SSH:

```bash
# For Webuzo
cd ~
find . -name "public_html" -type d

# Check if Apache is serving from there
cat /etc/httpd/conf/httpd.conf | grep DocumentRoot
```

### Step 3: Test Deployment Manually

```bash
# Create a test file
echo "<h1>Test</h1>" > ~/public_html/test.html

# Visit in browser
http://your-domain.com/test.html
```

If you see "Test", that's your correct web directory!

---

## 🔄 Complete Example Setup

Let's say:
- Your Hostinger IP: `185.128.42.100`
- Your Webuzo username: `myapp`
- Your password: `SecurePass2024!`
- SSH port: `22`
- Your domain points to: `/home/myapp/public_html`

Your GitHub Secrets would be:

| Secret Name | Value |
|------------|-------|
| VPS_HOST | `185.128.42.100` |
| VPS_USERNAME | `myapp` |
| VPS_PASSWORD | `SecurePass2024!` |
| VPS_PORT | `22` |
| WEB_DIRECTORY | `/home/myapp/public_html` |

---

## 🚀 Deploy Your Frontend

Once all secrets are added:

```bash
# Commit and push your code
git add .
git commit -m "Setup deployment"
git push origin main
```

**Monitor deployment:**
1. Go to GitHub repository
2. Click "Actions" tab
3. Watch your workflow run
4. Check logs if there are any errors

---

## 🔧 Alternative: Using SSH Key Instead of Password

More secure option:

### 1. Generate SSH Key on Your Computer

```bash
ssh-keygen -t ed25519 -C "github-actions" -f ~/.ssh/hostinger_deploy
```

### 2. Copy Public Key to VPS

```bash
ssh-copy-id -i ~/.ssh/hostinger_deploy.pub username@your-vps-ip
```

### 3. Get Private Key Content

```bash
cat ~/.ssh/hostinger_deploy
```

Copy the entire output (including BEGIN and END lines)

### 4. Update GitHub Secrets

Replace `VPS_PASSWORD` with `VPS_SSH_KEY` and use the private key content

### 5. Update Workflow File

Change this line in `.github/workflows/frontend-deploy.yml`:
```yaml
password: ${{ secrets.VPS_PASSWORD }}
```

To:
```yaml
key: ${{ secrets.VPS_SSH_KEY }}
```

---

## 🐛 Troubleshooting

### Error: Permission denied

**Solution:** Check your username and password are correct

```bash
# Test manually
ssh username@your-vps-ip
```

### Error: Connection timeout

**Solution:** Check your VPS IP and port

```bash
# Test connection
ping your-vps-ip
telnet your-vps-ip 22
```

### Error: Directory not found

**Solution:** Verify your web directory path

```bash
ssh username@your-vps-ip
ls -la /home/your-username/public_html
```

### Deployment successful but site not working

**Solution:** Check file permissions and .htaccess

```bash
ssh username@your-vps-ip
cd /home/your-username/public_html/current
ls -la
cat .htaccess
```

---

## 📞 Need Help?

1. **Check Actions logs** - Go to GitHub → Actions → Select failed workflow → Read logs
2. **Test SSH manually** - Try connecting with the same credentials
3. **Check Webuzo logs** - Login to Webuzo → Error logs
4. **Verify domain configuration** - Ensure domain points to correct directory

---

## ✅ Checklist

Before pushing:

- [ ] All 5 secrets added to GitHub
- [ ] SSH connection tested manually
- [ ] Web directory verified
- [ ] Domain/subdomain configured in Webuzo
- [ ] .htaccess exists or will be created by workflow
- [ ] Committed `.github/workflows/frontend-deploy.yml` to repository root

---

**Happy Deploying! 🎉**

