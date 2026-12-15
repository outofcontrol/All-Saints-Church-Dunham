# All Saints Anglican Church, Dunham

Single page static site for All Saints Anglican Church in Dunham, Quebec. Plain HTML, CSS and JavaScript with no build step.

## Structure

| Path | Contents |
| --- | --- |
| `public/` | The site. This is the web root. |
| `public/js/next-service.js` | Calculates the next service date and builds its calendar file. |
| `deploy.php` | Deployer configuration. |
| `hosts.example.yml` | Template for `hosts.yml`, which git ignores. |

## Run locally

```bash
python3 -m http.server 8000 --directory public
```

Open http://localhost:8000.

## Service dates

The page shows the first Sunday of the month at 11:00 a.m., Dunham time. It moves to the next month at 12:30 p.m. on the day of the service. Both times are the `START` and `END` constants in `public/js/next-service.js`. The 11:00 a.m. shown on the page is text in `public/index.html`.

## Deploy

### Requirements

* Local: PHP 8.3 or later and Deployer 8 (`composer global require deployer/deployer:^8.0`)
* Server: SSH access, git, and a user with write access to the deploy path

### Cloudflare

The site runs behind the Cloudflare proxy.

* Set `hostname` in `hosts.yml` to the origin IP or a DNS only (grey cloud) name. The proxy does not carry SSH on port 22.
* Cloudflare caches CSS, JavaScript and images, but not HTML by default. `deploy:version_assets` adds the git revision to each asset URL in the deployed `index.html`. No cache purge is needed after a deploy or a rollback.
* A "Cache Everything" rule also caches the HTML and requires a purge after each deploy.

### First deployment

1. Create the hosts file and set `hostname`, `remote_user` and `deploy_path`.

   ```bash
   cp hosts.example.yml hosts.yml
   vim hosts.yml
   ```

2. Point the web server's document root at `current/public` inside the deploy path, for example `/var/www/all-saints-church-dunham/current/public`.

3. Deploy.

   ```bash
   dep deploy production
   ```

### Later deployments

Push to `main`, then deploy. The server fetches the code from GitHub. Unpushed commits are not deployed.

```bash
git push
dep deploy production
```

### Roll back

```bash
dep rollback production
```

The server keeps the last 5 releases.

### Clear a stale lock

```bash
dep deploy:unlock production
```
