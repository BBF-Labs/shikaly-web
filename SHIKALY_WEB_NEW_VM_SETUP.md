# Shikaly Web Deployment Runbook

This guide deploys `sirateqgh/shikaly-web` on the **existing Shikaly VM** that already hosts the Laravel backend at:

```text
/var/www/shikaly-dev
```

The frontend will live at:

```text
/var/www/shikaly-web
```

This setup intentionally **reuses the existing server infrastructure**. Do not recreate the VM, Linux user, Docker installation, GitHub App, firewall rules, or deployment SSH key.

---

## 1. Existing Infrastructure

The following should already exist from the backend setup:

```text
VM
shikaly Linux user
Docker Engine
Docker Compose
Host Nginx
Certbot
Cloudflare DNS
GitHub App: Shikaly Deploy
/etc/shikaly/github-app.pem
/etc/shikaly/github-app.env
/usr/local/bin/github-app-token
GitHub Actions SSH deployment key
```

Existing backend:

```text
/var/www/shikaly-dev
```

New frontend:

```text
/var/www/shikaly-web
```

Final structure:

```text
/var/www/
├── shikaly-dev
└── shikaly-web
```

---

# GitHub App Access

## 2. Add `shikaly-web` to the Existing GitHub App

Do **not** create a new GitHub App.

In GitHub:

```text
Settings
→ Developer settings
→ GitHub Apps
→ Shikaly Deploy
→ Configure
```

Under repository access, make sure the app has access to:

```text
sirateqgh/shikaly-backend
sirateqgh/shikaly-web
```

Keep repository permissions:

```text
Contents: Read-only
Metadata: Read-only
```

No new private key is required.

The existing helper will continue to be used:

```bash
sudo /usr/local/bin/github-app-token
```

Test authentication:

```bash
sudo /usr/local/bin/github-app-token >/dev/null \
  && echo "GitHub App authentication OK"
```

---

# Repository Setup

## 3. Create the Frontend Directory

SSH into the VM:

```bash
ssh shikaly-dev
```

Create the directory:

```bash
sudo mkdir -p /var/www/shikaly-web
sudo chown -R shikaly:shikaly /var/www/shikaly-web
```

Confirm:

```bash
ls -lah /var/www
```

You should have:

```text
shikaly-dev
shikaly-web
```

---

## 4. Clone `shikaly-web`

Generate a temporary GitHub App installation token:

```bash
TOKEN=$(sudo /usr/local/bin/github-app-token)
```

Clone:

```bash
git clone \
  "https://x-access-token:${TOKEN}@github.com/sirateqgh/shikaly-web.git" \
  /var/www/shikaly-web
```

Remove the temporary token from the shell:

```bash
unset TOKEN
```

Immediately replace the token-containing remote URL:

```bash
cd /var/www/shikaly-web

git remote set-url origin \
  https://github.com/sirateqgh/shikaly-web.git
```

Verify:

```bash
git remote -v
```

Expected:

```text
origin  https://github.com/sirateqgh/shikaly-web.git (fetch)
origin  https://github.com/sirateqgh/shikaly-web.git (push)
```

---

## 5. Checkout the Deployment Branch

For the current development deployment:

```bash
cd /var/www/shikaly-web
```

Fetch using the GitHub App:

```bash
TOKEN=$(sudo /usr/local/bin/github-app-token)
AUTH=$(printf 'x-access-token:%s' "$TOKEN" | base64 -w0)

git -c http.extraHeader="Authorization: Basic ${AUTH}" \
  fetch origin develop

git checkout -B develop origin/develop

unset TOKEN AUTH
```

Verify:

```bash
git branch --show-current
```

Expected:

```text
develop
```

---

# Environment Configuration

## 6. Create `.env`

From:

```bash
cd /var/www/shikaly-web
```

Create the environment file:

```bash
cp .env.example .env
nano .env
```

Example:

```env
NEXT_PUBLIC_API_BASE_URL=https://dev.shikaly.com/api
NEXT_PUBLIC_SITE_URL=https://web.shikaly.com

NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=

# Optional GIS settings
# NEXT_PUBLIC_GIS_PREFER_OSM=false
# NEXT_PUBLIC_OSM_MAP_STYLE_URL=

COMPOSE_PROJECT_NAME=shikaly-web
```

Use the actual hostname you decide for the frontend.

Current structure:

```text
Backend API:
https://dev.shikaly.com

Frontend:
https://web.shikaly.com
```

