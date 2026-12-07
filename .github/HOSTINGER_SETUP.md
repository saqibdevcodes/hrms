# Frontend deployment to Hostinger / Webuzo

This repository builds a static Vue/Vite website. GitHub Actions runs `npm run
build`, archives the CONTENTS of `dist/`, uploads that archive over SSH, and
extracts those contents directly into the frontend domain's document root.
There is no extra `dist/` or `current/` directory beneath the document root.
Passenger and a Node.js service are not required for this frontend.

## GitHub setup

Configure the **hrms frontend repository**, separately from api-hrms:
Settings > Environments > create **production**.

| Type | Name | Value |
| --- | --- | --- |
| Secret | VPS_HOST | Same VPS IP/hostname as the API |
| Secret | VPS_USER | saqib, the website owner |
| Secret | VPS_PORT | Same SSH port as the API, normally 22 |
| Secret | VPS_SSH_KEY | Same working deployment private key as the API |
| Secret | VPS_KNOWN_HOSTS | Same verified SSH host-key record as the API |
| Secret or variable | VPS_APP_PATH | FRONTEND domain document root from Webuzo |
| Variable | SITE_URL | https://hr.iriscommunications.cloud (default) |

VPS_APP_PATH accepts either a secret or a variable; the secret takes precedence.
Use the frontend folder, for example
`/home/saqib/public_html/hr.iriscommunications.cloud` ONLY if Webuzo shows that
exact document root. Do not copy the API application's path into this setting.
The folder must already exist and be writable by saqib. The workflow does not
use sudo, root login, passwords, or recursive ownership changes.

The SSH key already authorized for saqib on this VPS can be reused. Add its
private key as a secret in the frontend repository too; GitHub secrets configured
in the separate API repository are not automatically available here.

## Public build configuration

The workflow provides these production URLs by default:

```dotenv
VITE_API_URL=https://api-hr.iriscommunications.cloud/api/v1
VITE_API_BASE_URL=https://api-hr.iriscommunications.cloud
```

VITE_API_URL is the REST API prefix; VITE_API_BASE_URL is the origin used for
Socket.IO. To override them, add **repository variables** under Settings > Secrets
and variables > Actions > Variables. These are read by the build job before the
production deployment environment is entered. Vite embeds them in the browser
bundle, so they must never contain passwords or private credentials.

The build job removes local .env files from its checkout before building. It
never uploads .env files, source code, node_modules, or the private SSH key.
This repo already tracks .env: use `git rm --cached .env` and commit that removal
to keep your local file while removing it from future checkouts.

## Deploy

Push to main, or open Actions > Build and deploy frontend > Run workflow on main.
Pull requests run the build checks without deploying. A type-check or build
failure stops deployment. Node.js 22 runs on the GitHub runner; Node.js is not
needed on the VPS to serve the built frontend.

The server needs Bash, tar, curl, flock, and install (normally provided by the
Linux distribution). Uploads and extracted staging files are stored privately
under `~/.hrms-frontend-deploy/`, outside the website folder.

Assets and public files are copied first, then index.html is published with a
rename. Existing unrelated server files, .well-known, and old hashed assets are
retained. Files supplied by the new build replace files with the same names.
Old hashed assets remain so already-open browser sessions can finish loading.
Monitor disk usage and clean obsolete releases/assets manually when appropriate.

A public HTTPS check verifies that the new index.html contains the deployed Git
commit. If that check fails, the previous index.html is restored when available.
This does not undo replacements of non-hashed public files or a newly installed
.htaccess. A first deployment has no previous index.html to restore.

## Vue routes and existing .htaccess

Vite copies public/.htaccess into dist/.htaccess. This provides Vue Router's
HTML5 history fallback and a no-cache header for index.html on Apache-compatible
servers. The deploy script installs it only if the server has no .htaccess.
Existing Webuzo redirects, HTTPS rules, and other .htaccess settings are preserved.
If a server .htaccess already exists, merge the SPA fallback from public/.htaccess
into it manually if refreshing a frontend route returns 404. Nginx-only serving
requires the equivalent `try_files $uri $uri/ /index.html` in the domain config.
The supplied rules assume the frontend is hosted at the domain root.

References: [Vite static deployment](https://vite.dev/guide/static-deploy.html),
[Vue Router history mode](https://router.vuejs.org/guide/essentials/history-mode.html).
