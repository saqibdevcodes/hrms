# Frontend GitHub Actions

`frontend-deploy.yml` builds this repository on Node.js 22 and deploys the contents
of dist directly into the Webuzo frontend document root over key-based SSH.
Pull requests build only; successful pushes to main deploy automatically.

Configure the frontend repository's production environment with VPS_HOST,
VPS_USER, VPS_PORT, VPS_SSH_KEY, VPS_KNOWN_HOSTS, and VPS_APP_PATH. Use the frontend
website folder for VPS_APP_PATH. The script accepts the path as a secret or a
variable, and preserves an existing server .htaccess.

See [the setup guide](../HOSTINGER_SETUP.md) for exact settings, API build URLs,
server requirements, routing rules, and rollback behavior.