If the backend API hostname changes later, update `NEXT_PUBLIC_API_BASE_URL` and rebuild the Next.js image.

Keep the URLs consistent with your Laravel CORS, Sanctum, session, and frontend configuration.

---

## Important: `NEXT_PUBLIC_*` Variables

Next.js `NEXT_PUBLIC_*` values are baked into the application during the Docker build.

After changing any:

```text
NEXT_PUBLIC_*
```

variable, you must rebuild:

```bash
make deploy
```

A container restart alone is not enough.

---

# Docker

## 7. Validate Docker Compose

Run:

```bash
cd /var/www/shikaly-web

docker compose \
  -f docker-compose.yml \
  -f docker-compose.prod.yml \
  config
```

Fix any errors before deployment.

---

## 8. Deploy the Frontend

Run:

```bash
cd /var/www/shikaly-web
make deploy
```

Then check the containers:

```bash
docker compose \
  -f docker-compose.yml \
  -f docker-compose.prod.yml \
  ps
```

Logs:

```bash
docker compose \
  -f docker-compose.yml \
  -f docker-compose.prod.yml \
  logs -f --tail=100
```

---

# Host Nginx

## 9. Use the Existing Host Nginx

Because the VM already uses host Nginx for `shikaly-backend`, use the same architecture for the frontend.

Recommended architecture:

```text
Internet
   ↓
Cloudflare
   ↓
Host Nginx
   ↓
Docker Next.js
```

The Next.js container should bind only to localhost.

Example:

```text
127.0.0.1:3001
```

Do not expose it publicly.

Your `docker-compose.prod.yml` should publish the frontend using something similar to:

```yaml
services:
  web:
    ports:
      - "127.0.0.1:3001:3000"
```

This allows Nginx to reach Next.js without exposing port `3001` publicly.

---

## 10. Create the Nginx Site

Example hostname:

```text
web.shikaly.com
```

Create:

```bash
sudo nano /etc/nginx/sites-available/shikaly-web
```

Add:

```nginx
server {
    listen 80;
    listen [::]:80;

    server_name web.shikaly.com;

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;

        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

Enable:

```bash
sudo ln -s \
  /etc/nginx/sites-available/shikaly-web \
  /etc/nginx/sites-enabled/shikaly-web
```

Test:

```bash
sudo nginx -t
```

Reload:

```bash
sudo systemctl reload nginx
```

---

# Cloudflare + SSL

## 11. Add the DNS Record

In Cloudflare for:

```text
shikaly.com
```

Create:

```text
Type: A
Name: web
IPv4: YOUR_Shikaly_VM_IP
Proxy: DNS only initially
```

If you choose a different frontend hostname, use that instead.

---

## 12. Generate SSL Certificate

Run:

```bash
sudo certbot --nginx \
  -d web.shikaly.com
```

Then verify:

```bash
sudo certbot renew --dry-run
```

After Certbot succeeds, return to Cloudflare and enable:

```text
Proxy: Proxied
SSL/TLS mode: Full (strict)
```

Do not use Cloudflare Flexible SSL.

---

# Pulling Updates

## 13. Manual Git Pull / Reset

Use the GitHub App token whenever the server needs to fetch private repository code.

```bash
cd /var/www/shikaly-web

TOKEN=$(sudo /usr/local/bin/github-app-token)
AUTH=$(printf 'x-access-token:%s' "$TOKEN" | base64 -w0)

git -c http.extraHeader="Authorization: Basic ${AUTH}" \
  fetch origin develop

git reset --hard origin/develop

unset TOKEN AUTH
```

Deploy:

```bash
make deploy
```

---

# GitHub Actions

## 14. Reuse the Existing Deployment SSH Key

Do not generate another VM deployment SSH key if the current backend deployment key is already working.

Reuse the same:

```text
SSH_HOST
SSH_USER
SSH_PRIVATE_KEY
```

However, GitHub Actions secrets are repository-specific, so add them again under:

```text
sirateqgh/shikaly-web
→ Settings
→ Secrets and variables
→ Actions
```

Add:

```text
SSH_HOST
SSH_USER
SSH_PRIVATE_KEY
DEV_APP_PATH
DEV_APP_URL
```

Example:

```text
SSH_HOST=YOUR_Shikaly_VM_IP

SSH_USER=shikaly

DEV_APP_PATH=/var/www/shikaly-web

DEV_APP_URL=https://web.shikaly.com
```

For:

```text
SSH_PRIVATE_KEY
```

use the same GitHub Actions deployment private key already used for the backend.

Do **not** use the GitHub App `.pem` as the SSH key.

---

# Recommended GitHub Actions Deployment

## 15. Deployment Logic

Your deployment job should SSH to the VM and run approximately:

```bash
cd /var/www/shikaly-web

TOKEN=$(sudo /usr/local/bin/github-app-token)
AUTH=$(printf 'x-access-token:%s' "$TOKEN" | base64 -w0)

git -c http.extraHeader="Authorization: Basic ${AUTH}" \
  fetch origin develop

git reset --hard origin/develop

unset TOKEN AUTH

make deploy
```

This gives the same architecture as the backend:

```text
GitHub Actions
      ↓ SSH
Shikaly VM
      ↓
GitHub App installation token
      ↓
git fetch
      ↓
make deploy
```

---

# CI/CD Branch Flow

## 16. Branch Policy

Continue using:

```text
feature/* → develop → staging → main
```

For now, because this server checkout is:

```text
/var/www/shikaly-web
```

it should track:

```text
develop
```

Recommended current behavior:

```text
develop → CI → automatic DEV deployment
staging → CI only for now
main    → CI only for now
```

When you later want separate staging and production frontend deployments, create separate checkouts at that time.

For example:

```text
/var/www/shikaly-web
/var/www/shikaly-web-staging
/var/www/shikaly-web-prod
```

Do not create them until you actually need them.

---

# Verification

## 17. Verify the Container Locally

Check:

```bash
docker compose \
  -f docker-compose.yml \
  -f docker-compose.prod.yml \
  ps
```

Test Next.js directly through localhost:

```bash
curl -I http://127.0.0.1:3001
```

Expected:

```text
HTTP/1.1 200
```

or a valid Next.js redirect.

---

## 18. Verify Nginx

Before Cloudflare proxying:

```bash
curl -I http://web.shikaly.com
```

After SSL:

```bash
curl -I https://web.shikaly.com
```

---

# Useful Commands

## Current directory

```bash
cd /var/www/shikaly-web
```

## Container status

```bash
docker compose \
  -f docker-compose.yml \
  -f docker-compose.prod.yml \
  ps
```

## Logs

```bash
docker compose \
  -f docker-compose.yml \
  -f docker-compose.prod.yml \
  logs -f --tail=100
```

## Rebuild

```bash
make deploy
```

## Check disk usage

```bash
docker system df
```

## Check current branch

```bash
git branch --show-current
```

## Check current commit

```bash
git log -1 --oneline
```

## Check Git remote

```bash
git remote -v
```

---

# Security Notes

- Keep the GitHub App private key:

```text
/etc/shikaly/github-app.pem
```

root-owned and mode `600`.

- Never save a GitHub App installation token in the Git remote URL.

- Generate a fresh installation token for every fetch/deployment.

- Do not expose the Next.js Docker port publicly.

Use:

```text
127.0.0.1:3001:3000
```

instead of:

```text
3001:3000
```

- Let host Nginx be the public reverse proxy.

- Keep Cloudflare SSL mode:

```text
Full (strict)
```

- Do not use the GitHub App `.pem` as the GitHub Actions SSH private key.

- Reusing the same GitHub Actions SSH deployment key for the backend and frontend is acceptable because they deploy to the same VM and Linux account.

- Keep `.env` out of Git.

---

# Final Checklist

```text
[ ] Existing VM reused
[ ] Existing shikaly Linux user reused
[ ] Existing Docker installation reused
[ ] Existing GitHub App reused
[ ] shikaly-web added to GitHub App repository access
[ ] /var/www/shikaly-web created
[ ] sirateqgh/shikaly-web cloned
[ ] origin URL cleaned after clone
[ ] develop branch checked out
[ ] .env configured
[ ] COMPOSE_PROJECT_NAME=shikaly-web
[ ] NEXT_PUBLIC_API_BASE_URL configured
[ ] NEXT_PUBLIC_SITE_URL configured
[ ] docker compose config succeeds
[ ] Next.js binds to 127.0.0.1 only
[ ] make deploy succeeds
[ ] Nginx site created
[ ] Cloudflare DNS record created
[ ] Certbot SSL certificate generated
[ ] Cloudflare proxy enabled
[ ] Cloudflare SSL set to Full (strict)
[ ] GitHub Actions secrets copied to shikaly-web repo
[ ] SSH_PRIVATE_KEY used instead of SSH_PASSWORD
[ ] develop auto-deployment verified
```
